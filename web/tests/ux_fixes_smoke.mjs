import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = process.env.JEE_BROWSER_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true, args: ['--disable-gpu'],
});
try {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    if (!navigator.gpu) Object.defineProperty(navigator, 'gpu', { value: {} });
    window.Worker = class extends EventTarget {
      constructor() { super(); window.testWorker = this; }
      postMessage({ type }) {
        if (type === 'load') this.dispatchEvent(new MessageEvent('message', { data: { type: 'ready' } }));
      }
      terminate() {}
    };
  });

  await page.goto(url);
  const $ = (id) => page.locator('#' + id);

  // 3. Plain model choices up front + optgroups in Settings
  assert.equal(await page.locator('#model-quick .quick-choice').count(), 2);
  assert.equal(await page.locator('#model-choice optgroup').count(), 2);
  assert.equal(await $('examples').locator('.example').count(), 3);

  // 1. Switching to 0.8B hides the kinematics sample & shows 0.8B note
  await page.locator('#model-quick .quick-choice[data-model="demo"]').click();
  assert.equal(await $('model-choice').inputValue(), 'demo');
  assert.equal(await $('examples').locator('.example').count(), 2);
  assert.ok(!(await $('examples').innerText()).includes('kinematics'));
  assert.ok(await $('examples-note').isVisible());

  // 5. Reload persists chosen model in localStorage
  await page.reload();
  assert.equal(await $('model-choice').inputValue(), 'demo');
  assert.ok(await page.locator('#model-quick .quick-choice[data-model="demo"]').evaluate((el) => el.classList.contains('active')));
  assert.equal(await $('examples').locator('.example').count(), 2);

  // Switch back to 4B
  await page.locator('#model-quick .quick-choice[data-model="4b-step30"]').click();
  assert.equal(await $('model-choice').inputValue(), '4b-step30');
  assert.equal(await $('examples').locator('.example').count(), 3);
  assert.ok(await $('examples-note').isHidden());

  // 4. Sample hints appear as removable chips & reset when sample text is edited
  await $('example-button').click();
  assert.equal(await $('subject').inputValue(), 'physics');
  assert.ok(await $('hint-chips').isVisible());
  assert.equal(await page.locator('#hint-chips .hint-chip').count(), 3);

  await $('question').fill('What is the derivative of x^3?');
  assert.equal(await $('subject').inputValue(), 'auto');
  assert.equal(await $('exam').inputValue(), 'unspecified');
  assert.equal(await $('answer-type').inputValue(), 'infer');
  assert.ok(await $('hint-chips').isHidden());

  // Manual hint in Settings stays visible as a chip & can be removed by clicking the chip
  await $('model-more').click();
  await $('subject').selectOption('chemistry');
  await $('settings-close').click();
  assert.ok(await $('hint-chips').isVisible());
  assert.equal(await page.locator('#hint-chips .hint-chip').count(), 1);
  await page.locator('#hint-chips .hint-chip').click();
  assert.equal(await $('subject').inputValue(), 'auto');
  assert.ok(await $('hint-chips').isHidden());

  // 2. Headline warning when independent check disagrees (Model: 6 m · Check: 9 m)
  await $('load-button').click();
  await $('example-button').click();
  await $('solve-button').click();
  // Sample hints reset automatically after sending sample
  assert.equal(await $('subject').inputValue(), 'auto');
  assert.ok(await $('hint-chips').isHidden());

  await page.evaluate(() => {
    window.testWorker.dispatchEvent(new MessageEvent('message', {
      data: {
        type: 'complete',
        text: 'PLAN: Use s = u + at.\nWORK: 0 + 2 * 3 = 6.\nCHECK: Looks fine.\nFINAL_ANSWER: 6 m',
        tokens: 24, seconds: 2.1, stopReason: 'stop', harness: { status: 'completed' },
      },
    }));
  });
  assert.ok(await $('final-card').isVisible());
  assert.ok(await $('final-card').evaluate((el) => el.classList.contains('warn')));
  assert.match(await $('final-card').innerText(), /Check disagrees/i);
  assert.match(await $('final-answer').innerText(), /Model:\s*6 m\s*·\s*Check:\s*9 m/);
  assert.match(await $('format-checks').innerText(), /9 m/);

  assert.deepEqual(errors, []);
  console.log('Passed all 5 UX fix checks.');
} finally {
  await browser.close();
}
