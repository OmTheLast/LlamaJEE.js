import { graphPrompt, lawPrompt, graphBody } from './graph-prompt.js';
import { showGraph } from './graph-view.js';

const $ = id => document.getElementById(id);
const status = text => { $('status').textContent = text; };
const checkpoint = '4b-step30';
let worker, busy = false;
function working(active) {
  busy = active;
  $('stop').hidden = !active;
  for (const id of ['generate','code','run','question','mode']) $(id).disabled = active;
  $('generate').textContent = worker ? 'Solve with 4B' : 'Load 4B and solve';
}
function release(message) {
  worker?.terminate();
  worker = null;
  working(false);
  status(message);
}
function submit() {
  const statement = $('question').value.trim();
  const graphMode = $('mode').value;
  worker.postMessage({
    type:'solve', checkpoint, harness:'direct', maxNewTokens:768, graphMode,
    prompt:graphMode === 'law' ? lawPrompt(statement) : graphPrompt(statement), imageBuffer:null,
    questionContract:{statement, options:{}, response_type:'unspecified', answer_format:{}},
  });
}
function solve(event) {
  event.preventDefault();
  if (busy || !$('question').value.trim()) return;
  if (!navigator.gpu) return status('WebGPU unavailable. You can still paste a calculation below.');
  $('result').replaceChildren();
  $('code').value = '';
  $('work').open = true;
  working(true);
  if (worker) return submit();
  status('Loading the 4B model…');
  worker = new Worker(new URL('./graph.worker.js',import.meta.url),{type:'module'});
  worker.onerror = () => release('The model worker stopped. Try again in a WebGPU browser.');
  worker.onmessage = ({data}) => {
    if (data.type === 'ready') submit();
    if (data.type === 'status') status(data.message);
    if (data.type === 'solve-progress') status((data.phase === 'reading'?'Reading':'Writing')+' · '+data.processed+' / '+data.total);
    if (data.type === 'token') $('code').value = data.fullText;
    if (data.type === 'error') release(data.message);
    if (data.type === 'complete') {
      working(false);
      $('code').value = data.text;
      status(data.stopReason === 'stop' ? 'Model response complete' : 'Draft ended · '+data.stopReason);
      if (data.harness?.status === 'blocked') {
        $('result').textContent = 'Generation stopped. Inspect the incomplete draft below.';
        return;
      }
      const changed = data.harness?.stages[0]?.graphMask?.substitutions.length;
      if (changed != null) status($('status').textContent + ' · Tokens redirected by syntax checks: '+changed);
      showGraph($('result'),graphBody($('mode').value,data.text));
      $('work').open = !$('result').querySelector('.graph-panel');
    }
  };
  worker.postMessage({type:'load',checkpoint});
}
$('ask').addEventListener('submit',solve);
$('stop').addEventListener('click',()=>release('Stopped. The model was released.'));
$('code').addEventListener('input',()=>{ $('result').replaceChildren(); status('Edited calculation'); });
$('question').addEventListener('input',()=>{ $('result').replaceChildren(); $('code').value=''; status('Question changed'); });
$('run').addEventListener('click',()=>{
  showGraph($('result'),graphBody($('mode').value,$('code').value));
  status('Local calculation · no model call');
});

$('mode').addEventListener('change',()=>{
  $('mode-help').textContent = {
    graph:'The browser checks the calculation after generation.',
    mask:'The browser limits symbols and variable names while the model writes.',
    law:'The model states its equation before writing the calculation.',
  }[$('mode').value];
  $('result').replaceChildren();
  $('code').value='';
  status('Ready for a new calculation');
});
