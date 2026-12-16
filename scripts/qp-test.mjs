// Швидкий перегляд: відкриття, перемикач пристрою, свайп, Esc і фокус
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:5680/', w = +(process.argv[3] || 1440), h = +(process.argv[4] || 900);
const mobile = w < 768;
const b = await chromium.launch({ channel: 'msedge' });
const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);
const btn = p.locator('.card .icon-btn').first();
await btn.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
await btn.click(); await p.waitForTimeout(1400);
await p.screenshot({ path: `../скрины/v2/qp-${w}-a.png` });
await p.click('.qp__device button:nth-of-type(2)'); await p.waitForTimeout(1500);
await p.screenshot({ path: `../скрины/v2/qp-${w}-phone.png` });
const t0 = await p.locator('#qp-title').textContent();
if (mobile) {
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y: 120 }] });
  for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 300 - i * 30, y: 122 }] }); await p.waitForTimeout(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
} else {
  await p.keyboard.press('ArrowRight');
}
await p.waitForTimeout(900);
const t1 = await p.locator('#qp-title').textContent();
console.log('switch', t0, '→', t1, 'focus in dialog:', await p.evaluate(() => !!document.activeElement.closest('.qp')));
await p.keyboard.press('Escape'); await p.waitForTimeout(1200);
console.log('closed', await p.locator('.qp').count() === 0, 'focus back:', await p.evaluate(() => document.activeElement.className));
console.log('errors', errs);
await b.close();
