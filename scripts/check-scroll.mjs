// Перевірка: довгі скриншоти прокручуються рівно до низу рамки (URL=... node scripts/check-scroll.mjs)
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'msedge' });
for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob });
  await p.goto(process.env.URL || 'http://localhost:5690/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  // прокрутка шматками — рамки в різних фазах нахилу
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H * 0.6; y += 300) { await p.mouse.wheel(0, 300); await p.waitForTimeout(60); }
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => [...document.querySelectorAll('img.long')].map((img) => {
    const v = img.parentElement.closest('[style*="--shift"]') || img.parentElement;
    const want = img.naturalWidth ? Math.round(img.offsetWidth * img.naturalHeight / img.naturalWidth - v.clientHeight) : null;
    return [img.src.split('/').slice(-2, -1)[0], v.style.getPropertyValue('--shift'), want];
  }));
  const bad = r.filter(([, s, want]) => want !== null && Math.abs(-parseInt(s) - want) > 1);
  console.log(w, 'images', r.length, 'loaded', r.filter((x) => x[2] !== null).length, 'mismatch', JSON.stringify(bad));
  // наведення на рамку і перевірка, що в кінці низ зображення = низ вікна
  if (!mob) {
    const f = p.locator('.feat .browser').first();
    await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
    await f.hover(); await p.waitForTimeout(10000);
    console.log('feat bottom gap', await p.evaluate(() => { const i = document.querySelector('.feat img.long'); const v = i.parentElement; return Math.round(v.getBoundingClientRect().bottom - i.getBoundingClientRect().bottom); }));
  } else {
    const f = p.locator('.feat .browser__view').first();
    await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(10500);
    console.log('touch auto bottom gap', await p.evaluate(() => { const i = document.querySelector('.feat img.long'); const v = i.parentElement; return Math.round(v.getBoundingClientRect().bottom - i.getBoundingClientRect().bottom); }));
  }
}
await b.close();
