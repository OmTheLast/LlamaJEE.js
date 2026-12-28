const {test} = require('node:test');
const assert = require('node:assert/strict');
const {scene, extract} = require('./motion.js');
const close = (x,y) => assert.ok(Math.abs(x-y)<1e-7, x+' vs '+y);
const pair = 'y1(t) = 20t - 5t²\ny2(t) = 20(t-1) - 5(t-1)^2, t >= 1';
test('two offset trajectories intersect above ground', () => {
  const {paths:[a,b],meetings,duration} = scene(pair);
  assert.deepEqual(meetings,[2.5]);
  assert.equal(duration,5);
  assert.equal(b.start,1);
  close(a.height(2.5),18.75);
  close(b.height(2.5),18.75);
  close(a.velocity(2.5),-5);
  close(b.velocity(2.5),5);
  close(b.velocity(b.apex),0);
});
test('extract equations from mixed prose and simple display notation', () => {
  const source = String.raw`Working
\[y_{1}(t)=20t-5t^{2}\]
$y_2(t)=20\cdot(t-1)−5(t-1)^2,\quad t\geq 1$
At the crossing…`;
  assert.deepEqual(scene(extract(source)).meetings,[2.5]);
});
test('downward launch, different accelerations and non-overlapping flights', () => {
  const [p] = scene('y(t)=40 - 10t - 5t^2').paths;
  close(p.end,2); close(p.apex,0);
  assert.deepEqual(scene('y1(t)=10-t^2\ny2(t)=9+4t-2t^2').meetings.length,1);
  assert.deepEqual(scene('y1(t)=t-t^2\ny2(t)=(t-2)-(t-2)^2, t>=2').meetings,[]);
  assert.deepEqual(scene('y1(t)=t-t^2\ny2(t)=t-t^2').meetings,[]);
});
test('recompute landing and heights across 100 launch conditions', () => {
  for (let u=1; u<=100; u++) {
    const [p] = scene('y(t)='+u+'t-4.905t²').paths;
    close(p.end,2*u/9.81); close(p.top,u*u/19.62); close(p.height(p.end),0);
  }
});
test('unsupported, ambiguous and unsafe inputs fail closed', () => {
  for (const text of ['t^3','t*t*t','1 2t - 5t²','-t²','t+5t²','t/0','100000000t-t²','20(t-1)-5(t-1)^2',
    't-(t²','10-t²; alert(1)','10-t² + this','NaN-t²','10-t², t>=-1','10-t², t>=1, t<=2',
    '10-t² + <svg>','10-t² + '+ '('.repeat(300)]) assert.throws(()=>scene('y(t)='+text),Error,text);
  for (const text of ['y=2t','a'.repeat(65537),pair+'\ny(t)=10-t²','y(t)=4-t²\ny(t)=5-t²'])
    assert.throws(()=>extract(text));
});
test('two crossings, tangent and launch-only contact', () => {
  const both = scene('y1(t)=20-t²\ny2(t)=17+4t-2t²');
  assert.deepEqual(both.meetings,[1,3]);
  assert.deepEqual(scene('y1(t)=20-t²\ny2(t)=16+4t-2t²').meetings,[2]);
  assert.deepEqual(scene('y1(t)=10t-t²\ny2(t)=20t-t²').meetings,[]);
});
test('preserve explicit time bounds and reject a missing launch delay', () => {
  assert.equal(scene('y(t) = 10-2t-t², t≥1').paths[0].start,1);
  assert.throws(()=>scene('y(t) = 10-2t-t², t≥3'));
  assert.throws(()=>scene('y(t) = 20(t-1)-5(t-1)²'));
  assert.throws(()=>scene('y(t) = 10000000t-5t²'));
});
test('degree literals give numeric vertical components without executing expressions', () => {
  for (const [f,angle] of [['sin',30], ['cos',60]]) {
    const [p] = scene('y(t)=26*'+f+'('+angle+'°)*t-4.9*t^2').paths;
    close(p.velocity(0),13);
    close(p.top,169/19.6);
  }
  for (const x of ['sin(t)', 'cos(60)', 'sin(400°)', 'cos(0°+1)', 'sin(30°).x', 'sin(30°);run()']) {
    assert.throws(() => scene('y(t)=20*'+x+'*t-4.9t²'));
  }
});
