import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/LangContext'
import { gsap, prefersReduced, ScrollTrigger } from '../lib/motion'
import { SectionLabel, useReveal } from './ui'

/** Закріплена «розповідь» лише на широких і достатньо високих екранах і без прохання «менше руху» */
const PIN_Q = '(min-width: 1024px) and (min-height: 640px)'

function usePin() {
  const get = () => matchMedia(PIN_Q).matches && !prefersReduced()
  const [pin, setPin] = useState(get)
  useEffect(() => {
    const mq = matchMedia(PIN_Q)
    const on = () => setPin(get())
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return pin
}

/**
 * Процес.
 * Компʼютер: секція закріплюється, етапи змінюють один одного під час прокрутки —
 * великий номер «перекочується», назва й текст виїжджають з-під маски.
 * Телефон і планшет: вертикальна лінія заповнюється, етапи «вмикаються» по черзі.
 */
export default function Process() {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  const pin = usePin()
  const [cur, setCur] = useState(0)
  const steps = t.process.steps
  const n = steps.length
  useReveal(root, [lang, pin])

  useEffect(() => {
    const el = root.current!
    const items = [...el.querySelectorAll<HTMLElement>('.proc__step')]
    if (prefersReduced()) {
      items.forEach((s) => s.classList.add('is-on'))
      el.style.setProperty('--p', '1')
      return
    }
    let st: ScrollTrigger
    if (pin) {
      st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          el.style.setProperty('--p', self.progress.toFixed(4))
          setCur(Math.min(n - 1, Math.floor(self.progress * n * 0.999)))
        },
      })
    } else {
      st = ScrollTrigger.create({
        trigger: el.querySelector('.proc__steps'),
        start: 'top 70%',
        end: 'bottom 60%',
        scrub: 0.5,
        onUpdate: (self) => {
          const p = self.progress
          el.style.setProperty('--p', p.toFixed(4))
          items.forEach((s, i) => s.classList.toggle('is-on', p >= i / n || (i === 0 && p > 0)))
        },
      })
    }
    ScrollTrigger.refresh()
    return () => st.kill()
  }, [pin, n])

  // зміна етапу на компʼютері: назва й текст виїжджають з-під маски
  const first = useRef(true)
  useLayoutEffect(() => {
    if (first.current || !pin) {
      first.current = false
      return
    }
    const li = root.current!.querySelectorAll('.proc__step')[cur]
    if (!li || prefersReduced()) return
    gsap.fromTo(li.querySelectorAll('.proc__mask > span'), { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06 })
    gsap.fromTo(li.querySelector('.proc__text'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', delay: 0.12 })
  }, [cur, pin])

  return (
    <section
      ref={root}
      className={'process' + (pin ? ' is-pin' : ' section')}
      style={{ '--n': n, '--cur': cur } as React.CSSProperties}
      aria-labelledby="process-title"
    >
      <div className="proc__sticky">
        <div className="wrap proc__inner">
          <header className="proc__head">
            <SectionLabel index="05">{t.process.label}</SectionLabel>
            <h2 id="process-title" className="sec-title" data-reveal>
              {t.process.title}
            </h2>
            {pin && (
              <ol className="proc__nav" aria-hidden="true">
                {steps.map(([title], i) => (
                  <li key={i} className={i === cur ? 'is-cur' : i < cur ? 'is-done' : ''}>
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    {title}
                  </li>
                ))}
              </ol>
            )}
          </header>

          {pin && (
            <div className="proc__big" aria-hidden="true">
              <span className="proc__big-0">0</span>
              <span className="proc__roll">
                {steps.map((_, i) => (
                  <span key={i}>{i + 1}</span>
                ))}
              </span>
            </div>
          )}

          <div className="proc__track">
            <div className="proc__line" aria-hidden="true">
              <i />
            </div>
            <ol className="proc__steps">
              {steps.map(([title, text], i) => (
                <li key={i} className={'proc__step' + (pin && i === cur ? ' is-cur' : '')} style={{ '--i': i } as React.CSSProperties}>
                  <span className="proc__node" aria-hidden="true" />
                  <span className="proc__num">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="proc__title">
                    <span className="proc__mask">
                      <span>{title}</span>
                    </span>
                  </h3>
                  <p className="proc__text">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
