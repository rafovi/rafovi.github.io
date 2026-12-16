import { useEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { prefersReduced, ScrollTrigger } from '../lib/motion'
import { SectionLabel, useReveal } from './ui'

/** Процес: лінія прогресу заповнюється під час прокрутки, кроки «вмикаються» по черзі */
export default function Process() {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  useReveal(root, [lang])

  useEffect(() => {
    const el = root.current!
    const steps = [...el.querySelectorAll<HTMLElement>('.proc__step')]
    if (prefersReduced()) {
      steps.forEach((s) => s.classList.add('is-on'))
      el.style.setProperty('--p', '1')
      return
    }
    const st = ScrollTrigger.create({
      trigger: el.querySelector('.proc__track'),
      start: 'top 78%',
      end: 'bottom 45%',
      scrub: 0.5,
      onUpdate: (self) => {
        const p = self.progress
        el.style.setProperty('--p', p.toFixed(4))
        steps.forEach((s, i) => s.classList.toggle('is-on', p >= i / (steps.length - 1) - 0.001 || (i === 0 && p > 0)))
      },
    })
    return () => st.kill()
  }, [])

  return (
    <section ref={root} className="process section" aria-labelledby="process-title">
      <div className="wrap">
        <header className="sec-head">
          <SectionLabel index="05">{t.process.label}</SectionLabel>
          <h2 id="process-title" className="sec-title" data-reveal>
            {t.process.title}
          </h2>
        </header>
        <div className="proc__track">
          <div className="proc__line" aria-hidden="true">
            <i />
          </div>
          <ol className="proc__steps">
            {t.process.steps.map(([title, text], i) => (
              <li key={i} className="proc__step" style={{ '--i': i } as React.CSSProperties}>
                <span className="proc__node" aria-hidden="true" />
                <span className="proc__num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="proc__title">{title}</h3>
                <p className="proc__text">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
