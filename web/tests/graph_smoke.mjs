import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { graphPrompt, lawPrompt } from '../graph-prompt.js';

// Only UI behavior uses a simulated response. This does not test model accuracy.
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    if (!navigator.gpu) Object.defineProperty(navigator,'gpu',{value:{}});
    window.Worker = class {
      constructor(){window.stub=this;}
      postMessage(data) {
        if(data.type==='load') this.onmessage({data:{type:'ready'}});
        if(data.type==='solve') window.request=data;
      }
      terminate(){window.terminated=true;}
    };
  });
  const url=new URL('graph.html',process.env.JEE_BROWSER_URL || 'http://127.0.0.1:5173/');
  await page.goto(url.href);
  const example = 'A cyclist travels at 3 m/s for 6 seconds. What distance does the cyclist cover in metres?';
  await page.fill('#question',example);
  await page.click('#generate');
  const req = await page.evaluate(()=>window.request);
  assert.equal(req.maxNewTokens,768);
  assert.equal(req.checkpoint,'4b-step30');
  assert.equal(req.prompt,graphPrompt(example));
  assert.equal(req.harness,'direct');
  const source='v=3\nt=6\nd=v*t\nanswer=d';
  await page.evaluate(text=>window.stub.onmessage({data:{type:'token',fullText:text}}),source);
  assert.equal(await page.inputValue('#code'),source);
  assert.equal(await page.locator('.graph-panel').count(),0);
  await page.evaluate(text=>window.stub.onmessage({data:{type:'complete',text,stopReason:'stop'}}),source);
  const result=()=>page.textContent('.graph-total');
  assert.match(await result(),/18$/);
  await page.getByLabel('Change v',{exact:true}).fill('4');
  assert.match(await result(),/24$/);
  await page.getByRole('button',{name:'d',exact:true}).click();
  assert.equal(await page.locator('[data-trace=upstream]').count(),2);
  await page.getByRole('button',{name:'Reset values'}).click();
  assert.match(await result(),/18$/);
  for(const width of [340,390,768,1200]){
    await page.setViewportSize({width,height:860});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  }
  await page.click('summary');
  await page.fill('#code','a=1\nanswer=unknown');
  await page.click('#run');
  assert.match(await page.textContent('.graph-error'),/Unknown/);
  assert.equal(await page.locator('.graph-total').count(),0);
  await page.fill('#code','answer=18');
  await page.click('#run');
  assert.match(await page.textContent('.graph-error'),/no links/);
  await page.fill('#code',source);
  await page.click('#run');
  assert.match(await result(),/18$/);
  await page.click('#generate');
  await page.click('#stop');
  assert.ok(await page.evaluate(()=>window.terminated));
  assert.equal(await page.locator('.graph-total').count(),0);
  for (const mode of ['mask','law']) {
    await page.selectOption('#mode',mode);
    await page.click('#generate');
    const q=await page.evaluate(()=>window.request);
    assert.equal(q.graphMode,mode);
    assert.equal(q.prompt,(mode==='law'?lawPrompt:graphPrompt)(example));
    assert.equal(q.maxNewTokens,768);
    assert.equal(await page.isDisabled('#mode'),true);
    const text=mode==='law'?'LAW: d=v*t\n'+source:source;
    await page.evaluate(text=>window.stub.onmessage({data:{type:'complete',text,stopReason:'stop'}}),text);
    assert.match(await result(),/18$/);
    assert.equal(await page.inputValue('#code'),text);
  }
  assert.deepEqual(errors,[]);
  console.log('Graph UI passed. Prompt, streaming, edits, reset, trace, responsive layout, invalid input and stop.');
} finally { await browser.close(); }
