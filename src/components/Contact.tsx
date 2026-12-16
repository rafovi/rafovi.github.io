import { useEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { contactLinks } from '../config/site'
import { gsap, isTouch, prefersReduced, ScrollTrigger } from '../lib/motion'
import { Arrow, LinkButton, SectionLabel, useReveal } from './ui'
import { WeightText } from './WeightText'

/**
 * Фінальний екран. Літери заголовка реагують на курсор: ближче — жирніші
 * (продовження «хвилі насиченості» з першого екрана).
 */
export default function Contact() {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  useReveal(root, [lang])
  const links = contactLinks()
  const tg = links.find((l) => l.key === 'telegram')

  useEffect(() => {
    const el = root.current!
    const title = el.querySelector<HTMLElement>('.contact__title')!
    let tl: gsap.core.Tween | undefined
    // слова виринають знизу з легким поворотом — лише transform/opacity, без перерахунку тексту
    const words = title.querySelectorAll<HTMLElement>('.wt-word')
    if (!prefersReduced()) gsap.set(words, { yPercent: 70, rotation: 5, opacity: 0, transformOrigin: '0% 100%' })
    const st = ScrollTrigger.create({
      trigger: title,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        if (prefersReduced()) return
        tl = gsap.to(words, { yPercent: 0, rotation: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.11, clearProps: 'transform,opacity' })
      },
    })
    // фінальний екран заливається лаймом, коли доходимо до нього (і світлішає назад при поверненні)
    const flood = ScrollTrigger.create({
      trigger: el,
      start: 'top 55%',
      onEnter: () => el.classList.add('is-lime'),
      onLeaveBack: () => el.classList.remove('is-lime'),
    })
    if (prefersReduced()) el.classList.add('is-lime')

    if (isTouch() || prefersReduced())
      return () => {
        st.kill()
        flood.kill()
      }
    // реакція на курсор
    const chars = [...title.querySelectorAll<HTMLElement>('.wt-char')]
    let raf = 0
    let mx = -9999
    let my = -9999
    let rects: { el: HTMLElement; x: number; y: number }[] = []
    const measure = () => {
      rects = chars.map((c) => {
        const r = c.getBoundingClientRect()
        return { el: c, x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })
    }
    const frame = () => {
      raf = 0
      const R = 260
      rects.forEach(({ el: c, x, y }) => {
        const d = Math.hypot(mx - x, my - y)
        const k = Math.max(0, 1 - d / R)
        c.style.setProperty('--near', (k * k).toFixed(3))
      })
    }
    const move = (e: PointerEvent) => {
      if (!rects.length) measure()
      mx = e.clientX
      my = e.clientY
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const leave = () => {
      mx = my = -9999
      if (!raf) raf = requestAnimationFrame(frame)
      rects = []
    }
    title.addEventListener('pointermove', move)
    title.addEventListener('pointerleave', leave)
    addEventListener('scroll', leave, { passive: true })
    return () => {
      st.kill()
      flood.kill()
      tl?.kill()
      cancelAnimationFrame(raf)
      title.removeEventListener('pointermove', move)
      title.removeEventListener('pointerleave', leave)
      removeEventListener('scroll', leave)
    }
  }, [lang])

  return (
    <section id="contact" ref={root} className="contact section" aria-labelledby="contact-title">
      <div className="contact__flood" aria-hidden="true" />
      <div className="wrap contact__inner">
        <SectionLabel index="07">{t.contact.label}</SectionLabel>
        <WeightText as="h2" id="contact-title" className="contact__title" lines={t.contact.title.map((l) => l.split(' '))} />
        <div className="contact__row">
          <p className="contact__lead" data-reveal>
            {t.contact.lead}
          </p>
          <div className="contact__actions" data-reveal>
            {tg && (
              <LinkButton href={tg.href} target="_blank" rel="noopener noreferrer" className="btn--xl" magnetic>
                {t.contact.write}
              </LinkButton>
            )}
            <ul className="contact__links">
              {links.map((l) => (
                <li key={l.key}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="contact__link">
                    <span className="contact__link-k">{l.label}</span>
                    <span className="contact__link-v">{l.handle}</span>
                    <Arrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
