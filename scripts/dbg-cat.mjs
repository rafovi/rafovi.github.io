import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('console', m => console.log('LOG', m.text()));
await p.goto('http://localhost:5680/', { waitUntil: 'networkidle' });
await p.evaluate(() => document.querySelector('.cat-bar').scrollIntoView());
await p.waitForTimeout(800);
await p.click('.vswitch button:nth-of-type(2)'); await p.waitForTimeout(1500);
{ const r = await p.locator('.row').nth(2).boundingBox(); await p.mouse.move(r.x + 300, r.y + r.height / 2, { steps: 8 }); await p.waitForTimeout(900); }
await p.locator('.chip-btn').nth(1).click(); await p.waitForTimeout(1200);
console.log(await p.evaluate(() => [...document.querySelectorAll('.chip-btn')].map(b => b.className).join(',')));
await p.locator('.chip-btn').nth(0).evaluate(b => b.click()); await p.waitForTimeout(2000);
console.log('rows', await p.locator('.row').count(), await p.evaluate(() => [...document.querySelectorAll('.row')].map(r => r.style.opacity + '/' + r.style.transform).join(' ')));
await b.close();
