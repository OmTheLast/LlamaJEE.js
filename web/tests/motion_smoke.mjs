import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

// A UI regression fixture. Real model outcomes are reported separately.
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const url = process.env.JEE_BROWSER_URL || 'http://127.0.0.1:5173/';
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => route.request().url().startsWith(url) ? route.continue() : route.abort());
  await page.addInitScript(() => {
    if (!navigator.gpu) Object.defineProperty(navigator, 'gpu', {value:{}});
    window.Worker = class extends EventTarget {
      constructor() { super(); window.fixtureWorker = this; }
      postMessage(data) {
        if (data.type === 'load') this.dispatchEvent(new MessageEvent('message',{data:{type:'ready'}}));
        if (data.type === 'solve') window.lastRequest = data;
      }
      terminate() {}
    };
  });
  const send = data => page.evaluate(event => window.fixtureWorker.dispatchEvent(
    new MessageEvent('message', { data:event })), data);
  const ask = async text => {
    await page.fill('#question', text);
    await page.click('#solve-button');
    return page.evaluate(() => window.lastRequest);
  };
  const complete = text => send({type:'complete', text, harness:{status:'completed'}, stopReason:'stop'});
  await page.goto(url);
  await page.click('#load-button');
  const card = page.locator('flight-card');
  const question = 'A ball is thrown vertically up at 14 m/s from a platform 9 m high. Find its peak. Use g = 9.8 m/s².';
  const first = 'y(t) = 9 + 14*t - 4.9*t^2';
  const response = first+'\nGIVEN: Vertical launch\nPLAN: Find the peak\nWORK: v = 14 - 9.8t\nCHECK: v = 0\nFINAL_ANSWER: 19 m';
  const ordinary = await ask(question);
  await complete(response);
  assert.equal(await card.count(),0);
  await page.click('#new-chat');
  await page.check('#motion-mode');
  const req = await ask(question);
  assert.equal(req.checkpoint, '4b-step30');
  assert.equal(req.questionContract.statement, question);
  assert.notEqual(req.prompt, ordinary.prompt);
  await send({type:'token',fullText:first});
  assert.equal(await card.count(),0);
  await send({type:'token',fullText:first+'\n'});
  assert.equal(await card.count(),1);
  assert.equal(await card.locator('#clock').textContent(), '0.00 s');
  await send({type:'token',fullText:first+'\nWORK: more'});
  await complete(response);
  await card.getByText('A peaks').click();
  assert.match(await card.locator('#insight').textContent(), /19 m/);
  await card.locator('#play').click();
  await page.waitForFunction(() => parseFloat(document.querySelector('flight-card').shadowRoot.getElementById('clock').value)>1.45);
  await card.locator('#play').click();
  await page.reload();
  await page.locator('#chat-list button').first().click();
  assert.equal(await card.count(),1);
  assert.equal(await card.locator('#clock').textContent(), '0.00 s');
  for (const width of [1360,390,320]) {
    await page.setViewportSize({width,height:880});
    await page.waitForTimeout(100);
    const sizes = await card.evaluate(e => [e.clientWidth,e.scrollWidth,e.shadowRoot.getElementById('plot').clientWidth]);
    assert.ok(sizes[0] >= sizes[1] && sizes[2]>140, JSON.stringify(sizes));
    if (process.env.SHOT_DIR) await card.screenshot({path:process.env.SHOT_DIR+'/card'+width+'.png'});
  }
  await page.setViewportSize({width:1360,height:880});
  await page.click('#new-chat');
  await page.check('#motion-mode');
  await page.click('#load-button');
  await ask('A ball falls with air resistance. What is its terminal velocity?');
  await complete(response);
  assert.equal(await card.count(),0);
  await ask(question);
  await send({type:'token',fullText:first+'\n'});
  assert.equal(await card.count(),1);
  await send({type:'complete',text:first,harness:{status:'cancelled',stages:[]}});
  assert.equal(await card.count(),0);
  assert.deepEqual(errors,[]);
  console.log('Motion UI fixture passed including reload, narrow widths, invalid context and interruption.');
} finally {
  await browser.close();
}
