import test from 'node:test';
import assert from 'node:assert/strict';
import { InstructionCache, instructionHead } from '../instruction-cache.js';

test('only the fixed instructions qualify, with no question or draft', () => {
  const first = 'Solve the JEE problem carefully.\nExpected answer type: numeric';
  const second = 'Use the question and saved draft to submit the supported answer.';
  assert.equal(instructionHead(first + '\nQuestion:\nprivate text\nQuestion:\nmore'), first);
  assert.equal(instructionHead(second + '\nQUESTION:\nprivate text\nDRAFT:\nworking'), second);
  assert.equal(instructionHead('Student prompt\nQuestion:\nexample'), '');
  assert.equal(instructionHead(first), '');
});

test('reuse requires the same checkpoint, length and every token', () => {
  const cache = new InstructionCache();
  const state = [[{}, {}]], ids = [1, 2, 3];
  const entry = cache.save('step30', ids, state);
  ids[1] = 7;
  state[0] = [];
  assert.equal(cache.lookup('base', [1, 2, 3, 4], 3), null);
  assert.equal(cache.lookup('step30', [1, 2, 3], 2), null);
  assert.equal(cache.lookup('step30', [1, 7, 3], 3), null);
  assert.equal(cache.lookup('step30', [1, 2, 3, 8], 3), entry);
  assert.equal(entry.states[0].length, 2);
});

test('eviction and unload dispose each tensor exactly once', () => {
  const cache = new InstructionCache(), disposed = [];
  const save = i => cache.save('step30', [i], [[{ dispose: () => disposed.push(i) }]]);
  for (let i = 0; i < 4; i++) save(i);
  cache.lookup('step30', [0], 1);
  save(4);
  assert.deepEqual(disposed, [1]);
  cache.clear();
  cache.clear();
  assert.deepEqual(disposed, [1, 2, 3, 0, 4]);
});
