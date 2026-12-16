import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5680/', { waitUntil: 'networkidle' });
await p.waitForTimeout(4000);
await p.mouse.move(700, 300);
await p.mouse.wheel(0, 450); await p.waitForTimeout(1500);
console.log(await p.evaluate(() => [...document.querySelectorAll('.deck__face')].map(f => f.style.opacity + '|' + getComputedStyle(f).opacity + '|' + getComputedStyle(f).transition).join('\n')));
await b.close();
