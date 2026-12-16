import { chromium } from 'playwright';
const url = process.argv[2], out = process.argv[3], w = +process.argv[4], h = +process.argv[5];
const b = await chromium.launch({ channel: 'msedge' });
const mobile = w < 768;
const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
await p.screenshot({ path: `${out}/${w}-00-hero.png` });
const ids = await p.evaluate(() => [...document.querySelectorAll('main > section, footer')].map((s,i)=>s.className.split(' ')[0]));
let i = 1;
for (const c of ids.slice(1)) {
  const H = await p.evaluate(c => { const el = document.querySelector('.'+c); return el.offsetHeight }, c);
  const top = await p.evaluate(c => document.querySelector('.'+c).getBoundingClientRect().top + scrollY, c);
  for (let y = top; y < top + H; y += h * 0.9) {
    await p.mouse.wheel(0, y - await p.evaluate(()=>scrollY)); await p.waitForTimeout(1300);
    await p.screenshot({ path: `${out}/${w}-${String(i++).padStart(2,'0')}-${c}.png` });
    if (i > 40) break;
  }
}
await b.close();
