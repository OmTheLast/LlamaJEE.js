import test from 'node:test';
import assert from 'node:assert/strict';
import engine from '../../labs/equation-motion/motion.js';
import { buildSolverPrompt } from '../harness.js';
import { equationFirst, withMotion } from '../motion-prompt.js';
import { motionGraph } from '../motion-graph.js';

const q = 'A bead falls freely from 12 m. Take g = 9.8 m/s².';
const eq = 'y(t) = 12 - 4.9*t^2';
const get = (text, question = q, pending = false) => motionGraph(question, text, engine, pending);

test('prompt keeps the original text and existing answer contract', () => {
  const plain = buildSolverPrompt({question:q, subjectHint:'physics', exam:'main', answerType:'numeric'});
  const enriched = withMotion(plain);
  assert.ok(enriched.endsWith('\nQuestion:\n' + q));
  assert.ok(plain.endsWith('\nQuestion:\n' + q));
  assert.ok(enriched.includes('FINAL_ANSWER:'));
  assert.ok(!plain.includes('y(t)'));
  assert.throws(() => withMotion(''));
});

test('height drives derived quantities, including a drop from rest', () => {
  const graph = get('WORK:\n' + eq + '\nCHECK:\nunits');
  assert.equal(graph.source,eq);
  assert.equal(graph.bodies[0].verticalSpeed,0);
  assert.equal(graph.bodies[0].peakHeight,12);
  assert.equal(graph.bodies[0].acceleration,-9.8);
  assert.ok(Math.abs(graph.bodies[0].end - Math.sqrt(12/4.9)) < 1e-8);
});

test('withhold incomplete lines and revoke conflicting models', () => {
  assert.equal(get(eq, q, true), null);
  assert.ok(get(eq + '\nMore', q, true));
  assert.equal(get(eq + '\ny(t) = 50 - 4.9*t^2'), null);
  assert.equal(get('No equation.'), null);
  assert.equal(get('y(t) = H + V*t - K*t^2'), null);
  assert.equal(get('y(t) = 12 - 5*t^2'), null);
  assert.equal(get('y(t) = 12 - 4.9*t^2 <img src=x>'), null);
});

test('unsupported forces and unrelated equations cannot start playback', () => {
  for (const question of ['A particle falls with drag.', 'A ball falls in glycerine.',
    'A sphere falls at terminal velocity.', 'A falling spring.', 'Find the roots.']) {
    assert.equal(get(eq, question),null);
  }
  assert.ok(get(eq,'A particle falls from 12 m. Neglect air resistance.'));
});

test('two separate launches produce times and a crossing from the equations', () => {
  const graph = get('y1(t)=16t-4t²\ny2(t)=16(t-1)-4(t-1)², t≥1', 'Two balls are thrown up.');
  assert.equal(graph.bodies.length,2);
  assert.equal(graph.bodies[1].launch,1);
  assert.equal(graph.bodies[1].peakTime,3);
  assert.equal(graph.bodies[0].end,4);
  assert.deepEqual(graph.scene.meetings,[2.5]);
});

test('equation first keeps exam, subject and the exact question', () => {
  const input = q + '\nQuestion:\nWhat is its time of flight?';
  const prompt = equationFirst(buildSolverPrompt({ question:input, subjectHint:'physics', exam:'main', answerType:'numeric' }));
  assert.ok(prompt.includes('JEE Main'));
  assert.ok(prompt.includes('Subject: physics'));
  assert.ok(prompt.includes('Expected answer type: numeric'));
  assert.ok(prompt.endsWith('\nQuestion:\n'+input));
  assert.ok(prompt.indexOf('y(t)') < prompt.indexOf('PLAN:'));
  assert.throws(()=>equationFirst(''));
});

test('a starting height needs a matching length, never a speed or an answer choice', () => {
  const launch = 'A ball is thrown vertically upwards with a speed of 12 m/s. Take g = 10 m/s².';
  for (const h of [8,12,500]) assert.equal(get('y(t)='+h+'+12t-5t²',launch+'\n(1) 8 m (2) 500 m'),null);
  assert.ok(get('y(t)=12t-5t²',launch));
  assert.ok(get('y(t)=8+12t-5t²',launch+' The platform is 8 m above ground.'));
  assert.equal(get('y(t)=12t-5t²',launch+' The platform is 8 m above ground.'),null);
});
test('motion prompt uses the launch level when the question only supplies a speed', () => {
  const prompt = question => equationFirst(buildSolverPrompt({question,subjectHint:'physics',exam:'main',answerType:'infer'}));
  assert.ok(prompt('Thrown vertically up at 13 m/s.').includes('y(t) = V*t - K*t^2'));
  assert.ok(prompt('Dropped from 18 metres.').includes('y(t) = H + V*t - K*t^2'));
});
