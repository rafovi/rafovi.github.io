// Готує зображення проєкту зі знімків scripts/shots.mjs:
//   node scripts/webp.mjs <slug> [y1,y2]   — y: позиції (px на 1440) для кадрів «Розділ N»
// Результат: public/projects/<slug>/desktop.webp, desktop-720.webp, mobile.webp, long.webp, extra-N.webp
import sharp from 'sharp';
import fs from 'node:fs';

const [slug, extras = ''] = process.argv.slice(2);
if (!slug) {
  console.log('Використання: node scripts/webp.mjs <slug> [y1,y2]');
  process.exit(1);
}
const RAW = process.env.RAW || '../скрины/raw';
const OUT = `public/projects/${slug}`;
fs.mkdirSync(OUT, { recursive: true });
const q = { quality: 80, effort: 6 };

await sharp(`${RAW}/${slug}-desktop.png`).resize(1440, 900, { position: 'top' }).webp(q).toFile(`${OUT}/desktop.webp`);
await sharp(`${RAW}/${slug}-desktop.png`).resize(720, 450, { position: 'top' }).webp(q).toFile(`${OUT}/desktop-720.webp`);
await sharp(`${RAW}/${slug}-mobile.png`).resize(585, 1266, { position: 'top' }).webp(q).toFile(`${OUT}/mobile.webp`);

// довгий знімок: ширина 1200, не довше ~6000 px (вага!)
const full = sharp(`${RAW}/${slug}-desktop-full.png`);
const { height } = await full.metadata();
const cut = Math.min(height, 7200);
await sharp(`${RAW}/${slug}-desktop-full.png`)
  .extract({ left: 0, top: 0, width: 1440, height: cut })
  .resize(1200)
  .webp({ quality: 72, effort: 6 })
  .toFile(`${OUT}/long.webp`);

const ys = extras.split(',').filter(Boolean).map(Number);
for (const [i, y] of ys.entries()) {
  await sharp(`${RAW}/${slug}-desktop-full.png`)
    .extract({ left: 0, top: Math.min(y, height - 900), width: 1440, height: 900 })
    .resize(1200, 750)
    .webp(q)
    .toFile(`${OUT}/extra-${i + 1}.webp`);
}
console.log('готово:', OUT, ys.length ? `(+${ys.length} розділи)` : '');
