import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Eye } from 'lucide-react'
import { useLang } from '../i18n/LangContext'
import { categoryLabel, projects, usedCategories, type CategoryId, type Project } from '../data/projects'
import { asset, gsap, isTouch, prefersReduced, ScrollTrigger } from '../lib/motion'
import { usePreview } from '../lib/preview'
import { useLongScroll } from '../lib/useLongScroll'
import { Arrow, SectionLabel, useReveal } from './ui'

type Slot = { span: number; kind: 'd' | 'm'; f: number }
type Mode = 'lg' | 'md' | 'sm'

/**
 * Редакційна сітка: ряди з різними пропорціями. Висота зображень у ряду однакова
 * (f — частка ширини сітки), тому назви й кнопки стоять рівно.
 * d — знімок компʼютерної версії у вікні браузера, m — телефон на кольоровому тлі.
 */
const TEMPLATES: Record<Mode, Slot[][]> = {
  lg: [
    [{ span: 8, kind: 'd', f: 0.4 }, { span: 4, kind: 'm', f: 0.4 }],
    [{ span: 6, kind: 'd', f: 0.31 }, { span: 6, kind: 'd', f: 0.31 }],
    [{ span: 4, kind: 'm', f: 0.4 }, { span: 8, kind: 'd', f: 0.4 }],
    [{ span: 5, kind: 'd', f: 0.33 }, { span: 7, kind: 'd', f: 0.33 }],
  ],
  md: [
    [{ span: 7, kind: 'd', f: 0.5 }, { span: 5, kind: 'm', f: 0.5 }],
    [{ span: 6, kind: 'd', f: 0.36 }, { span: 6, kind: 'd', f: 0.36 }],
    [{ span: 5, kind: 'm', f: 0.5 }, { span: 7, kind: 'd', f: 0.5 }],
  ],
  sm: [[{ span: 12, kind: 'd', f: 0.64 }], [{ span: 12, kind: 'd', f: 0.64 }], [{ span: 12, kind: 'm', f: 1.05 }]],
}
const LAST: Record<Mode, (n: number) => Slot[]> = {
  lg: (n) => (n === 1 ? [{ span: 12, kind: 'd', f: 0.42 }] : Array.from({ length: n }, () => ({ span: 12 / n, kind: 'd', f: n === 2 ? 0.31 : 0.24 }))),
  md: (n) => (n === 1 ? [{ span: 12, kind: 'd', f: 0.56 }] : Array.from({ length: n }, () => ({ span: 6, kind: 'd', f: 0.36 }))),
  sm: () => [{ span: 12, kind: 'd', f: 0.64 }],
}

function layout(count: number, mode: Mode): Slot[] {
  const out: Slot[] = []
  let r = 0
  while (out.length < count) {
    const tpl = TEMPLATES[mode][r % TEMPLATES[mode].length]
    const left = count - out.length
    out.push(...(left < tpl.length ? LAST[mode](left) : tpl))
    r++
  }
  return out
}

function useMode(): Mode {
  const get = (): Mode => (innerWidth >= 1024 ? 'lg' : innerWidth >= 768 ? 'md' : 'sm')
  const [m, setM] = useState<Mode>(get)
  useEffect(() => {
    const on = () => setM(get())
    addEventListener('resize', on)
    return () => removeEventListener('resize', on)
  }, [])
  return m
}

