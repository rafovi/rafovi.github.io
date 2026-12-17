import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { projects, usedCategories } from '../data/projects'
import { asset, gsap, HERO_PICK, isTouch, prefersReduced, ScrollTrigger } from '../lib/motion'
import { WeightText, weightWave } from './WeightText'
import { LinkButton } from './ui'
import { go } from './Header'

/** Підбирає розмір заголовка під ширину колонки й висоту екрана */
function fitHeadline(h: HTMLElement) {
  // під час хвилі ширини слів зафіксовані — міряти не можна
  if (h.classList.contains('is-anim')) return
  const mobile = innerWidth < 700
  const avail = h.parentElement!.clientWidth
  h.style.fontSize = '100px'
  let size: number
  const vh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vh')) * 100 || innerHeight
  if (mobile) {
    // найдовше слово влазить у ширину, а весь заголовок — не вище ~40% екрана
    const words = [...h.querySelectorAll<HTMLElement>('.wt-word')]
    const maxW = Math.max(...words.map((w) => w.scrollWidth))
    size = Math.floor(Math.min((100 * avail) / maxW, 72) * 0.98)
    const maxH = Math.max(vh * 0.4, 240)
    h.style.fontSize = size + 'px'
    while (size > 32 && h.getBoundingClientRect().height > maxH) {
      size -= 2
      h.style.fontSize = size + 'px'
    }
    return
  }
  const lines = [...h.querySelectorAll<HTMLElement>('.wt-line')]
  const maxW = Math.max(...lines.map((l) => l.getBoundingClientRect().width))
  const byHeight = (vh * 0.42) / (lines.length * 1.1)
  size = Math.min((100 * avail) / maxW, byHeight, 190)
  h.style.fontSize = Math.floor(size * 0.98) + 'px'
}

export default function Hero() {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  const firstRun = useRef(true)

  // заголовок: підгонка розміру + хвиля (і при зміні мови)
  useLayoutEffect(() => {
    const el = root.current!
    const h = el.querySelector<HTMLElement>('.hero__title')!
    fitHeadline(h)
    // перераховуємо лише при зміні ширини колонки (висота змінюється від самого тексту)
    let lastW = h.parentElement!.clientWidth
    const ro = new ResizeObserver(() => {
      const w = h.parentElement!.clientWidth
      if (w === lastW) return
      lastW = w
      fitHeadline(h)
    })
    ro.observe(h.parentElement!)
    const onDone = () => fitHeadline(h)
    h.addEventListener('wave:done', onDone)
    const ctx = gsap.context(() => {}, el)
    const first = firstRun.current
    firstRun.current = false
    let cancelled = false
    // хвиля стартує лише після завантаження шрифту — інакше ширини слів неправильні
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve()
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (cancelled) return
      fitHeadline(h)
      ctx.add(() => weightWave(h, { delay: first ? 0.1 : 0, stagger: first ? 0.03 : 0.012 }))
    })
    return () => {
      cancelled = true
      ro.disconnect()
      h.removeEventListener('wave:done', onDone)
      ctx.revert()
    }
  }, [lang])

  // вступ решти елементів + сходження сцени при прокрутці (лише миша)
  useEffect(() => {
    const el = root.current!
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      gsap.from('.hero__grid i', { scaleY: 0, transformOrigin: '50% 0%', duration: 1.4, ease: 'expo.out', stagger: 0.05 })
      gsap.from('[data-hero-in]', { opacity: 0, y: 18, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.35 })
      if (!isTouch()) {
        gsap.to('.hero__copy', {
          yPercent: -18,
          opacity: 0.15,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
        })
      }
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="top" ref={root} className="hero" aria-labelledby="hero-title">
      <div className="hero__grid" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="hero__copy wrap">
        <p className="hero__meta" data-hero-in>
          <span className="dot" aria-hidden="true" />
          <span>{t.hero.role}</span>
          <span className="hero__meta-count">
            {t.hero.projectsCount(projects.length)} · {t.hero.nichesCount(usedCategories.length)}
          </span>
        </p>
        <div className="hero__layout">
          <div className="hero__title-box">
            <WeightText as="h1" id="hero-title" className="hero__title wave-pending" lines={t.hero.lines} />
          </div>
          <div className="hero__aside">
            <p className="hero__lead" data-hero-in>
              {t.hero.lead}
            </p>
            <div className="hero__actions" data-hero-in>
              <LinkButton href="#work" magnetic arrow="s" onClick={(e) => go(e, 'work')}>
                {t.hero.primary}
              </LinkButton>
              <LinkButton href="#contact" variant="ghost" arrow="ne" onClick={(e) => go(e, 'contact')}>
                {t.hero.secondary}
              </LinkButton>
            </div>
            <a href="#work" className="hero__scroll" onClick={(e) => go(e, 'work')} data-hero-in>
              <i aria-hidden="true" />
              <span>{t.hero.scroll}</span>
            </a>
          </div>
        </div>
      </div>
      <HeroDeck />
    </section>
  )
}

