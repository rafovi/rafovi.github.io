// Перевірка верстки: node scripts/audit.mjs [url] — знімки всієї сторінки та пошук вилітань за екран
import { chromium } from 'playwright';
import fs from 'node:fs';
const url = process.argv[2] || 'http://localhost:5680/';
const OUT = process.env.OUT || '../скрины/audit';
fs.mkdirSync(OUT, { recursive: true });
const sizes = (process.env.SIZES || '1920x1080,1440x900,1280x650,1024x768,768x1024,430x932,390x844,375x812,320x640').split(',').map(s => s.split('x').map(Number));
const browser = await chromium.launch({ channel: 'msedge' });
for (const [w, h] of sizes) {
  const mobile = w < 768;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: process.env.RM === '0' ? 'no-preference' : 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', e => errs.push(e.message));
  if (process.env.LANG_EN) await page.addInitScript(() => localStorage.setItem('rafovi-lang', 'en'));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // прокрутити, щоб підвантажились lazy-зображення
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(600);
  const res = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const bad = [];
    const skip = (el) => el.closest('.deck, .filters__bar, .card__stage, .footer__word, .hero__grid, .mmenu, .card__view, .browser__view, .sr-only, .qp, .sc-peek, .sc-glow, .sc-view, .fp, .contact__flood, .svc__shot, .why__spc');
    document.querySelectorAll('body *').forEach(el => {
      if (skip(el)) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none') return;
      if (r.right > vw + 1 || r.left < -1) bad.push(`${el.tagName}.${(el.className && el.className.baseVal === undefined ? el.className : '').toString().slice(0, 40)} L${Math.round(r.left)} R${Math.round(r.right)}`);
      if (/^(H1|H2|H3|P|A|BUTTON|SPAN)$/.test(el.tagName) && el.scrollWidth > el.clientWidth + 2 && cs.overflow !== 'visible' && el.clientWidth > 0) bad.push('clip ' + el.tagName + '.' + el.className);
    });
    return { sw: document.documentElement.scrollWidth, vw, bad: [...new Set(bad)].slice(0, 25), h: document.documentElement.scrollHeight };
  });
  await page.screenshot({ path: `${OUT}/${w}x${h}${process.env.LANG_EN ? '-en' : ''}.png`, fullPage: true });
  console.log(`${w}x${h}`, 'scrollW', res.sw, 'vw', res.vw, 'H', res.h, res.bad.length ? '\n  ' + res.bad.join('\n  ') : 'OK', errs.length ? '\n  ERR ' + errs.join(' | ') : '');
  await ctx.close();
}
await browser.close();
