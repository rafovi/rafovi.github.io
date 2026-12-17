import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
await page.goto('http://localhost:5680/', { waitUntil: 'networkidle' })
await page.waitForTimeout(6000)
await page.evaluate(() => (window.__deck.speed = 0))
await page.screenshot({ path: '../скрины/orbit/dbg.png' })
console.log(await page.evaluate(() => {
  const r = document.querySelector('.deck').getBoundingClientRect()
  const out = [`deck ${Math.round(r.top)}-${Math.round(r.bottom)}`]
  for (const y of [r.top + 60, r.top + 150, r.top + 250])
    for (let x = 60; x < innerWidth; x += 120) {
      const el = document.elementFromPoint(x, y)
      out.push(`${x},${Math.round(y)}: ${el?.tagName}.${String(el?.className).slice(0, 25)}`)
    }
  return out.join('\n')
}))
await b.close()
