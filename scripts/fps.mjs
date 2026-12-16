// Плавність прокрутки по розділах (headless Edge з відеокартою): node scripts/fps.mjs [url] [w] [h]
import { chromium } from 'playwright'
const URL = process.argv[2] || 'http://localhost:5690/'
const [w, h] = [Number(process.argv[3] || 1440), Number(process.argv[4] || 900)]
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const mobile = w < 768
const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })
const p = await c.newPage()
await p.goto(URL, { waitUntil: 'networkidle' })
await p.waitForTimeout(3500)
if (process.env.CSS) await p.addStyleTag({ content: process.env.CSS })
const ids = (process.env.IDS || 'work,projects,services,why,process,about,contact').split(',')
for (const id of ids) {
  const r = await p.evaluate(async (id) => {
    const el = document.getElementById(id) || document.querySelector('.' + id)
    if (!el) return null
    const top = el.getBoundingClientRect().top + scrollY - innerHeight * 0.6
    const len = Math.max(el.offsetHeight, innerHeight)
    window.scrollTo(0, top)
    await new Promise((r) => setTimeout(r, 400))
    const dts = []
    let last = performance.now()
    const t0 = last
    await new Promise((res) => {
      const f = (t) => {
        dts.push(t - last)
        last = t
        const k = (t - t0) / 2500
        window.scrollTo(0, top + len * Math.min(k, 1))
        if (k < 1) requestAnimationFrame(f)
        else res()
      }
      requestAnimationFrame(f)
    })
    dts.shift()
    const s = [...dts].sort((a, b) => a - b)
    return { fps: Math.round((1000 * dts.length) / dts.reduce((a, b) => a + b, 0)), p95: s[Math.floor(s.length * 0.95)].toFixed(1), long: dts.filter((d) => d > 25).length, n: dts.length }
  }, id)
  console.log(w, id.padEnd(9), JSON.stringify(r))
}
await b.close()
