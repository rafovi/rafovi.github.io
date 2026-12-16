// Довгі мобільні знімки → WebP частинами (WebP не може бути вищим за 16383 px):
//   node scripts/mobile-long.mjs  (бере ../скрины/long-m/*.png)
// → public/projects/<slug>/mobile-long-<n>.webp і src/data/mobileLong.json { slug: кількість частин }
import sharp from 'sharp';
import fs from 'node:fs';
const SRC = '../скрины/long-m';
const W = 480;
const PART = 12000;
const out = {};
for (const f of fs.readdirSync(SRC).filter((f) => f.endsWith('.png'))) {
  const slug = f.replace('.png', '');
  const buf = await sharp(`${SRC}/${f}`, { limitInputPixels: false }).resize({ width: W }).png().toBuffer();
  const { height } = await sharp(buf, { limitInputPixels: false }).metadata();
  const n = Math.ceil(height / PART);
  let size = 0;
  for (let i = 0; i < n; i++) {
    const top = i * PART;
    const h = Math.min(PART, height - top);
    const file = `public/projects/${slug}/mobile-long-${i + 1}.webp`;
    await sharp(buf, { limitInputPixels: false }).extract({ left: 0, top, width: W, height: h }).webp({ quality: 70 }).toFile(file);
    size += fs.statSync(file).size;
  }
  out[slug] = n;
  console.log(slug, height, 'px →', n, 'частин,', Math.round(size / 1024), 'КБ');
}
fs.writeFileSync('src/data/mobileLong.json', JSON.stringify(out, null, 2) + '\n');
