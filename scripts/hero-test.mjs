import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:5680/';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(4000);
await p.mouse.move(700, 300);
for (const y of [0, 200, 450, 700, 950]) {
  await p.mouse.wheel(0, y - await p.evaluate(() => scrollY));
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `../скрины/v2/hero-${y}.png` });
}
await b.close();
