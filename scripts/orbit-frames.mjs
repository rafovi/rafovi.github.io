import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
await page.goto('http://localhost:5680/', { waitUntil: 'networkidle' })
await page.waitForTimeout(5500)
const slugs = await page.evaluate(() => [...document.querySelectorAll('.deck__face')].map((a) => a.getAttribute('href').split('/').slice(-2, -1)[0]))
await page.evaluate((i) => (window.__deck.ang = -(i * 360) / 11 + 12), slugs.indexOf('fatsion'))
await page.waitForTimeout(300)
// плавна безперервна прокрутка вниз (як колесом), кадри по ходу
const shots = [0, 150, 350, 550, 800]
for (let y = 0; y <= 800; y += 25) {
  await page.evaluate((y) => window.scrollTo(0, y), y)
  await page.waitForTimeout(110)
  if (shots.includes(y)) await page.screenshot({ path: `../скрины/orbit/f-${y}.png` })
}
await page.waitForTimeout(1200)
await page.screenshot({ path: `../скрины/orbit/f-800.png` })
console.log('lock', slugs[await page.evaluate(() => window.__deck.lock)], 'showcase', await page.evaluate(() => document.querySelector('.sc-prog [aria-current="true"]')?.getAttribute('aria-label')))
await b.close()
