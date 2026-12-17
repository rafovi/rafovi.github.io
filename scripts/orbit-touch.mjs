// Орбіта на сенсорних екранах: тап відкриває сайт, горизонтальний свайп крутить, вертикальний — прокручує
import { chromium } from 'playwright'
const URL = process.argv[2] || 'http://localhost:5680/'
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const [w, h] of [[390, 844], [820, 1180], [1024, 768]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: true, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  const pops = []
  ctx.on('page', (p) => pops.push(p))
  const errs = []
  page.on('pageerror', (e) => errs.push(String(e)))
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForTimeout(6000)
  const cdp = await ctx.newCDPSession(page)
  const touch = async (pts) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] })
    for (const [x, y] of pts.slice(1)) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
      await page.waitForTimeout(16)
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const c = await page.evaluate(() => {
    const r = document.querySelector('.deck').getBoundingClientRect()
    return { x: innerWidth / 2, y: Math.min(r.top + 90, innerHeight - 60), top: r.top }
  })
  // якщо сцена нижче екрана — підкручуємо
  if (c.top > page.viewportSize().height - 150) {
    await page.evaluate((t) => window.scrollTo(0, t - 300), c.top + scrollY)
    await page.waitForTimeout(600)
    Object.assign(c, await page.evaluate(() => {
      const r = document.querySelector('.deck').getBoundingClientRect()
      return { x: innerWidth / 2, y: r.top + 90 }
    }))
  }
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.deck__face')?.getAttribute('href'), c)
  const sp1 = await page.evaluate(async () => { const a = window.__deck.ang; await new Promise((r) => setTimeout(r, 1000)); return window.__deck.ang - a })
  await touch([[c.x, c.y]])
  await page.waitForTimeout(900)
  const tapUrls = pops.splice(0).map((p) => p.url())
  const a0 = await page.evaluate(() => window.__deck.ang)
  const y0 = await page.evaluate(() => scrollY)
  await touch(Array.from({ length: 10 }, (_, i) => [c.x + 60 - i * 18, c.y + i]))
  await page.waitForTimeout(800)
  const a1 = await page.evaluate(() => window.__deck.ang)
  const swipePops = pops.length
  await touch(Array.from({ length: 10 }, (_, i) => [c.x, c.y - i * 25]))
  await page.waitForTimeout(800)
  const y1 = await page.evaluate(() => scrollY)
  console.log(`${w}x${h} обертання ${sp1.toFixed(1)}°/с | під пальцем ${under} | тап → ${tapUrls.join(',') || 'нічого'} | свайп ←: ${(a1 - a0).toFixed(1)}°, вкладок ${swipePops} | вертикальний свайп: прокрутка ${Math.round(y1 - y0)}px | помилки ${errs.length}`)
  await ctx.close()
}
await b.close()
