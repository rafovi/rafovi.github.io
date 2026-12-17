// Перевірка орбіти першого екрана: node scripts/orbit-test.mjs [url]
import { chromium } from 'playwright'
import fs from 'node:fs'
const URL = process.argv[2] || 'http://localhost:5680/'
const OUT = '../скрины/orbit'
fs.mkdirSync(OUT, { recursive: true })
const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const ctx = await b.newContext({ viewport: { width: +(process.env.W || 1440), height: +(process.env.H || 900) } })
const errs = []
const pops = []
const page = await ctx.newPage()
ctx.on('page', (pg) => pops.push(pg))
page.on('pageerror', (e) => errs.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
const ang = () => page.evaluate(() => window.__deck.ang)
const rate = async (ms = 1500) => {
  const a = await ang()
  await page.waitForTimeout(ms)
  return (((await ang()) - a) / ms) * 1000
}
const closePops = async () => {
  const urls = []
  for (const pg of pops.splice(0)) {
    await pg.waitForLoadState('commit').catch(() => {})
    urls.push(pg.url())
    await pg.close()
  }
  return urls
}
await page.goto(URL, { waitUntil: 'networkidle' })
await page.waitForTimeout(6000)
const deck = await page.evaluate(() => {
  const r = document.querySelector('.deck').getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + Math.min(r.height * 0.3, 200) }
})
console.log('speed °/s (норма ≈ -9.5):', (await rate()).toFixed(2))
await page.mouse.move(deck.x, deck.y)
console.log('speed під курсором:', (await rate()).toFixed(2))
await page.mouse.down()
console.log('speed із натиснутою кнопкою:', (await rate(1000)).toFixed(2))
await page.mouse.up()
await page.waitForTimeout(800)
console.log('клік у центр відкрив:', await closePops())

// які посилання реально під курсором (сітка точок по сцені)
const hits = await page.evaluate(() => {
  const r = document.querySelector('.deck').getBoundingClientRect()
  const set = new Set()
  for (let x = 0; x <= innerWidth; x += 40)
    for (let y = r.top; y < Math.min(r.bottom, innerHeight); y += 30) {
      const el = document.elementFromPoint(x, y)
      const a = el && el.closest('.deck__face')
      if (a) set.add(a.getAttribute('href').split('/').slice(-2, -1)[0])
    }
  return [...set]
})
console.log('видимі клікабельні карточки:', hits.join(', '))
// бічна карточка: клікаємо лівіше від центру
const side = await page.evaluate(() => {
  const r = document.querySelector('.deck').getBoundingClientRect()
  for (let x = 40; x < innerWidth / 2 - 300; x += 20) {
    const el = document.elementFromPoint(x, r.top + 150)
    const a = el && el.closest('.deck__face')
    if (a) return { x, y: r.top + 150, slug: a.getAttribute('href').split('/').slice(-2, -1)[0] }
  }
  return null
})
if (side) {
  await page.mouse.click(side.x, side.y)
  await page.waitForTimeout(800)
  console.log('клік по бічній', side.slug, '→', await closePops())
}
// перетягування — сайт не відкривається, орбіта повертається
const a0 = await ang()
await page.mouse.move(deck.x, deck.y)
await page.mouse.down()
for (let i = 1; i <= 12; i++) {
  await page.mouse.move(deck.x - i * 25, deck.y)
  await page.waitForTimeout(16)
}
await page.mouse.up()
await page.waitForTimeout(700)
console.log('перетягування: зсув', ((await ang()) - a0).toFixed(1), '°, відкрито вкладок:', (await closePops()).length)
await page.waitForTimeout(2500)
console.log('після кидка швидкість:', (await rate(1000)).toFixed(2))

// переходи в шоукейс із різними проєктами в центрі
const slugs = await page.evaluate(() => [...document.querySelectorAll('.deck__face')].map((a) => a.getAttribute('href').split('/').slice(-2, -1)[0]))
for (const slug of ['onyra', 'fatsion', 'velmora', 'mirvo', 'lignaveo', 'tapie']) {
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(5200)
  const i = slugs.indexOf(slug)
  await page.evaluate((i) => (window.__deck.ang = -(i * 360) / 11 + 9), i) // трохи не по центру
  await page.waitForTimeout(400)
  // запис кута кожен кадр
  await page.evaluate(() => {
    window.__rec = []
    const f = () => {
      window.__rec.push(window.__deck.ang)
      window.__recId = requestAnimationFrame(f)
    }
    f()
  })
  await page.mouse.move(720, 300)
  for (let k = 0; k < 14; k++) {
    await page.mouse.wheel(0, 100)
    await page.waitForTimeout(90)
  }
  await page.waitForTimeout(1500)
  const mid = await page.evaluate(() => ({ lock: window.__deck.lock, k: +window.__deck.k.toFixed(2), y: Math.round(scrollY) }))
  await page.screenshot({ path: `${OUT}/${process.env.W || 1440}-${slug}-handoff.png` })
  const sc = await page.evaluate(() => document.querySelector('.sc-prog [aria-current="true"]')?.getAttribute('aria-label'))
  const front = await page.evaluate(() => {
    let best = null
    let bo = 0
    document.querySelectorAll('.deck__face').forEach((f) => {
      const o = +getComputedStyle(f).opacity
      if (o > bo) {
        bo = o
        best = f.getAttribute('href').split('/').slice(-2, -1)[0]
      }
    })
    return best
  })
  await page.evaluate(() => document.getElementById('work').scrollIntoView())
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `${OUT}/${process.env.W || 1440}-${slug}-showcase.png` })
  // назад угору — без стрибків
  await page.evaluate(() => (window.__rec.length = 0))
  for (let k = 0; k < 30; k++) {
    await page.mouse.wheel(0, -120)
    await page.waitForTimeout(60)
  }
  await page.waitForTimeout(1500)
  const back = await page.evaluate(() => {
    cancelAnimationFrame(window.__recId)
    const r = window.__rec
    let mx = 0
    for (let j = 1; j < r.length; j++) mx = Math.max(mx, Math.abs(r[j] - r[j - 1]))
    return { maxStep: +mx.toFixed(2), frames: r.length, y: scrollY, k: window.__deck.k }
  })
  const sp = await rate(1000)
  console.log(`${slug.padEnd(9)} у центрі→ зафіксовано: ${slugs[mid.lock]}, попереду: ${front}, шоукейс: ${sc} | назад: макс. крок ${back.maxStep}°/кадр, y=${back.y}, k=${back.k}, швидкість ${sp.toFixed(1)}`)
}
console.log('errors', errs)
await b.close()
