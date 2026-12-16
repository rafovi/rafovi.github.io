// Перевірка каталогу: перемикач, список, превʼю за курсором
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:5680/', w = +(process.argv[3] || 1440), h = +(process.argv[4] || 900);
const mobile = w < 768;
const b = await chromium.launch({ channel: 'msedge' });
const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
const top = () => p.evaluate(() => scrollTo(0, document.querySelector('.cat-bar').getBoundingClientRect().top + scrollY - 120));
await top(); await p.waitForTimeout(1500);
await p.click('.vswitch button:nth-of-type(2)');
await p.waitForTimeout(380);
await p.screenshot({ path: `../скрины/v2/cat-${w}-flip.png` });
await p.waitForTimeout(1200);
await top(); await p.waitForTimeout(800);
if (!mobile) { const r = await p.locator('.row').nth(2).boundingBox(); await p.mouse.move(r.x + 300, r.y + r.height / 2, { steps: 8 }); await p.waitForTimeout(3000); await p.mouse.move(r.x + 320, r.y + r.height / 2 + 130, { steps: 8 }); await p.waitForTimeout(250); }
await p.screenshot({ path: `../скрины/v2/cat-${w}-list.png` });
console.log('rows', await p.locator('.row').count(), 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
// фільтр у режимі списку
await p.locator('.chip-btn').nth(1).click(); await p.waitForTimeout(1200);
console.log('rows after filter', await p.locator('.row').count());
await p.locator('.chip-btn').nth(0).evaluate(b => b.click()); await p.waitForTimeout(1200); console.log('rows all', await p.locator('.row').count(), await p.locator('.chip-btn').nth(0).textContent());
await p.click('.vswitch button:nth-of-type(1)'); await p.waitForTimeout(1500);
console.log('cards back', await p.locator('.card').count(), 'visible', await p.evaluate(() => [...document.querySelectorAll('.card')].filter(c => getComputedStyle(c).opacity === '1').length));
console.log('errors', errs);
await b.close();
