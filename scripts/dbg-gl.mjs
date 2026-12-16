import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5680/');
console.log(await p.evaluate(() => ({ hover: matchMedia('(hover: hover) and (pointer: fine)').matches, gl: !!document.createElement('canvas').getContext('webgl'), cls: document.querySelector('.sc').className, red: matchMedia('(prefers-reduced-motion: reduce)').matches })));
await b.close();
