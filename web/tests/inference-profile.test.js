import test from 'node:test';
import assert from 'node:assert/strict';
import { InferenceProfile } from '../inference-profile.js';

test('passes follow token position and separate the two layer types across windows', () => {
  const profile = new InferenceProfile(['linear_attention', 'full_attention'], 0);
  for (let pos = 0; pos < 129; pos++) {
    profile.begin(pos, pos < 127);
    profile.layer(0, 2, {});
    profile.layer(1, 3, {});
  }
  assert.equal(profile.input.passes, 127);
  assert.equal(profile.output.passes, 2);
  assert.deepEqual(profile.input.layersMs.slice(0, 2), [254, 381]);
  assert.deepEqual(profile.output.layersMs.slice(0, 2), [4, 6]);
  assert.deepEqual(profile.windows, [
    { passes: 128, linearMs: 256, fullMs: 384 },
    { passes: 1, linearMs: 2, fullMs: 3 },
  ]);
  assert.deepEqual(Object.keys(profile.samples), ['1', '128']);
});

test('placement samples use metadata only and retain no tensor reference', () => {
  const profile = new InferenceProfile(['linear_attention'], 0);
  const tensor = {
    location: 'gpu-buffer', size: 8, type: 'float32',
    get data() { throw Error('unexpected read'); },
    getData() { throw Error('unexpected transfer'); },
  };
  profile.begin(0, true);
  profile.layer(0, 1, { hidden_out: tensor });
  tensor.size = 10;
  profile.layer(0, 1, { hidden_out: tensor });
  assert.deepEqual(profile.samples[1].linear.hidden_out,
    { location: 'gpu-buffer', size: 8, type: 'float32' });
  profile.begin(1, false);
  profile.observe('head', { logits: tensor });
  assert.equal(profile.samples[0].head.logits.size, 10);
  assert.doesNotThrow(() => structuredClone(profile));
});
