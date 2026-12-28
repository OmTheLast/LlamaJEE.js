import assert from 'node:assert/strict';
import test from 'node:test';
import {graphAllowed,graphChoice} from '../graph-decoding.js';
import {graphBody,graphPrompt,lawPrompt} from '../graph-prompt.js';
import {calculateGraph} from '../solution-graph.js';

test('every prefix of a valid calculation can be generated',()=>{
  for (const s of ['\nv_0 = -2.1e-3\nv = +.2\na = sqrt(4)\nanswer = v_0 / v * a ^ 2  \n',
    'A=2.\nanswer=cosDeg(60)+A**-2 + abs(-pi) + sinDeg(30)']) {
    for(let i=0;i<=s.length;i++)assert.ok(graphAllowed(s.slice(0,i)),s.slice(0,i));
    assert.ok(graphAllowed(s,true));assert.ok(calculateGraph(s).linked);
  }
});
test('prevents undeclared references, reassignment, bad functions and premature stopping',()=>{
  for(const s of ['a=z','a=1\na =','a=1\nanswer=A','n=sin(','m=sqrt 4','a=1\nanswer=3 a','a=1\nanswer=a\nx','a=3;','a=1\nanswer=a\na=1','v = v * 3','pi=4','x=2)'])assert.equal(graphAllowed(s),false,s);
  for(const s of ['','a = 1','answer =','answer=2e-','answer=sqrt(','answer=3+','answer=2\na'])assert.equal(graphAllowed(s,true),false,s);
  assert.ok(graphAllowed('x=1\nanswer=x',true));
});
test('greedy choice changes only when blocked, including multi-line tokens and ties',()=>{
  const tokens=['never','3\nanswer=x','-2','1','2 '];
  const scores=new Float32Array([10,5,5,2,1]);
  const choose=prefix=>graphChoice(scores,0,prefix,i=>prefix+tokens[i]);
  assert.equal(choose('x='),1);
  assert.equal(choose('answer='),2);
  assert.equal(choose(''),0);
  assert.equal(graphChoice([2,1],0,'x=1\nanswer=',i=>i?'x=1\nanswer=x':'x=1\nanswer='),1);
});
test('equation-first strips only one designated opening line',()=>{
  const q='Some fresh question';
  assert.equal(lawPrompt(q).split('Question:\n')[1],q);
  assert.equal(graphPrompt(q).includes('LAW:'),false);
  const body='u=2\nanswer=u';
  assert.equal(graphBody('law','LAW: u = t\n'+body),body);
  assert.equal(graphBody('law','extra\n'+body),'extra\n'+body);
  assert.equal(graphBody('graph','LAW: a\n'+body),'LAW: a\n'+body);
});
