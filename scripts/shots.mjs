// Снимки всех сайтов портфолио: node scripts/shots.mjs [slug ...]
// Desktop 1440x900, mobile 390x844 (@2x), длинный снимок страницы. Сохраняет PNG в ../скрины/raw
import { chromium } from 'playwright';
import fs from 'node:fs';
const OUT = process.env.OUT || '../скрины/raw';
fs.mkdirSync(OUT, { recursive: true });
const all = ['onyra','oretty','mirvo','flemio','orvena','klaro','clotwert','fatsion','tapie','velmora','lignaveo'];
const list = process.argv.slice(2).length ? process.argv.slice(2) : all;
const reduce = process.env.RM === '1' ? 'reduce' : 'no-preference';
const browser = await chromium.launch({ channel: 'msedge' });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 400) { await page.mouse.wheel(0, 400); await sleep(process.env.SLOW ? 450 : 120); }
  await sleep(1200);
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(1500);
}
async function shoot(slug, kind) {
  const mobile = kind === 'mobile';
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, reducedMotion: reduce,
  });
  const page = await ctx.newPage();
  await page.goto(`https://rafovi.github.io/${slug}/`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await sleep(6500); // заставки
  await page.screenshot({ path: `${OUT}/${slug}-${kind}.png` });
  await scrollThrough(page);
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(800);
  await page.screenshot({ path: `${OUT}/${slug}-${kind}-full.png`, fullPage: true });
  await ctx.close();
  console.log('ok', slug, kind);
}
for (const s of list) { for (const k of ['desktop','mobile']) { try { await shoot(s, k); } catch (e) { console.log('FAIL', s, k, e.message.split('\n')[0]); } } }
await browser.close();