/** Секунд на повний оберт */
const TURN = 38
/** Нормалізація кута до (-180, 180] */
const wrap = (x: number) => ((((x % 360) + 540) % 360) - 180)

/**
 * Циліндр-карусель із живих сайтів: вікна браузера стоять по колу й безперервно обертаються.
 * Кут рахує власний цикл (gsap.ticker): базова швидкість + інерційний поштовх (прокрутка, кидок),
 * що плавно згасає. Наведення й натиснута кнопка обертання не зупиняють. Вікна — посилання на сайти.
 */
function HeroDeck() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    const ring = el.querySelector<HTMLElement>('.deck__ring')!
    const tilt = el.querySelector<HTMLElement>('.deck__tilt')!
    const mouse = el.querySelector<HTMLElement>('.deck__mouse')!
    const faces = [...el.querySelectorAll<HTMLElement>('.deck__face')]
    const n = projects.length
    const STEP = 360 / n
    const BASE = -360 / TURN
    let radius = 800
    const size = () => {
      const w = el.clientWidth
      const fw = Math.round(Math.min(Math.max(w * (innerWidth < 700 ? 0.6 : 0.3), 210), 520))
      radius = Math.round((fw / 2 / Math.tan(Math.PI / n)) * 1.06)
      el.style.setProperty('--fw', fw + 'px')
      el.style.setProperty('--r', radius + 'px')
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)

    const reduce = prefersReduced()
    const touch = isTouch()
    const imgs = [...el.querySelectorAll('img')]
    const ctx = gsap.context(() => {})
    const cleanups: (() => void)[] = []
    let cancelled = false

    /* ---------- стан обертання ---------- */
    const m = {
      ang: 140, // поточний кут кільця
      speed: 0, // 0…1 — частка базової швидкості (плавний розгін після вступу)
      boost: 0, // інерційна добавка, °/с, згасає сама
      k: 0, // вага «передачі» в шоукейс (0 — вільне обертання, 1 — проєкт зафіксовано попереду)
      lock: -1, // проєкт, який іде в шоукейс
      sent: -1, // про який проєкт уже повідомили шоукейс
      run: false, // цикл запущено (після вступу)
      visible: true,
      kShown: -1,
    }
    if (import.meta.env.DEV) (window as unknown as { __deck: typeof m }).__deck = m
    const front = (a: number) => {
      let best = 0
      let bd = 999
      for (let i = 0; i < n; i++) {
        const d = Math.abs(wrap(a + i * STEP))
        if (d < bd) {
          bd = d
          best = i
        }
      }
      return best
    }
    const paint = () => {
      ring.style.transform = `rotateY(${m.ang.toFixed(3)}deg)`
      const k = m.k
      if (k > 0) {
        faces.forEach((f, i) => (f.style.opacity = String(1 - Math.min(Math.abs(wrap(m.ang + i * STEP)) / 34, 1) * k)))
      } else if (m.kShown !== 0) {
        faces.forEach((f) => (f.style.opacity = ''))
      }
      if (k !== m.kShown) {
        gsap.set(mouse, { scale: 1 + 0.42 * k, y: el.clientHeight * 0.16 * k })
        m.kShown = k
      }
    }

    /* ---------- перетягування (миша й палець): клік ≠ перетягування ---------- */
    const drag = { id: -1, x0: 0, y0: 0, x: 0, t: 0, v: 0, on: false, moved: false }
    const degPerPx = () => (180 / (Math.PI * radius)) * 1.5

    const tick = (_t: number, dtMs: number) => {
      if (!m.run || !m.visible) return
      const dt = Math.min(dtMs / 1000, 0.05)
      const free = 1 - m.k
      // базове обертання не зупиняється навіть під час перетягування — рука лише додає свій рух
      m.ang += (BASE * m.speed + (drag.on ? 0 : m.boost)) * free * dt
      m.boost *= Math.exp(-dt * 1.6)
      if (Math.abs(m.boost) < 0.01) m.boost = 0
      // «передача»: орбіта плавно притягує проєкт, запамʼятований на початку прокрутки вниз
      if (m.k > 0) {
        if (m.lock < 0) m.lock = front(m.ang)
        m.ang += -wrap(m.ang + m.lock * STEP) * (1 - Math.exp(-dt * 14 * m.k))
      }
      if (m.k >= 0.03 && m.sent !== m.lock) {
        m.sent = m.lock
        dispatchEvent(new CustomEvent(HERO_PICK, { detail: projects[m.lock].slug }))
      }
      if (m.k < 0.03) m.sent = -1
      paint()
    }

    const onDown = (e: PointerEvent) => {
      if (!m.run || (e.pointerType === 'mouse' && e.button !== 0)) return
      drag.id = e.pointerId
      drag.x0 = drag.x = e.clientX
      drag.y0 = e.clientY
      drag.t = performance.now()
      drag.v = 0
      drag.on = false
      drag.moved = false
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x0
      const dy = e.clientY - drag.y0
      if (!drag.on) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) return void (drag.id = -1) // це прокрутка сторінки
        if (Math.abs(dx) < 8) return
        drag.on = drag.moved = true
        el.classList.add('is-drag')
        m.boost = 0
      }
      const now = performance.now()
      const d = (e.clientX - drag.x) * degPerPx()
      m.ang += d * (1 - m.k)
      const dt = Math.max(now - drag.t, 1) / 1000
      drag.v = drag.v * 0.6 + (d / dt) * 0.4
      drag.x = e.clientX
      drag.t = now
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== drag.id) return
      drag.id = -1
      if (!drag.on) return
      drag.on = false
      el.classList.remove('is-drag')
      // кидок: швидкість руки стає поштовхом, що згасає (інерція)
      if (performance.now() - drag.t < 90) m.boost = gsap.utils.clamp(-420, 420, drag.v)
      // клік після перетягування не відкриває сайт
      setTimeout(() => (drag.moved = false), 0)
    }
    const onClick = (e: MouseEvent) => {
      if (drag.moved) {
        e.preventDefault()
        e.stopPropagation()
        drag.moved = false
      }
    }
    const noDrag = (e: Event) => e.preventDefault()
    el.addEventListener('click', onClick, true)
    el.addEventListener('dragstart', noDrag)
    cleanups.push(() => {
      el.removeEventListener('click', onClick, true)
      el.removeEventListener('dragstart', noDrag)
    })

    // анімуємо лише після розпакування зображень (без «вистрибування»)
    Promise.all(imgs.map((i) => i.decode().catch(() => {}))).then(() => {
      if (cancelled) return
      el.classList.add('is-ready')
      if (reduce) return
      ctx.add(() => {
        gsap.from(tilt, { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.2 })
        paint()
        gsap.to(m, {
          ang: 0,
          duration: 2.6,
          delay: 0.2,
          ease: 'expo.out',
          onUpdate: paint,
          onComplete: () => {
            m.run = true
            // плавний розгін до базової швидкості — без ривка після вступу
            gsap.to(m, { speed: 1, duration: 1.4, ease: 'power2.inOut' })
          },
        })
        gsap.ticker.add(tick)
        cleanups.push(() => gsap.ticker.remove(tick))

        // крутимо, поки сцену видно (увесь перший екран, а не лише самий верх сторінки)
        const vis = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (st) => (m.visible = st.isActive) })
        cleanups.push(() => vis.kill())

        // інерція від прокрутки: кожен рух сторінки трохи підганяє орбиту, поштовх згасає
        let lastY = scrollY
        let lastT = 0
        const onScroll = () => {
          const y = scrollY
          const now = performance.now()
          // запамʼятовуємо проєкт у центрі на початку руху вниз (і після паузи, поки передача ще не почалась)
          if (y < 4) m.lock = -1
          else if (y > lastY && m.k < 0.03 && (m.lock < 0 || now - lastT > 400)) m.lock = front(m.ang)
          lastT = now
          const dy = Math.abs(y - lastY)
          lastY = y
          if (!m.visible || drag.on) return
          m.boost = Math.max(m.boost - Math.min(dy, 120) * 0.22, -60)
        }
        addEventListener('scroll', onScroll, { passive: true })
        cleanups.push(() => removeEventListener('scroll', onScroll))

        el.addEventListener('pointerdown', onDown)
        addEventListener('pointermove', onMove, { passive: true })
        addEventListener('pointerup', onUp)
        addEventListener('pointercancel', onUp)
        cleanups.push(() => {
          el.removeEventListener('pointerdown', onDown)
          removeEventListener('pointermove', onMove)
          removeEventListener('pointerup', onUp)
          removeEventListener('pointercancel', onUp)
        })

        if (!touch) {
          /**
           * Перехід до шоукейсу (миша): у міру прокрутки орбіта притягує проєкт, який був у центрі
           * на початку прокрутки, бічні вікна гаснуть, а переднє виїжджає назустріч блоку «У фокусі».
           * Назад — притягування відпускається, обертання триває з того ж кута.
           */
          const ease = gsap.parseEase('power2.inOut')
          const ho = ScrollTrigger.create({
            trigger: el.closest('section'),
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
            onUpdate: (self) => {
              const p = self.progress
              // перші ~15% прокрутки блоку орбіта крутиться вільно, далі за ~півблоку «передає» проєкт
              m.k = ease(gsap.utils.clamp(0, 1, (p - 0.15) / 0.5))
            },
          })
          cleanups.push(() => ho.kill())

          const rx = gsap.quickTo(mouse, 'rotationX', { duration: 1.2, ease: 'power3.out' })
          const ry = gsap.quickTo(mouse, 'rotationY', { duration: 1.2, ease: 'power3.out' })
          const move = (e: PointerEvent) => {
            rx((e.clientY / innerHeight - 0.5) * -6)
            ry((e.clientX / innerWidth - 0.5) * 10)
          }
          addEventListener('pointermove', move, { passive: true })
          cleanups.push(() => removeEventListener('pointermove', move))
        }
      })
    })
    return () => {
      cancelled = true
      ro.disconnect()
      cleanups.forEach((c) => c())
      ctx.revert()
    }
  }, [])

  return (
    <div className="deck" ref={ref} aria-hidden="true">
      <div className="deck__tilt">
        <div className="deck__mouse">
          <div className="deck__stage">
            <div className="deck__ring" style={{ '--n': projects.length } as React.CSSProperties}>
              {projects.map((p, i) => (
                <a
                  key={p.slug}
                  className="deck__face"
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  aria-hidden="true"
                  draggable={false}
                  style={{ '--i': i, '--acc': p.accent } as React.CSSProperties}
                >
                  <span className="deck__bar">
                    <i />
                    <i />
                    <i />
                    <span className="deck__url">rafovi.github.io/{p.slug}</span>
                  </span>
                  <img src={asset(p.images.desktopSmall)} alt="" width={720} height={450} decoding="async" draggable={false} fetchPriority={i < 3 ? 'high' : 'low'} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
