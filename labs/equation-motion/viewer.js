'use strict';
const ui = id => document.getElementById(id);
const plot = ui('plot');
const presets = [
  'y1(t) = 20t - 5t²\ny2(t) = 20(t-1) - 5(t-1)², t≥1',
  'y1(t) = 20t - 5t²\ny2(t) = 30(t-1) - 5(t-1)², t≥1',
  'y(t) = 45 - 4.905t²',
  'y(t) = 6t - 0.81t²'
];
const colors = ['#61e1d3','#ffb570'];
const fmt = n => String(+n.toFixed(Math.abs(n)<0.1 ? 4 : 2));
const nameOf = p => p.id === '1' ? 'A' : 'B';
const ink = p => colors[p.id-1];
let scene, t = 0, playing = false, last, frame, draw, events;
function svg(node, tag, attrs, label) {
  const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [key,val] of Object.entries(attrs)) el.setAttribute(key,val);
  if (label !== undefined) el.textContent = label;
  node.append(el);
  return el;
}
function rebuild() {
  const w = plot.clientWidth, h = plot.clientHeight;
  const left = w < 480 ? 88 : 126, right = w-16, bottom = h-32;
  const x = seconds => left+(right-left)*seconds/scene.duration;
  const y = height => bottom-(bottom-36)*height/scene.top;
  plot.replaceChildren();
  const text = (x,y,s,anchor='start') => svg(plot,'text',{x,y,'text-anchor':anchor},s);
  text(left,15,'Height (m)');
  text(right,15,'Time (s)','end');
  for (let i=0;i<=4;i++) {
    const value = scene.top*i/4;
    const yy = y(value);
    svg(plot,'line',{x1:4,y1:yy,x2:right,y2:yy,stroke:i?'#33435e':'#8493ab'});
    if (i) text(left-5,yy+4,fmt(value),'end');
    const xx = x(scene.duration*i/4);
    svg(plot,'line',{x1:xx,y1:30,x2:xx,y2:bottom,stroke:'#43526b','stroke-dasharray':'2 5'});
    text(xx,h-10,fmt(scene.duration*i/4),'middle');
  }
  const cursor = svg(plot,'line',{y1:28,y2:bottom,stroke:'#bccae2','stroke-opacity':0.7});
  const tracks = scene.paths.map((p,i) => {
    const color = ink(p), lane = (left-(w < 480 ? 27 : 40))*(i+1)/(scene.paths.length+1);
    const cx = time => x(time), cy = time => y(p.height(time));
    // A quadratic Bézier with this start tangent represents the entire flight exactly.
    const d = 'M '+cx(p.start)+' '+cy(p.start)+' Q '+cx((p.start+p.end)/2)+' '+
      y(p.height(p.start)+p.velocity(p.start)*(p.end-p.start)/2)+' '+cx(p.end)+' '+bottom;
    svg(plot,'path',{d,stroke:color,'stroke-width':2,'stroke-dasharray':'5 6',opacity:.58});
    const clip = svg(plot,'clipPath',{id:'past'+i});
    const rect = svg(clip,'rect',{x:0,y:0,height:h});
    svg(plot,'path',{d,stroke:color,'stroke-width':3,'clip-path':'url(#past'+i+')'});
    svg(plot,'line',{x1:lane,x2:lane,y1:36,y2:bottom,stroke:color,'stroke-opacity':.25});
    text(lane,h-10,nameOf(p),'middle');
    const group = svg(plot,'g',{});
    const ruler = svg(group,'line',{x1:lane,stroke:color,'stroke-dasharray':'3 4',opacity:.7});
    const dot = svg(group,'circle',{r:4.5,fill:color,stroke:'#15223c','stroke-width':1.5});
    const ball = svg(group,'circle',{cx:lane,r:w<480?8:11,fill:color});
    const highlight = svg(group,'circle',{cx:lane-2.5,r:2.5,fill:'white',opacity:.68});
    const reading = ui('value'+p.id);
    return time => {
      const waiting = time < p.start, ended = time >= p.end;
      const u = Math.max(p.start,Math.min(p.end,time));
      const yy = cy(u);
      group.setAttribute('opacity',waiting ? 0 : 1);
      rect.setAttribute('width',x(u));
      ball.setAttribute('cy',yy);
      highlight.setAttribute('cy',yy-3);
      dot.setAttribute('cy',yy);
      dot.setAttribute('cx',cx(u));
      ruler.setAttribute('y1',yy);
      ruler.setAttribute('y2',yy);
      ruler.setAttribute('x2',cx(u));
      reading.textContent = waiting ? 'Waiting' : ended ? 'Landed' :
        fmt(p.height(u))+' m  ·  '+fmt(p.velocity(u))+' m/s';
    };
  });
  draw = time => {
    cursor.setAttribute('x1',x(time));
    cursor.setAttribute('x2',x(time));
    tracks.forEach(update => update(time));
  };
  seek(t);
}
function seek(time) {
  t = Math.max(0,Math.min(scene.duration,time));
  ui('time').value = t;
  ui('clock').textContent = t.toFixed(2)+' s';
  draw(t);
  for (const e of events) e.button.setAttribute('aria-pressed',Math.abs(e.time-t)<1e-6);
  const message = events.filter(e=>e.time<=t).at(-1)?.message || 'Waiting for the first launch.';
  if (ui('insight').textContent !== message) ui('insight').textContent = message;
}
function pause() {
  cancelAnimationFrame(frame);
  playing = false;
  ui('play').textContent = 'Play';
}
function tick(now) {
  const delta = Math.min(100,now-last);
  last = now;
  seek(t+delta/1000*Number(ui('rate').value));
  if (t >= scene.duration) pause();
  else frame = requestAnimationFrame(tick);
}
function moments() {
  const items = [];
  function add(time,title,message) { items.push({time,title,message}); }
  for (const p of scene.paths) {
    const name = nameOf(p);
    add(p.start,name+' starts','Ball '+name+' starts at '+fmt(p.height(p.start))+' m with a vertical velocity of '+fmt(p.velocity(p.start))+' m/s.');
    if (p.apex>p.start) add(p.apex,name+' peaks','At '+fmt(p.apex)+' s, ball '+name+' reaches '+fmt(p.top)+' m. Its velocity is zero, but its acceleration is still '+fmt(p.c*2)+' m/s².');
    add(p.end,name+' lands','Ball '+name+' reaches ground level at '+fmt(p.end)+' s. The equation stops here.');
  }
  for (const time of scene.meetings) {
    const [a,b] = scene.paths;
    add(time,'Equal height','At '+fmt(time)+' s both balls are '+fmt(a.height(time))+' m above ground. Their velocities are '+fmt(a.velocity(time))+' m/s and '+fmt(b.velocity(time))+' m/s.');
  }
  ui('events').replaceChildren();
  for (const e of items.sort((a,b)=>a.time-b.time)) {
    const button = document.createElement('button'), label = document.createElement('span');
    button.textContent = e.title;
    label.textContent = fmt(e.time)+' s';
    button.append(label);
    button.onclick = () => { pause(); seek(e.time); };
    ui('events').append(button);
    e.button = button;
  }
  return items;
}
function load(text, initial=false) {
  pause();
  ui('notice').className = '';
  try {
    const equations = Motion.extract(text);
    scene = Motion.scene(equations);
    ui('notice').textContent = equations===text.trim() ? '' : 'Plotted only the standalone height equations. Check the time limits.';
  } catch (error) {
    ui('notice').className = 'error';
    ui('notice').textContent = error.message+' Previous plot unchanged.';
    return;
  }
  ui('legend').replaceChildren();
  for (const p of scene.paths) {
    const row = document.createElement('div'), title = document.createElement('b'), value = document.createElement('span');
    title.textContent = 'Ball '+nameOf(p);
    title.className = p.id==='1'?'a':'b';
    value.id = 'value'+p.id;
    row.append(title,value);
    ui('legend').append(row);
  }
  events = moments();
  ui('time').max = scene.duration;
  t = initial ? scene.paths[0].apex : 0;
  rebuild();
}
ui('play').onclick = () => {
  if (playing) return pause();
  if (t>=scene.duration) seek(0);
  playing = true;
  ui('play').textContent = 'Pause';
  last = performance.now();
  frame = requestAnimationFrame(tick);
};
ui('reset').onclick = () => { pause(); seek(0); };
ui('time').oninput = e => { pause(); seek(+e.target.value); };
ui('apply').onclick = () => load(ui('source').value);
ui('preset').onchange = e => {
  ui('source').value = presets[e.target.selectedIndex];
  load(ui('source').value);
};
ui('source').oninput = () => {
  pause();
  ui('preset').selectedIndex = presets.length;
  ui('notice').className = '';
  ui('notice').textContent = 'Plot to apply these edits. The previous scene is paused.';
};
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause(); });
ui('source').value = presets[0];
load(presets[0],true);
new ResizeObserver(rebuild).observe(plot);
