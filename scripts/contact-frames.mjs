import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
await p.goto('http://localhost:5690/', { waitUntil: 'networkidle' })
await p.waitForTimeout(3000)
await p.evaluate(() => window.scrollTo(0, document.getElementById('contact').offsetTop - 300))
await p.waitForTimeout(80)
await p.evaluate(() => window.scrollTo(0, document.getElementById('contact').offsetTop - 120))
for (const t of [150, 400, 800, 1800]) {
  await p.waitForTimeout(t === 150 ? 150 : t - [150, 400, 800, 1800][[150, 400, 800, 1800].indexOf(t) - 1])
  await p.screenshot({ path: `../скрины/v2/contact-${t}.png`, scale: 'css' })
}
await b.close()