export default function Catalog() {
  const { t, lang } = useLang()
  const [filter, setFilterState] = useState<'all' | CategoryId>('all')
  const mode = useMode()
  const root = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const changed = useRef(false)
  useReveal(root, [lang])

  const list = useMemo(() => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)), [filter])
  const slots = useMemo(() => layout(list.length, mode), [list.length, mode])
  const counts = useMemo(() => {
    const m = new Map<string, number>()
    projects.forEach((p) => m.set(p.category, (m.get(p.category) ?? 0) + 1))
    return m
  }, [])

  // зміна фільтра: старі картки йдуть угору, нові приходять знизу по черзі
  const setFilter = (f: 'all' | CategoryId) => {
    if (f === filter || busy.current) return
    const cards = grid.current?.querySelectorAll('.card')
    if (!cards?.length || prefersReduced()) {
      setFilterState(f)
      return
    }
    busy.current = true
    gsap.to(cards, {
      opacity: 0,
      y: -14,
      duration: 0.22,
      ease: 'power2.in',
      stagger: 0.025,
      onComplete: () => {
        changed.current = true
        setFilterState(f)
      },
    })
  }
  useLayoutEffect(() => {
    if (!changed.current) return
    changed.current = false
    const cards = grid.current!.querySelectorAll('.card')
    cards.forEach((c) => c.classList.add('is-in'))
    gsap.fromTo(
      cards,
      { opacity: 0, y: 36 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06, clearProps: 'transform,opacity', onComplete: () => (busy.current = false) },
    )
    ScrollTrigger.refresh()
  }, [filter])

  return (
    <section id="projects" ref={root} className="catalog section" aria-labelledby="catalog-title">
      <div className="wrap">
        <header className="sec-head sec-head--split">
          <div>
            <SectionLabel index="02">{t.catalog.label}</SectionLabel>
            <h2 id="catalog-title" className="sec-title" data-reveal>
              {t.catalog.title}
              <sup className="sec-count">{String(projects.length).padStart(2, '0')}</sup>
            </h2>
          </div>
          <p className="sec-lead" data-reveal>
            {t.catalog.lead}
          </p>
        </header>

        <Filters filter={filter} setFilter={setFilter} counts={counts} />
        <p className="cat-shown" aria-live="polite">
          {t.catalog.shown(list.length)}
        </p>

        <div className="cat-grid" ref={grid}>
          {list.map((p, i) => (
            <Card key={p.slug + filter} p={p} slot={slots[i]} index={projects.indexOf(p)} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Filters({
  filter,
  setFilter,
  counts,
}: {
  filter: 'all' | CategoryId
  setFilter: (f: 'all' | CategoryId) => void
  counts: Map<string, number>
}) {
  const { t, lang } = useLang()
  const bar = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ l: false, r: false })
  useEffect(() => {
    const el = bar.current!
    const upd = () => setEdges({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 })
    upd()
    el.addEventListener('scroll', upd, { passive: true })
    const ro = new ResizeObserver(upd)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', upd)
      ro.disconnect()
    }
  }, [])
  // лаймова підкладка «переїжджає» до активного фільтра
  const pill = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>('.chip-btn.is-active')
    if (!el || !pill.current) return
    const first = !pill.current.dataset.ready
    pill.current.dataset.ready = '1'
    gsap.to(pill.current, {
      x: el.offsetLeft,
      width: el.offsetWidth,
      height: el.offsetHeight,
      y: el.offsetTop,
      duration: first || prefersReduced() ? 0 : 0.55,
      ease: 'expo.out',
    })
  }, [filter, lang])
  const nudge = (d: number) => bar.current?.scrollBy({ left: d * bar.current.clientWidth * 0.6, behavior: 'smooth' })
  const items: { id: 'all' | CategoryId; label: string; n: number }[] = [
    { id: 'all', label: t.catalog.all, n: projects.length },
    ...usedCategories.map((c) => ({ id: c.id, label: c.label[lang], n: counts.get(c.id) ?? 0 })),
  ]
  return (
    <div className="filters">
      <button type="button" className={'filters__arrow is-l' + (edges.l ? ' is-on' : '')} aria-label={t.catalog.prev} onClick={() => nudge(-1)} tabIndex={edges.l ? 0 : -1}>
        <Arrow dir="e" />
      </button>
      <div className="filters__bar" ref={bar} role="toolbar" aria-label={t.catalog.filter}>
        <span className="chip-pill" ref={pill} aria-hidden="true" />
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            className={'chip-btn' + (filter === it.id ? ' is-active' : '')}
            aria-pressed={filter === it.id}
            onClick={(e) => {
              setFilter(it.id)
              e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
            }}
          >
            <span className="chip-btn__txt">{it.label}</span>
            <span className="chip-btn__n">{it.n}</span>
          </button>
        ))}
      </div>
      <button type="button" className={'filters__arrow is-r' + (edges.r ? ' is-on' : '')} aria-label={t.catalog.next} onClick={() => nudge(1)} tabIndex={edges.r ? 0 : -1}>
        <Arrow dir="e" />
      </button>
    </div>
  )
}

function Card({ p, slot, index }: { p: Project; slot: Slot; index: number }) {
  const { t, lang } = useLang()
  const open = usePreview()
  const view = useLongScroll<HTMLDivElement>(false)
  const media = useRef<HTMLAnchorElement>(null)

  // легкий 3D-нахил за курсором (лише миша)
  useEffect(() => {
    const el = media.current
    if (!el || isTouch() || prefersReduced()) return
    const inner = el.querySelector('.card__tilt')
    const rx = gsap.quickTo(inner, 'rotationX', { duration: 0.6, ease: 'power3.out' })
    const ry = gsap.quickTo(inner, 'rotationY', { duration: 0.6, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      rx(((e.clientY - r.top) / r.height - 0.5) * -5)
      ry(((e.clientX - r.left) / r.width - 0.5) * 7)
    }
    const leave = () => {
      rx(0)
      ry(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  const label = `${t.card.view}: ${p.name} ${t.card.newTab}`
  const num = String(index + 1).padStart(2, '0')
  return (
    <article
      className={`card card--${slot.kind}${slot.span < 6 ? ' card--narrow' : ''}`}
      style={{ '--span': slot.span, '--f': slot.f, '--acc': p.accent } as React.CSSProperties}
      data-reveal
    >
      <a ref={media} className="card__media" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={label}>
        <div className="card__tilt">
          {slot.kind === 'd' ? (
            <>
              <span className="card__bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>rafovi.github.io/{p.slug}</span>
              </span>
              <div className="card__view" ref={view}>
                <img className="long" src={asset(p.images.long)} alt={`${p.name} — ${p.short[lang]}`} loading="lazy" decoding="async" width={1200} />
              </div>
            </>
          ) : (
            <div className="card__stage">
              <span className="card__ghost" aria-hidden="true">
                {p.name}
              </span>
              <div className="card__phone">
                <img src={asset(p.images.mobile)} alt={`${p.name} — ${p.short[lang]}`} loading="lazy" decoding="async" width={585} height={1266} />
              </div>
            </div>
          )}
        </div>
        <span className="card__go" aria-hidden="true">
          {t.card.view}
          <Arrow />
        </span>
      </a>
      <div className="card__body">
        <p className="card__top">
          <span className="card__num">{num}</span>
          <span className="card__cat">{categoryLabel(p.category, lang)}</span>
        </p>
        <h3 className="card__name">{p.name}</h3>
        <p className="card__short">{p.short[lang]}</p>
        <div className="card__actions">
          <a className="link-arrow" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={label}>
            <span>{t.card.view}</span>
            <Arrow />
          </a>
          <button
            type="button"
            className="icon-btn"
            onClick={(e) => open(p.slug, e.currentTarget.closest('.card')?.querySelector('.card__media'))}
            aria-label={`${t.card.quick}: ${p.name}`}
            title={t.card.quick}
          >
            <Eye size={18} strokeWidth={1.6} aria-hidden="true" />
            <span className="icon-btn__txt">{t.card.quick}</span>
          </button>
        </div>
      </div>
    </article>
  )
}
