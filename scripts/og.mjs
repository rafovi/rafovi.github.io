// Картинка для превʼю посилання (1200×630) — знімок першого екрана після вступу
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const p = await c.newPage();
await p.goto(process.env.URL || 'http://localhost:5690/', { waitUntil: 'networkidle' });
await p.waitForTimeout(4200);
await p.addStyleTag({ content: '.header{display:none!important}' });
await p.waitForTimeout(200);
await p.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 });
await b.close();
