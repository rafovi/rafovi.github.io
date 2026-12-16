import { useEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { projects, usedCategories } from '../data/projects'
import { gsap, prefersReduced, ScrollTrigger } from '../lib/motion'
import { SectionLabel, useReveal } from './ui'

/** Про мене: текст «засвічується» слово за словом під час прокрутки */
export default function About() {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  useReveal(root, [lang])

  useEffect(() => {
    const el = root.current!
    const words = el.querySelectorAll('.about__w')
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.4 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: el.querySelector('.about__text'), start: 'top 82%', end: 'bottom 52%', scrub: true },
        },
      )
    }, el)
    return () => ctx.revert()
  }, [lang])

  // числа рахуються від нуля, коли блок зʼявляється (один раз)
  useEffect(() => {
    const el = root.current!
    if (prefersReduced()) return
    const nums = [...el.querySelectorAll<HTMLElement>('.about__stats dd')].filter((d) => /^\d+$/.test(d.textContent ?? ''))
    const ends = nums.map((d) => Number(d.textContent))
    nums.forEach((d) => (d.textContent = '00'))
    const st = ScrollTrigger.create({
      trigger: el.querySelector('.about__stats'),
      start: 'top 85%',
      once: true,
      onEnter: () =>
        nums.forEach((d, i) => {
          const end = ends[i]
          const o = { v: 0 }
          gsap.to(o, {
            v: end,
            duration: 1.4,
            delay: i * 0.12,
            ease: 'power3.out',
            onUpdate: () => (d.textContent = String(Math.round(o.v)).padStart(2, '0')),
          })
        }),
    })
    return () => st.kill()
  }, [])

  const stats = [
    { v: String(projects.length).padStart(2, '0'), k: t.about.projects },
    { v: String(usedCategories.length).padStart(2, '0'), k: t.about.niches },
    { v: 'UA/EN', k: t.about.langs },
  ]
  return (
    <section id="about" ref={root} className="about section" aria-labelledby="about-title">
      <div className="wrap about__inner">
        <div className="about__left">
          <SectionLabel index="06">
            <span id="about-title">{t.about.label}</span>
          </SectionLabel>
          <dl className="about__stats">
            {stats.map((s) => (
              <div key={s.k} data-reveal>
                <dt>{s.k}</dt>
                <dd>{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="about__right">
          <p className="about__text">
            {t.about.text.split(' ').map((w, i) => (
              <span key={i} className="about__w">
                {w}{' '}
              </span>
            ))}
          </p>
          <div className="about__skills" data-reveal>
            <h3>{t.about.skillsTitle}</h3>
            <ul>
              {t.about.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
