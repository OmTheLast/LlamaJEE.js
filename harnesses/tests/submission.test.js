import test from 'node:test';
import assert from 'node:assert/strict';
import { runHarness } from '../controller.js';
import { checkH0Submission, repairSubmission } from '../submission.js';

const question = { statement: 'Choose one.', response_type: 'single_select',
  options: { A: '12', B: '16.5', C: '23', D: '31' } };
const numeric = value => 'FINAL_ANSWER: ' + JSON.stringify({ type: 'numeric', value });
const label = value => 'FINAL_ANSWER: ' + JSON.stringify({ type: 'options', selected_options: [value] });

test('converts a unique decimal value once, keeping all preceding work', () => {
  const prefix = 'Calculation\r\nSecond line\r\n';
  const out = repairSubmission(question, prefix + numeric('16.500'));
  assert.equal(out.changed, true);
  assert.equal(out.text, prefix + label('B'));
  assert.equal(repairSubmission(question, out.text).changed, false);
  // A wrong calculation also maps to its matching label. No correctness check is implied.
  assert.equal(repairSubmission(question, numeric('23')).label, 'C');
});

test('accepts only exact decimal matches without rounding', () => {
  const q = { ...question, options: { 1: '9007199254740992', 2: '9007199254740993', 3: '−9.5', 4: '1.5' } };
  assert.equal(repairSubmission(q, numeric('9007199254740993')).label, '2');
  assert.equal(repairSubmission(q, numeric('-9.500')).label, '3');
  assert.equal(repairSubmission(q, numeric('1.5001')).changed, false);
});

test('preserves labels, ambiguous choices, compound options and unrelated question types', () => {
  for (const options of [
    { 1: '12', 2: '9', 3: '2', 4: '8' }, { A: '12', B: '9', C: '2', D: '8' },
    { A: '12', B: '12.00' }, { A: '12', B: '24/2' }, { '': '12', AB: '9' },
    { '': '9', '1': '11', '23': '12' }, { A: '12 m', B: '13 m' },
  ]) {
    const text = numeric(Object.values(options).includes('2') ? '2.00' : '12');
    assert.equal(repairSubmission({ ...question, options }, text).text, text);
  }
  for (const response_type of ['unspecified', 'numeric', 'multi_select']) {
    assert.equal(repairSubmission({ ...question, response_type }, numeric('12')).changed, false);
  }
});

test('rejects ambiguous or incomplete declarations', () => {
  for (const text of [
    'FINAL_ANSWER: 12', label('B'), numeric('12') + '\n' + numeric('23'),
    numeric('12') + '\nMaybe.', numeric('12 m'), numeric('1.2e1'),
    'FINAL_ANSWER: {"type":"numeric","value":"99","va\\u006cue":"12"}',
    'FINAL_ANSWER: {"selected_options":"12"}', numeric(12),
  ]) assert.equal(repairSubmission(question, text).text, text);
});

test('requires a complete pasted option block if no structured options exist', () => {
  const block = 'Question\n(1) 12\n(2) 19\n(3) 31\n(4) 41';
  const run = statement => repairSubmission({ ...question, options: {}, statement }, numeric('31'));
  assert.equal(run(block).label, '3');
  assert.equal(run(block.replace('(3)', '(1)')).changed, false);
  assert.equal(run(block + '\n(5) 31').changed, false);
  assert.equal(run(block.replace('(1) 12\n', '')).changed, false);
});

test('applies to the final H0 stage only and keeps the original receipts', async () => {
  for (const capped of [false, true]) {
    const result = await runHarness({ mode: 'h0', question,
      generate: async ({ stage }) => {
        if (stage === 'submit') return { text: numeric('12').slice('FINAL_ANSWER:'.length), tokens: 10, finishReason: 'stop' };
        return { text: capped ? 'Draft' : numeric('12'), tokens: capped ? 4096 : 15, finishReason: capped ? 'length' : 'stop' };
      },
    });
    assert.equal(result.routed, capped);
    const snapshot = structuredClone(result);
    assert.equal(checkH0Submission(question, result).text, label('A'));
    assert.deepEqual(result, snapshot);
    for (const override of [{ status: 'blocked' }, { mode: 'direct' }, { finishReason: 'length' }]) {
      assert.equal(checkH0Submission(question, { ...result, ...override }).changed, false);
    }
  }
});
