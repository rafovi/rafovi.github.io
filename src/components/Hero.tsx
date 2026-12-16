import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { projects, usedCategories } from '../data/projects'
import { asset, gsap, isTouch, prefersReduced, ScrollTrigger } from '../lib/motion'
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
        gsap.to('.deck__tilt', {
          rotateX: 16,
          scale: 1.12,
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

/**
 * Циліндр-карусель із живих сайтів: вікна браузера стоять по колу
 * й повільно обертаються. Наведення — пауза, миша — легкий нахил.
 */
function HeroDeck() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    const ring = el.querySelector<HTMLElement>('.deck__ring')!
    const tilt = el.querySelector<HTMLElement>('.deck__tilt')!
    const n = projects.length
    const size = () => {
      const w = el.clientWidth
      const fw = Math.round(Math.min(Math.max(w * (innerWidth < 700 ? 0.6 : 0.3), 210), 520))
      const r = Math.round((fw / 2 / Math.tan(Math.PI / n)) * 1.06)
      el.style.setProperty('--fw', fw + 'px')
      el.style.setProperty('--r', r + 'px')
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)

    const reduce = prefersReduced()
    const imgs = [...el.querySelectorAll('img')]
    const ctx = gsap.context(() => {})
    let spin: gsap.core.Tween | null = null
    let st: ScrollTrigger | null = null
    const cleanups: (() => void)[] = []
    let cancelled = false

    // анімуємо лише після розпакування зображень (без «вистрибування»)
    Promise.all(imgs.map((i) => i.decode().catch(() => {}))).then(() => {
      if (cancelled) return
      el.classList.add('is-ready')
      if (reduce) return
      ctx.add(() => {
        gsap.from(tilt, { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.2 })
        const proxy = { a: 140 }
        gsap.set(ring, { rotationY: 140 })
        gsap.to(proxy, {
          a: 0,
          duration: 2.6,
          delay: 0.2,
          ease: 'expo.out',
          onUpdate: () => gsap.set(ring, { rotationY: proxy.a }),
          onComplete: () => {
            spin = gsap.to(ring, { rotationY: '-=360', duration: 70, ease: 'none', repeat: -1 })
            // не крутимо, коли сцени не видно
            st = ScrollTrigger.create({
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              onToggle: (s) => (s.isActive ? spin?.play() : spin?.pause()),
            })
          },
        })
        if (!isTouch()) {
          const rx = gsap.quickTo(el.querySelector('.deck__mouse'), 'rotationX', { duration: 1.2, ease: 'power3.out' })
          const ry = gsap.quickTo(el.querySelector('.deck__mouse'), 'rotationY', { duration: 1.2, ease: 'power3.out' })
          const move = (e: PointerEvent) => {
            rx(((e.clientY / innerHeight) - 0.5) * -6)
            ry(((e.clientX / innerWidth) - 0.5) * 10)
          }
          addEventListener('pointermove', move, { passive: true })
          const enter = () => spin && gsap.to(spin, { timeScale: 0, duration: 0.8 })
          const leave = () => spin && gsap.to(spin, { timeScale: 1, duration: 0.8 })
          el.addEventListener('pointerenter', enter)
          el.addEventListener('pointerleave', leave)
          cleanups.push(() => {
            removeEventListener('pointermove', move)
            el.removeEventListener('pointerenter', enter)
            el.removeEventListener('pointerleave', leave)
          })
        }
      })
    })
    return () => {
      cancelled = true
      ro.disconnect()
      cleanups.forEach((c) => c())
      st?.kill()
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
                  style={{ '--i': i, '--acc': p.accent } as React.CSSProperties}
                >
                  <span className="deck__bar">
                    <i />
                    <i />
                    <i />
                    <span className="deck__url">rafovi.github.io/{p.slug}</span>
                  </span>
                  <img src={asset(p.images.desktopSmall)} alt="" width={720} height={450} decoding="async" fetchPriority={i < 3 ? 'high' : 'low'} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
