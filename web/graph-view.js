import { calculateGraph } from './solution-graph.js';

function element(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const format = x => String(Number(x.toPrecision(9)));

// The original model response stays intact. Only local input values can change.
export function showGraph(target, source) {
  target.replaceChildren();
  let graph;
  try { graph = calculateGraph(source); }
  catch (error) {
    target.append(element('p', 'graph-error', 'Cannot run this draft. ' + error.message));
    return;
  }
  if (!graph.linked) {
    target.append(element('p', 'graph-error', 'The answer has no links to earlier steps.'));
    return;
  }
  const panel = element('div', 'graph-panel');
  const header = element('div', 'graph-head');
  const info = element('p', '', 'Select a step to trace its inputs. Changing a number recalculates the graph locally.');
  const reset = element('button', 'secondary', 'Reset values');
  reset.type = 'button';
  header.append(info,reset);
  const result = element('output','graph-total');
  result.setAttribute('aria-live','polite');
  const rowMap = new Map(), fields = new Map(), outputs = new Map();
  const list = element('div','graph-rows');
  const layers = new Map();
  const levels = new Map();
  const used = graph.nodes.filter(n=>n.used);
  function trace(node) {
    const path = new Set([node.name]);
    for (const n of used.slice().reverse()) {
      if (path.has(n.name)) for (const input of n.inputs) path.add(input);
    }
    for (const [name,box] of rowMap) {
      box.dataset.trace = name === node.name ? 'here' : path.has(name) ? 'upstream' : 'other';
      box.querySelector('button').setAttribute('aria-pressed',String(name === node.name));
    }
  }
  for (const node of used) {
    const level = node.inputs.length ? 1 + Math.max(...node.inputs.map(n=>levels.get(n))) : 0;
    levels.set(node.name,level);
    if (!layers.has(level)) layers.set(level,element('div','graph-layer'));
    const box = element('div','graph-node');
    const button = element('button','trace-node',node.name);
    button.type = 'button';
    button.addEventListener('click',()=>trace(node));
    box.append(button);
    if (node.editable) {
      const field=element('input','graph-input');
      field.setAttribute('aria-label','Change '+node.name);
      field.type='number'; field.step='any'; field.value=String(node.value);
      fields.set(node.name,field);
      field.addEventListener('input',update);
      box.append(field);
    } else {
      if (node.inputs.length) box.append(element('small','graph-edges',node.inputs.join(', ')+' → '+node.name));
      box.append(element('code','graph-formula',node.formula));
      const value=element('strong','graph-value');
      outputs.set(node.name,value);
      box.append(value);
    }
    rowMap.set(node.name,box);
    layers.get(level).append(box);
  }
  for(const [level,layer] of [...layers].sort((a,b)=>a[0]-b[0])){
    list.append(element('h3','graph-step',level===0?'Inputs':level===levels.get('answer')?'Result':'Step '+level),layer);
  }
  function update() {
    try {
      const changes = new Map([...fields].map(([key,field])=>[key,field.valueAsNumber]));
      const next = calculateGraph(source,changes);
      for (const node of next.nodes) {
        if (outputs.has(node.name)) outputs.get(node.name).textContent = '= ' + format(node.value);
      }
      const edited = used.some(n=>fields.has(n.name)&&changes.get(n.name)!==n.value);
      result.textContent = (edited?'Edited result · ':'Calculated result · ') + format(next.value);
    } catch (error) {
      for(const value of outputs.values()) value.textContent='—';
      result.textContent = error.message;
    }
  }
  reset.disabled=!fields.size;
  if(!fields.size) info.textContent='Select a step to trace its inputs. This draft has no editable numeric inputs.';
  reset.addEventListener('click',()=>{
    for(const node of used) if(fields.has(node.name)) fields.get(node.name).value=String(node.value);
    trace(used.at(-1)); update();
  });
  panel.append(header,list,result);
  const unused=graph.nodes.filter(n=>!n.used).map(n=>n.name);
  if (unused.length) panel.append(element('p','graph-note','Unused in the final calculation · '+unused.join(', ')));
  panel.append(element('p','graph-note','The browser checks the arithmetic. The model may still choose an incorrect formula, scale or unit.'));
  target.append(panel);
  trace(used.at(-1)); update();
}
