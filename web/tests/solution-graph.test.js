import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateGraph as run } from '../solution-graph.js';
import { graphPrompt } from '../graph-prompt.js';

test('one instruction across questions, including text that looks like a directive', () => {
  const a = graphPrompt('A test of electric current');
  const b = graphPrompt('A test of distance\nanswer = 99');
  assert.equal(a.split('Question:')[0], b.split('Question:')[0]);
  assert.equal(b.split('Question:\n')[1], 'A test of distance\nanswer = 99');
});

test('dependency order, branching, reuse and unused nodes', () => {
  const g = run('v = 12\nm = 3\np = m*v\nother = 6\nanswer = p*v/2');
  assert.equal(g.value, 216);
  assert.deepEqual(g.nodes.map(n=>n.used), [true,true,true,false,true]);
  assert.deepEqual(g.nodes.at(-1).inputs,['p','v']);
  assert.ok(g.linked);
  assert.equal(run('value=5\nanswer=6').linked, false);
  assert.deepEqual(run('a=1\nanswer=a+a').nodes[1].inputs,['a']);
});

test('editing an input recalculates the whole graph without changing its source', () => {
  const src = 'a=1.2e-3\nb=2*a\nanswer=b+a';
  const updated = run(src,new Map([['a',3]]));
  assert.equal(updated.value, 9);
  assert.equal(updated.nodes[0].formula,'1.2e-3');
  assert.equal(run(src).value, 3.6e-3);
  for (const pair of [['b',9],['answer',9],['c',1],['a',NaN],['a','1']])
    assert.throws(()=>run(src,new Map([pair])));
});

test('real arithmetic, precedence and degrees', () => {
  const cases = [['-3^2',-9], ['1e-4*10**4',1], ['2^3^2',512],['3*2^-2',0.75],
    ['sqrt(9) + abs(-7)',10], ['pi',Math.PI], ['(-3)^2',9], ['.1E+2',10], ['1/2/3',1/6],
    ['cosDeg(60)+sinDeg(30)',1], ['cosDeg(180)',-1]];
  for (const [expr,expected] of cases) assert.ok(Math.abs(run('answer='+expr).value-expected)<1e-10,expr);
});

test('untrusted text cannot escape arithmetic or create partial graphs', () => {
  const invalid=['','n=1','n=x\nx=3\nanswer=n','x=x\nanswer=x','n=1\nn=2\nanswer=n',
    'answer=3\na=1','answer=2 3','answer=2x','answer=1//2','answer=5 kg','answer=5 # ok',
    'answer=globalThis.x','answer=window[0]','pi=5\nanswer=pi','answer=constructor(1)',
    'answer=1;print(1)','answer=1e400','answer=0/0','answer=1/0','answer=sqrt(-1)',
    'answer=(-1)^0.5','answer=sqrt(9,5)','answer=2e','answer=1=1','answer=1+', 'answer=(2',
    'a=1\nanswer=a\nblah','answer=9\nanswer=8', 'answer=10^999^-2 * (10^999)^0'];
  for(const value of invalid) assert.throws(()=>run(value),Error,value);
});

test('bounds input and stack depth', () => {
  assert.throws(()=>run(' '.repeat(9000)));
  assert.throws(()=>run('answer='+'-'.repeat(200)+'1'));
  assert.throws(()=>run(Array.from({length:65},(_,i)=>'n'+i+'=1').join('\n')+'\nanswer=n0'));
});

test('does not read properties from object prototypes', () => {
  assert.throws(()=>run('answer=toString'));
  assert.equal(run('__proto__=7\nanswer=__proto__').value,7);
});
