import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/LangContext'
import { projects } from '../data/projects'
import { asset, gsap, prefersReduced, ScrollTrigger } from '../lib/motion'
import { Arrow, SectionLabel, useReveal } from './ui'

/** Приклад з портфоліо для кожної послуги (за slug) */
const EXAMPLES = ['flemio', 'orvena', 'mirvo', 'clotwert', 'lignaveo', 'klaro', 'onyra']

export default function Services() {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  useReveal(root, [lang])

  // лінії рядків «прокреслюються» при появі
  useEffect(() => {
    const el = root.current!
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      ScrollTrigger.batch('.svc__row', {
        start: 'top 92%',
        once: true,
        onEnter: (rows) =>
          gsap.fromTo(rows, { '--line': 0 }, { '--line': 1, duration: 1.1, ease: 'expo.out', stagger: 0.08 }),
      })
    }, el)
    return () => ctx.revert()
  }, [])

  const ex = (i: number) => projects.find((p) => p.slug === EXAMPLES[i])
  return (
    <section id="services" ref={root} className="services section" aria-labelledby="services-title">
      <div className="wrap">
        <header className="sec-head">
          <SectionLabel index="03">{t.services.label}</SectionLabel>
          <h2 id="services-title" className="sec-title" data-reveal>
            {t.services.title}
          </h2>
        </header>
        <div className="svc">
          <ol className="svc__list">
            {t.services.items.map(([title, text], i) => {
              const p = ex(i)
              return (
                <li
                  key={i}
                  className={'svc__row' + (active === i ? ' is-active' : '')}
                  onMouseEnter={() => setActive(i)}
                  onFocusCapture={() => setActive(i)}
                >
                  <span className="svc__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="svc__title">{title}</h3>
                  <p className="svc__text">{text}</p>
                  {p && (
                    <a className="svc__ex" href={p.url} target="_blank" rel="noopener noreferrer">
                      <span className="svc__ex-k">{t.services.example}:</span> {p.name}
                      <Arrow />
                    </a>
                  )}
                </li>
              )
            })}
          </ol>
          <div className="svc__preview" aria-hidden="true">
            <div className="svc__sticky">
              {EXAMPLES.map((s, i) => {
                const p = projects.find((x) => x.slug === s)
                if (!p) return null
                return (
                  <figure key={s} className={'svc__shot' + (active === i ? ' is-on' : '')} style={{ '--acc': p.accent } as React.CSSProperties}>
                    <img src={asset(p.images.desktopSmall)} alt="" loading="lazy" decoding="async" width={720} height={450} />
                    <figcaption>
                      <span>{String(i + 1).padStart(2, '0')}</span>
                      {p.name}
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
