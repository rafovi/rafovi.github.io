import { useEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { SectionLabel, useReveal, Arrow } from './ui'
import { go } from './Header'

/** Маленькі «живі зразки» замість однакових іконок — кожен показує свою ідею рухом */
const Specimens = [
  () => <span className="spc spc--type">Aa</span>,
  () => (
    <span className="spc spc--devices">
      <i />
    </span>
  ),
  () => (
    <svg className="spc spc--curve" viewBox="0 0 120 60">
      <path d="M6 54 C 50 54, 60 6, 114 6" />
      <circle r="5">
        <animateMotion dur="2.6s" repeatCount="indefinite" path="M6 54 C 50 54, 60 6, 114 6" keyPoints="0;1;1" keyTimes="0;0.65;1" calcMode="spline" keySplines="0.7 0 0.2 1;0 0 1 1" />
      </circle>
    </svg>
  ),
  () => (
    <span className="spc spc--speed">
      <i />
    </span>
  ),
  () => (
    <span className="spc spc--ui">
      <i className="spc-btn" />
      <svg className="spc-cursor" viewBox="0 0 16 16"><path d="M2 1 14 8 8.5 9 6 15z" /></svg>
    </span>
  ),
  () => (
    <span className="spc spc--measure">
      <i />
      <b>24</b>
    </span>
  ),
  () => (
    <svg className="spc spc--tree" viewBox="0 0 120 60">
      <path d="M60 10V24M24 24H96M24 24V38M60 24V38M96 24V38" />
      <rect x="52" y="2" width="16" height="10" />
      <rect x="16" y="38" width="16" height="10" />
      <rect x="52" y="38" width="16" height="10" />
      <rect x="88" y="38" width="16" height="10" />
    </svg>
  ),
]

export default function Why() {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  useReveal(root, [lang])

  // зразки рухаються лише, коли блок на екрані
  useEffect(() => {
    const el = root.current!
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-live', e.isIntersecting), { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={root} className="why section" aria-labelledby="why-title">
      <div className="wrap why__inner">
        <header className="sec-head why__head">
          <SectionLabel index="04">{t.why.label}</SectionLabel>
          <h2 id="why-title" className="sec-title" data-reveal>
            {t.why.title}
          </h2>
        </header>
        <ul className="why__grid">
          {t.why.items.map(([title, text], i) => {
            const S = Specimens[i]
            return (
              <li key={i} className="why__cell" data-reveal style={{ '--d': i } as React.CSSProperties}>
                <div className="why__spc" aria-hidden="true">
                  {S && <S />}
                </div>
                <p className="why__idx">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="why__title">{title}</h3>
                <p className="why__text">{text}</p>
              </li>
            )
          })}
          <li className="why__cell why__cell--cta" data-reveal style={{ '--d': 7 } as React.CSSProperties}>
            <a href="#contact" onClick={(e) => go(e, 'contact')}>
              <span>{t.nav.cta}</span>
              <Arrow />
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
