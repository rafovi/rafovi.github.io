import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/LangContext'
import { gsap, lockScroll, prefersReduced, scrollToId } from '../lib/motion'
import { contactLinks, site } from '../config/site'
import type { Lang } from '../data/projects'
import { Arrow, useMagnetic } from './ui'

export const NAV = [
  { id: 'top', key: 'home' },
  { id: 'work', key: 'projects' },
  { id: 'services', key: 'services' },
  { id: 'about', key: 'about' },
  { id: 'contact', key: 'contact' },
] as const

export function go(e: React.MouseEvent, id: string, after?: () => void) {
  e.preventDefault()
  after?.()
  scrollToId(id)
  history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id)
}

export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLang()
  return (
    <div className={'lang ' + className} role="group" aria-label={t.nav.langLabel} data-lang={lang}>
      <span className="lang__thumb" aria-hidden="true" />
      {(['ua', 'en'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          className={'lang__btn' + (lang === l ? ' is-active' : '')}
          aria-pressed={lang === l}
          lang={l === 'ua' ? 'uk' : 'en'}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export function Logo() {
  return (
    <span className="logo">
      <span className="logo__mark" aria-hidden="true" />
      <span className="logo__word">{site.brand}</span>
    </span>
  )
}

export default function Header() {
  const { t } = useLang()
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('top')
  const [open, setOpen] = useState(false)
  const navRef = useRef<HTMLUListElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const ctaRef = useMagnetic<HTMLAnchorElement>(0.25)

  const progRef = useRef<HTMLElement>(null)
  // вигляд шапки після прокрутки + тонка лінія прогресу сторінки (лише transform)
  useEffect(() => {
    const on = () => {
      setScrolled(scrollY > 40)
      const max = document.documentElement.scrollHeight - innerHeight
      progRef.current?.style.setProperty('transform', `scaleX(${max > 0 ? Math.min(scrollY / max, 1).toFixed(4) : 0})`)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  // активний розділ: останній із розділів меню, чий верх уже вище середини екрана
  useEffect(() => {
    const ids = NAV.map((n) => n.id).filter((i) => i !== 'top')
    let raf = 0
    const check = () => {
      raf = 0
      const line = innerHeight * 0.45
      let cur = 'top'
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) cur = id
      }
      setActive(cur)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
    }
  }, [])

  // індикатор навігації: їде до активного / наведеного пункту
  const movePill = (el: HTMLElement | null) => {
    const pill = pillRef.current
    const nav = navRef.current
    if (!pill || !nav) return
    if (!el) {
      gsap.to(pill, { opacity: 0, duration: 0.25 })
      return
    }
    const r = el.getBoundingClientRect()
    const nr = nav.getBoundingClientRect()
    gsap.to(pill, {
      x: r.left - nr.left,
      width: r.width,
      opacity: 1,
      duration: prefersReduced() ? 0 : 0.45,
      ease: 'power3.out',
    })
  }
  const activeEl = () => navRef.current?.querySelector<HTMLElement>(`[data-id="${active}"]`) ?? null
  useLayoutEffect(() => {
    movePill(active === 'top' ? null : activeEl())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, t])

  useEffect(() => {
    lockScroll(open)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    if (open) addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className={'header' + (scrolled ? ' is-scrolled' : '') + (open ? ' is-menu' : '')}>
        <span className="header__progress" aria-hidden="true">
          <i ref={progRef} />
        </span>
        <div className="header__inner">
          <a href="#top" className="header__logo" aria-label={`${site.brand} — ${t.nav.home}`} onClick={(e) => go(e, 'top', () => setOpen(false))}>
            <Logo />
          </a>
          <nav className="header__nav" aria-label="Main">
            <ul ref={navRef} onMouseLeave={() => movePill(active === 'top' ? null : activeEl())}>
              <span ref={pillRef} className="nav-pill" aria-hidden="true" />
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={'#' + n.id}
                    data-id={n.id}
                    className={'nav-link' + (active === n.id ? ' is-active' : '')}
                    aria-current={active === n.id ? 'true' : undefined}
                    onMouseEnter={(e) => movePill(e.currentTarget)}
                    onFocus={(e) => movePill(e.currentTarget)}
                    onClick={(e) => go(e, n.id)}
                  >
                    {t.nav[n.key]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header__right">
            <LangSwitch className="header__lang" />
            <a ref={ctaRef} href="#contact" className="btn btn--primary btn--sm header__cta" onClick={(e) => go(e, 'contact')}>
              <span className="btn-label">{t.nav.cta}</span>
              <Arrow />
            </a>
            <button
              type="button"
              className={'burger' + (open ? ' is-open' : '')}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span className="burger__text">{open ? t.nav.close : t.nav.menu}</span>
              <span className="burger__lines" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  )
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const panel = el.querySelector('.mmenu__panel')
    const items = el.querySelectorAll('.mmenu__item')
    const foot = el.querySelectorAll('.mmenu__foot > *')
    if (first.current) {
      first.current = false
      gsap.set(el, { visibility: 'hidden' })
      return
    }
    const reduce = prefersReduced()
    // Панель розкривається колом від кнопки «Меню»
    const btn = document.querySelector('.burger')?.getBoundingClientRect()
    const cx = btn ? btn.left + btn.width / 2 : innerWidth - 40
    const cy = btn ? btn.top + btn.height / 2 : 32
    const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 20
    gsap.killTweensOf([el, panel, items, foot])
    if (open) {
      gsap.set(el, { visibility: 'visible' })
      if (reduce) {
        gsap.set(panel, { clipPath: 'none' })
        gsap.set([items, foot], { opacity: 1, y: 0, '--wght': 640 })
      } else {
        gsap.fromTo(panel, { clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${R}px at ${cx}px ${cy}px)`, duration: 0.75, ease: 'power3.inOut' })
        gsap.fromTo(items, { opacity: 0, x: -24, '--wght': 160 }, { opacity: 1, x: 0, '--wght': 640, duration: 0.8, ease: 'power3.out', stagger: 0.06, delay: 0.25 })
        gsap.fromTo(foot, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, delay: 0.5 })
      }
      setTimeout(() => el.querySelector<HTMLElement>('.mmenu__item a')?.focus({ preventScroll: true }), 300)
    } else {
      if (reduce) {
        gsap.set(el, { visibility: 'hidden' })
        return
      }
      gsap.to([items, foot], { opacity: 0, duration: 0.2 })
      gsap.to(panel, {
        clipPath: `circle(0px at ${cx}px ${cy}px)`,
        duration: 0.55,
        ease: 'power3.inOut',
        delay: 0.1,
        onComplete: () => {
          gsap.set(el, { visibility: 'hidden' })
        },
      })
    }
  }, [open])

  return (
    <div ref={ref} id="mobile-menu" className="mmenu" aria-hidden={!open} inert={!open}>
      <div className="mmenu__panel">
        <nav aria-label="Mobile">
          <ol className="mmenu__list">
            {NAV.map((n, i) => (
              <li className="mmenu__item" key={n.id}>
                <a href={'#' + n.id} onClick={(e) => go(e, n.id, onClose)}>
                  <span className="mmenu__idx">0{i + 1}</span>
                  <span className="mmenu__txt">{t.nav[n.key]}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mmenu__foot">
          <LangSwitch />
          <a href="#contact" className="btn btn--primary" onClick={(e) => go(e, 'contact', onClose)}>
            <span className="btn-label">{t.nav.cta}</span>
            <Arrow />
          </a>
          <ul className="mmenu__contacts">
            {contactLinks().map((c) => (
              <li key={c.key}>
                <a href={c.href} target="_blank" rel="noopener noreferrer">
                  {c.label}
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
