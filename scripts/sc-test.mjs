// Перевірка шоукейсу: node scripts/sc-test.mjs [url] [w] [h]
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:5680/', w = +(process.argv[3] || 1440), h = +(process.argv[4] || 900);
const OUT = '../скрины/v2';
const mobile = w < 768;
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
const p = await ctx.newPage();
const errs = [];
p.on('console', m => m.type() === 'error' && errs.push(m.text()));
p.on('pageerror', e => errs.push(e.message));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
await p.evaluate(() => document.querySelector('.sc-stage').scrollIntoView({ block: 'center' }));
await p.waitForTimeout(2500);
const tag = `${w}`;
await p.screenshot({ path: `${OUT}/sc-${tag}-a.png` });
console.log('gl', await p.evaluate(() => document.querySelector('.sc').className));
if (!mobile) {
  await p.click('.sc-arrows button:last-child');
  await p.evaluate(() => scrollTo(0, document.querySelector('.sc-stage').getBoundingClientRect().top + scrollY - 90));
  await p.waitForTimeout(450);
  await p.screenshot({ path: `${OUT}/sc-${tag}-mid.png` });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}/sc-${tag}-b.png` });
  // drag
  await p.evaluate(() => scrollTo(0, document.querySelector('.sc-stage').getBoundingClientRect().top + scrollY - 90));
  await p.waitForTimeout(600);
  const box = await p.locator('.sc-link').boundingBox();
  await p.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
  await p.mouse.down();
  for (let i = 1; i <= 10; i++) { await p.mouse.move(box.x + box.width * 0.7 - i * 30, box.y + box.height / 2); await p.waitForTimeout(16); }
  await p.waitForTimeout(100);
  await p.screenshot({ path: `${OUT}/sc-${tag}-drag.png` });
  await p.mouse.up();
  await p.waitForTimeout(250);
  await p.screenshot({ path: `${OUT}/sc-${tag}-drag2.png` });
  await p.waitForTimeout(1400);
  await p.keyboard.press('Tab');
} else {
  const box = await p.locator('.sc-link').boundingBox();
  const cdp = await ctx.newCDPSession(p);
  const y = box.y + box.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width * 0.8, y }] });
  for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box.x + box.width * 0.8 - i * 25, y }] }); await p.waitForTimeout(16); }
  await p.screenshot({ path: `${OUT}/sc-${tag}-drag.png` });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.waitForTimeout(1600);
}
await p.screenshot({ path: `${OUT}/sc-${tag}-c.png` });
console.log('idx', await p.evaluate(() => document.querySelector('.sc-count').textContent), 'scrollX', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
console.log('errors', errs);
await b.close();
