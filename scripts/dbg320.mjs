import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge' });
const c = await b.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
const p = await c.newPage();
await p.goto('http://localhost:5680/', { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
for (const sel of ['.card__ghost','.filters','.cat-grid','.cat-shown','.sec-head--split','.deck','.hero','.featured','.catalog','.services','.why','.process','.about','.contact','.footer','.header']) {
  const sw = await p.evaluate((sel) => { const es=[...document.querySelectorAll(sel)]; es.forEach(e=>e.style.display='none'); const w=document.documentElement.scrollWidth; es.forEach(e=>e.style.display=''); return w }, sel);
  console.log(sel, sw);
}
console.log(await p.evaluate(() => {
  const out = [];
  document.querySelectorAll('body *').forEach(el => { const r = el.getBoundingClientRect(); if (r.right > 320.5 && r.width && el.closest('.catalog') && !el.closest('.filters__bar')) out.push(el.tagName + '.' + String(el.className).slice(0, 50) + ' ' + Math.round(r.left) + '-' + Math.round(r.right)); });
  return [document.documentElement.scrollWidth, innerWidth, ...out.slice(0, 30)].join('\n');
}));
await b.close();
