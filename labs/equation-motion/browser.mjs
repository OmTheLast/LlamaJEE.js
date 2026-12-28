import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

// Use the browser test dependency already declared in web/package.json.
const require = createRequire(new URL('../../web/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const context = await browser.newContext({ offline: true, serviceWorkers: 'block' });
  const page = await context.newPage();
  const issues = [];
  page.on('pageerror', e => issues.push(e.message));
  page.on('console', m => { if (m.type() === 'error') issues.push(m.text()); });
  page.on('request', r => { if (!r.url().startsWith('file:')) issues.push(r.url()); });
  await page.goto(new URL('./index.html', import.meta.url).href);
  for (const width of [1370, 960, 390, 320]) {
    await page.setViewportSize({ width, height: 840 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const read = selector => page.locator(selector).textContent();
  await page.getByText('Equal height').click();
  assert.equal(await read('#clock'), '2.50 s');
  assert.match(await read('#insight'), /18.75/);
  await page.click('#reset');
  assert.equal(await read('#value2'), 'Waiting');
  await page.click('#play');
  await page.waitForFunction(() => parseFloat(document.getElementById('clock').value) > 0);
  await page.click('#play');
  assert.equal(await read('#play'), 'Play');
  await page.locator('#time').press('End');
  assert.equal(await read('#value2'), 'Landed');
  for (const index of [1, 2, 3, 0]) {
    await page.selectOption('#preset', { index });
    assert.equal(await read('#notice'), '');
    assert.equal(await page.locator('#legend div').count(), index > 1 ? 1 : 2);
  }
  await page.fill('#source', 'Working\ny(t) = 30t - 5t^2\nAnswer');
  await page.click('#apply');
  await page.getByText('A peaks').click();
  assert.match(await read('#insight'), /45 m/);
  await page.fill('#source', 'y(t)=<img src=x>');
  await page.click('#apply');
  assert.match(await read('#notice'), /unchanged/);
  assert.equal(await page.locator('img').count(), 0);
  assert.deepEqual(issues, []);
  console.log('Offline Chrome checks passed on', browser.version());
} finally {
  await browser.close();
}
