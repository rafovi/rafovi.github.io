// Покадрова перевірка вступу: node scripts/frames.mjs [w] [h]
import { chromium } from 'playwright';
import fs from 'node:fs';
const [w, h] = [Number(process.argv[2] || 1440), Number(process.argv[3] || 900)];
const OUT = '../скрины/frames'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const mobile = w < 768;
const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
const p = await c.newPage();
await p.goto(process.env.URL || 'http://localhost:5680/', { waitUntil: 'domcontentloaded' });
const t0 = Date.now();
for (const t of [100, 400, 700, 1000, 1400, 1900, 2600, 3600]) {
  const wait = t - (Date.now() - t0); if (wait > 0) await p.waitForTimeout(wait);
  await p.screenshot({ path: `${OUT}/${w}-${t}.png` });
}
await b.close();
