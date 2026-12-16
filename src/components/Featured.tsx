import { useEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { categoryLabel, featuredProjects, projectTypes, type Project } from '../data/projects'
import { asset, gsap, isTouch, prefersReduced, ScrollTrigger } from '../lib/motion'
import { usePreview } from '../lib/preview'
import { useLongScroll } from '../lib/useLongScroll'
import { Arrow, Button, LinkButton, SectionLabel, useReveal } from './ui'
import { WeightText, weightWave } from './WeightText'

export default function Featured() {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  useReveal(root, [lang])

  return (
    <section id="work" ref={root} className="featured section" aria-labelledby="featured-title">
      <div className="wrap">
        <header className="sec-head">
          <SectionLabel index="01">{t.featured.label}</SectionLabel>
          <h2 id="featured-title" className="sec-title" data-reveal>
            {t.featured.title}
          </h2>
          <p className="sec-lead" data-reveal>
            {t.featured.note}
          </p>
        </header>
        <ol className="feat-list">
          {featuredProjects.map((p, i) => (
            <FeaturedItem key={p.slug} p={p} i={i} total={featuredProjects.length} />
          ))}
        </ol>
      </div>
    </section>
  )
}

function FeaturedItem({ p, i, total }: { p: Project; i: number; total: number }) {
  const { t, lang } = useLang()
  const open = usePreview()
  const li = useRef<HTMLLIElement>(null)
  const view = useLongScroll<HTMLDivElement>(true)

  // кадр «встає» з площини, коли проєкт заходить на екран
  useEffect(() => {
    const el = li.current!
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      const tiltEl = el.querySelector('.feat__tilt')
      if (isTouch()) {
        gsap.from(tiltEl, {
          rotateX: 18,
          y: 50,
          opacity: 0,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      } else {
        gsap.fromTo(
          tiltEl,
          { rotateX: 28, y: 90, scale: 0.9 },
          { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: 0.6 } },
        )
      }
    }, el)
    return () => ctx.revert()
  }, [])

  // назва — хвиля насиченості при появі (і при зміні мови не треба: назва та сама)
  useEffect(() => {
    const el = li.current!
    const name = el.querySelector<HTMLElement>('.feat__name')!
    let tl: gsap.core.Timeline | undefined
    const st = ScrollTrigger.create({
      trigger: name,
      start: 'top 90%',
      once: true,
      onEnter: () => (tl = weightWave(name, { stagger: 0.05 })),
    })
    return () => {
      st.kill()
      tl?.kill()
    }
  }, [])

  const label = `${t.card.view}: ${p.name} ${t.card.newTab}`
  return (
    <li ref={li} className={'feat' + (i % 2 ? ' feat--rev' : '')} style={{ '--acc': p.accent } as React.CSSProperties}>
      <div className="feat__media">
        <div className="feat__tilt">
          <a className="browser" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={label}>
            <span className="browser__bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="browser__url">rafovi.github.io/{p.slug}</span>
              <span className="browser__open">
                {t.hero.open}
                <Arrow />
              </span>
            </span>
            <div className="browser__view" ref={view}>
              <img
                className="long"
                src={asset(p.images.long)}
                alt={`${p.name} — ${p.short[lang]}`}
                loading="lazy"
                decoding="async"
                width={1200}
              />
            </div>
          </a>
          <img className="feat__phone" src={asset(p.images.mobile)} alt="" loading="lazy" decoding="async" width={585} height={1266} />
        </div>
      </div>
      <div className="feat__info">
        <p className="feat__idx" data-reveal>
          <span>{String(i + 1).padStart(2, '0')}</span> / {String(total).padStart(2, '0')}
        </p>
        <WeightText as="h3" className="feat__name wave-pending" lines={[[p.name]]} />
        <p className="feat__meta" data-reveal>
          <span>{categoryLabel(p.category, lang)}</span>
          <span className="feat__type">{projectTypes[p.type][lang]}</span>
        </p>
        <p className="feat__desc" data-reveal>
          {p.description[lang]}
        </p>
        <ul className="chips" data-reveal>
          {p.features[lang].map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="feat__actions" data-reveal>
          <LinkButton href={p.url} target="_blank" rel="noopener noreferrer" aria-label={label} magnetic>
            {t.card.view}
          </LinkButton>
          <Button variant="line" onClick={(e) => open(p.slug, e.currentTarget.closest('.feat')?.querySelector('.browser'))}>
            {t.card.quick}
          </Button>
        </div>
      </div>
    </li>
  )
}
