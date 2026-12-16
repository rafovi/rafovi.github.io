// Повний прохід сторінки: консоль, Процес, лаймовий фінал, reduced motion, англійська
import { chromium } from 'playwright'
const URL = process.argv[2] || 'http://localhost:5680/'
const browser = await chromium.launch({ channel: 'msedge' })
async function run(w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: opts.reduce ? 'reduce' : 'no-preference', isMobile: w < 600, hasTouch: w < 600 })
  const page = await ctx.newPage()
  const errs = []
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  page.on('pageerror', (e) => errs.push(String(e)))
  await page.goto(URL, { waitUntil: 'networkidle' })
  if (opts.en) {
    await page.click('.header .lang button:last-child').catch(() => page.evaluate(() => document.querySelectorAll('.lang button')[1].click()))
    await page.waitForTimeout(600)
  }
  await page.waitForTimeout(2500)
  const out = {}
  // прокрутка всієї сторінки кроками
  const H = await page.evaluate(() => document.documentElement.scrollHeight)
  const steps = []
  for (let y = 0; y < H; y += Math.round(h * 0.5)) {
    await page.evaluate((y) => window.scrollTo(0, y), y)
    await page.waitForTimeout(120)
    const s = await page.evaluate(() => {
      const p = document.querySelector('.process')
      return { cur: p ? getComputedStyle(p).getPropertyValue('--cur') : '', pin: p?.classList.contains('is-pin'), lime: document.querySelector('.contact')?.classList.contains('is-lime') }
    })
    steps.push(s)
  }
  out.procCurs = [...new Set(steps.filter((s) => s.pin).map((s) => s.cur.trim()))].join(',')
  out.pin = steps.some((s) => s.pin)
  out.lime = steps.at(-1).lime
  await page.waitForTimeout(800)
  // невидимі після прокрутки тексти (застрягли в анімації появи)
  out.hidden = await page.evaluate(() =>
    [...document.querySelectorAll('[data-reveal], h2, h3, .proc__step, .why__cell, .row, .card')]
      .filter((el) => {
        const r = el.getBoundingClientRect()
        if (!r.width || el.closest('.qp, .sr-only, .sc-desc:not(.is-cur), .proc__step:not(.is-cur)') && el.closest('.is-pin')) return false
        if (el.closest('.sc-descs')) return false
        let o = 1
        for (let n = el; n && n !== document.body; n = n.parentElement) o *= +getComputedStyle(n).opacity
        return o < 0.5 && getComputedStyle(el).visibility !== 'hidden'
      })
      .map((el) => el.tagName + '.' + String(el.className).slice(0, 30))
      .slice(0, 8)
  )
  out.sw = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  // ширина довгих заголовків
  out.titleOverflow = await page.evaluate(() =>
    [...document.querySelectorAll('h1, h2, .why__big, .contact__title, .proc__title')]
      .filter((el) => el.scrollWidth > el.clientWidth + 2 || el.getBoundingClientRect().right > innerWidth + 1)
      .map((el) => el.className)
  )
  out.errs = errs
  console.log(`${w}x${h}${opts.en ? ' EN' : ''}${opts.reduce ? ' REDUCE' : ''}`, JSON.stringify(out))
  await ctx.close()
}
await run(1440, 900)
await run(1440, 900, { en: true })
await run(1440, 900, { reduce: true })
await run(1280, 650)
await run(390, 844)
await run(320, 640, { en: true })
await run(390, 844, { reduce: true })
await browser.close()
