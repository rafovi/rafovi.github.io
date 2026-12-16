// Знімки під час прокрутки (з анімаціями): node scripts/scrollshots.mjs w h
import { chromium } from 'playwright';
import fs from 'node:fs';
const [w, h] = [Number(process.argv[2] || 1440), Number(process.argv[3] || 900)];
const OUT = '../скрины/scroll'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const mobile = w < 768;
const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
const p = await c.newPage();
const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(process.env.URL || 'http://localhost:5690/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
const targets = (process.env.T || '#work:-0.3,#work:0.6,#projects:0,#projects:0.7,#services:0.2,.why:0.1,.process:0.2,#about:0.15,#contact:0,.footer:1').split(',');
let i = 0;
for (const t of targets) {
  const [sel, off] = t.split(':');
  // прокрутка «колесом», щоб спрацювали Lenis і тригери
  const y = await p.evaluate(([sel, off]) => { const el = document.querySelector(sel); const r = el.getBoundingClientRect(); return Math.max(0, Math.min(r.top + scrollY + Number(off) * innerHeight, document.documentElement.scrollHeight - innerHeight)); }, [sel, off]);
  let cur = await p.evaluate(() => scrollY);
  while (Math.abs(y - cur) > 5) { await p.mouse.wheel(0, Math.max(-500, Math.min(500, y - cur))); await p.waitForTimeout(60); const n = await p.evaluate(() => scrollY); if (Math.abs(n - cur) < 1) break; cur = n; }
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}/${w}-${String(i++).padStart(2, '0')}.png` });
}
console.log('errors:', errs.length ? errs : 'none');
await b.close();
