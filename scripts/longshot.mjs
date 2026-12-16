// Довгий знімок сайту «як бачить людина»: прокручує сторінку колесом, знімає екран за екраном
// і склеює. Закріплені (pinned) розділи й анімації появи виходять заповненими, без порожнеч.
//   node scripts/longshot.mjs [slug ...]   → ../скрины/long/<slug>.png (1440 px завширшки)
//   MOBILE=1 node scripts/longshot.mjs      → ../скрины/long-m/<slug>.png (телефон 390 px, щільність 1.5)
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';

const MOBILE = !!process.env.MOBILE;
const OUT = process.env.OUT || (MOBILE ? '../скрины/long-m' : '../скрины/long');
fs.mkdirSync(OUT, { recursive: true });
const all = ['onyra', 'oretty', 'mirvo', 'flemio', 'orvena', 'klaro', 'clotwert', 'fatsion', 'tapie', 'velmora', 'lignaveo'];
const list = process.argv.slice(2).length ? process.argv.slice(2) : all;
const W = MOBILE ? 390 : 1440;
const H = MOBILE ? 844 : 900;
const DPR = MOBILE ? 1.5 : 1;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

async function shoot(slug) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: MOBILE, hasTouch: MOBILE });
  await page.goto(`https://rafovi.github.io/${slug}/`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await sleep(6500); // заставки
  const tiles = [];
  tiles.push({ y: 0, buf: await page.screenshot() });
  // після першого кадру ховаємо шапку й дрібні плаваючі кнопки, щоб не повторювались у кожному кадрі
  // (перед кожним кадром: деякі шапки стають «липкими» лише під час прокрутки)
  const hideChrome = () =>
    page.evaluate(() => {
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
        const r = el.getBoundingClientRect();
        const header = r.top <= 2 && r.height < 180 && r.width > innerWidth * 0.8;
        const widget = cs.position === 'fixed' && r.width < 420 && r.height < 240;
        if (header || widget) el.style.setProperty('visibility', 'hidden', 'important');
      }
    });
  let last = 0;
  let still = 0;
  for (let i = 0; i < 200 && still < 3; i++) {
    await page.mouse.move(W / 2, H / 2);
    await page.mouse.wheel(0, H * 0.7);
    await sleep(1100); // плавна прокрутка + анімації появи
    const y = await page.evaluate(() => Math.round(scrollY));
    if (y <= last + 2) {
      still++;
      continue;
    }
    still = 0;
    last = y;
    // карта Google / iframe вантажиться довше — чекаємо, коли вона в кадрі
    const frameInView = await page.evaluate(() =>
      [...document.querySelectorAll('iframe')].some((f) => {
        const r = f.getBoundingClientRect();
        return r.bottom > 0 && r.top < innerHeight && r.height > 50;
      }),
    );
    if (frameInView) await sleep(6000);
    await hideChrome();
    tiles.push({ y, buf: await page.screenshot() });
  }
  const total = last + H;
  const img = sharp({ create: { width: Math.round(W * DPR), height: Math.round(total * DPR), channels: 3, background: '#ffffff' }, limitInputPixels: false }).composite(
    tiles.map((t) => ({ input: t.buf, top: Math.round(t.y * DPR), left: 0 })),
  );
  await img.png().toFile(`${OUT}/${slug}.png`);
  await page.close();
  console.log('ok', slug, total, 'px,', tiles.length, 'кадрів');
}

for (const s of list) {
  try {
    await shoot(s);
  } catch (e) {
    console.log('FAIL', s, e.message.split('\n')[0]);
  }
}
await browser.close();
