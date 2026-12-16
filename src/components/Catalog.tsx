import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Eye, LayoutGrid, List } from 'lucide-react'
import { useLang } from '../i18n/LangContext'
import { categoryLabel, projects, projectTypes, usedCategories, type CategoryId, type Project } from '../data/projects'
import { asset, Flip, gsap, isTouch, prefersReduced, ScrollTrigger } from '../lib/motion'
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
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const flipState = useRef<Flip.FlipState | null>(null)
  const mode = useMode()
  const root = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const changed = useRef(false)
  const pending = useRef<'all' | CategoryId | null>(null)
  const done = () => {
    busy.current = false
    const f = pending.current
    const v = pendingView.current
    pending.current = null
    pendingView.current = null
    if (f) setFilterRef.current(f)
    else if (v) switchRef.current(v)
  }
  const pendingView = useRef<'grid' | 'list' | null>(null)
  const switchRef = useRef<(v: 'grid' | 'list') => void>(() => {})
  const setFilterRef = useRef<(f: 'all' | CategoryId) => void>(() => {})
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
    if (busy.current) {
      // клік під час анімації не губимо: виконаємо його одразу після неї
      pending.current = f
      return
    }
    if (f === filter) return
    const cards = grid.current?.querySelectorAll('.card, .row')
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
    setFilterRef.current = setFilter
    switchRef.current = switchView
  })
  useLayoutEffect(() => {
    if (!changed.current) return
    changed.current = false
    const cards = grid.current!.querySelectorAll('.card, .row')
    cards.forEach((c) => c.classList.add('is-in'))
    gsap.fromTo(
      cards,
      { opacity: 0, y: 36 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.04, clearProps: 'transform,opacity', onComplete: done },
    )
    ScrollTrigger.refresh()
  }, [filter])

  // перемикання «Сітка / Список»: назви проєктів перелітають на нові місця (GSAP Flip),
  // решта вмісту зʼявляється хвилею
  const switchView = (v: 'grid' | 'list') => {
    if (busy.current) {
      pendingView.current = v
      return
    }
    if (v === view) return
    if (!prefersReduced()) flipState.current = Flip.getState(grid.current!.querySelectorAll('[data-flip-id]'))
    setView(v)
  }
  useLayoutEffect(() => {
    const box = grid.current!
    box.querySelectorAll('[data-reveal]').forEach((c) => c.classList.add('is-in'))
    const st = flipState.current
    flipState.current = null
    if (!st) return
    busy.current = true
    Flip.from(st, {
      targets: box.querySelectorAll('[data-flip-id]'),
      duration: 0.85,
      ease: 'expo.inOut',
      scale: true,
      absolute: true,
      stagger: 0.025,
      onComplete: () => {
        done()
        ScrollTrigger.refresh()
      },
    })
    gsap.fromTo(
      box.querySelectorAll('.flip-fade'),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.025, delay: 0.3, clearProps: 'opacity,transform' },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view])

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
        <div className="cat-bar">
          <p className="cat-shown" aria-live="polite">
            {t.catalog.shown(list.length)}
          </p>
          <ViewSwitch view={view} onChange={switchView} />
        </div>

        <div className={'cat-body is-' + view} ref={grid}>
          {view === 'grid' ? (
            <div className="cat-grid">
              {list.map((p, i) => (
                <Card key={p.slug + filter} p={p} slot={slots[i]} index={projects.indexOf(p)} />
              ))}
            </div>
          ) : (
            <ProjectList list={list} filter={filter} />
          )}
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
    // підпис «Переглянути сайт» виїжджає з того боку, звідки зайшла миша
    const enter = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const d = { l: e.clientX - r.left, r: r.right - e.clientX, t: e.clientY - r.top, b: r.bottom - e.clientY }
      el.dataset.from = (Object.keys(d) as (keyof typeof d)[]).reduce((a, b) => (d[a] < d[b] ? a : b))
    }
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointerenter', enter)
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
      <a ref={media} className="card__media flip-fade" href={p.url} target="_blank" rel="noopener noreferrer">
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
        <span className="sr-only">
          {t.card.view} {t.card.newTab}
        </span>
      </a>
      <div className="card__body">
        <p className="card__top flip-fade">
          <span className="card__num">{num}</span>
          <span className="card__cat">{categoryLabel(p.category, lang)}</span>
        </p>
        <h3 className="card__name">
          <span data-flip-id={'n-' + p.slug}>{p.name}</span>
        </h3>
        <p className="card__short flip-fade">{p.short[lang]}</p>
        <div className="card__actions flip-fade">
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

/** Перемикач «Сітка / Список»: лаймова підкладка переїжджає під активний варіант */
function ViewSwitch({ view, onChange }: { view: 'grid' | 'list'; onChange: (v: 'grid' | 'list') => void }) {
  const { t } = useLang()
  return (
    <div className={'vswitch is-' + view} role="group" aria-label={t.catalog.view}>
      <span className="vswitch__pill" aria-hidden="true" />
      <button type="button" aria-pressed={view === 'grid'} aria-label={t.catalog.grid} onClick={() => onChange('grid')}>
        <LayoutGrid size={16} strokeWidth={1.8} aria-hidden="true" />
        <span>{t.catalog.grid}</span>
      </button>
      <button type="button" aria-pressed={view === 'list'} aria-label={t.catalog.list} onClick={() => onChange('list')}>
        <List size={16} strokeWidth={1.8} aria-hidden="true" />
        <span>{t.catalog.list}</span>
      </button>
    </div>
  )
}

/**
 * Компактний список. На компʼютері за курсором пливе велике превʼю сайту:
 * знімки стоять «плівкою» один під одним, і плівка доїжджає до потрібного кадру.
 * На сенсорних екранах — маленька мініатюра прямо в рядку.
 */
function ProjectList({ list, filter }: { list: Project[]; filter: string }) {
  const { t, lang } = useLang()
  const open = usePreview()
  const ol = useRef<HTMLOListElement>(null)
  const fp = useRef<HTMLDivElement>(null)
  const [hoverable] = useState(() => matchMedia('(hover: hover) and (pointer: fine)').matches)

  useEffect(() => {
    const box = ol.current!
    const el = fp.current
    if (!el || !hoverable) return
    const film = el.querySelector<HTMLElement>('.fp__film')!
    const reduce = prefersReduced()
    const xTo = gsap.quickTo(el, 'x', { duration: reduce ? 0 : 0.7, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: reduce ? 0 : 0.7, ease: 'power3.out' })
    const rTo = gsap.quickTo(el, 'rotation', { duration: 0.9, ease: 'power3.out' })
    let lastX = 0
    let shown = false
    let cur = -1
    const show = (on: boolean) => {
      if (on === shown) return
      shown = on
      gsap.to(el, { autoAlpha: on ? 1 : 0, scale: on ? 1 : 0.7, duration: reduce ? 0 : 0.45, ease: on ? 'expo.out' : 'power2.in' })
    }
    const move = (e: PointerEvent) => {
      const row = (e.target as HTMLElement).closest<HTMLElement>('.row')
      if (!row) return show(false)
      const i = Number(row.dataset.i)
      if (i !== cur) {
        cur = i
        gsap.to(film, { yPercent: (-100 * i) / film.children.length, duration: reduce ? 0 : 0.75, ease: 'expo.out' })
        el.style.setProperty('--acc', row.style.getPropertyValue('--acc'))
      }
      // превʼю праворуч від курсора, а біля правого краю — ліворуч
      const x = e.clientX + (e.clientX > innerWidth * 0.55 ? -el.offsetWidth - 32 : 32)
      const y = e.clientY - el.offsetHeight / 2
      if (!shown) gsap.set(el, { x, y })
      xTo(x)
      yTo(y)
      // нахил від швидкості руху миші
      rTo(reduce ? 0 : gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.6))
      lastX = e.clientX
      show(true)
    }
    const leave = () => {
      show(false)
      rTo(0)
    }
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerleave', leave)
    addEventListener('scroll', leave, { passive: true })
    return () => {
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerleave', leave)
      removeEventListener('scroll', leave)
      gsap.killTweensOf([el, film])
    }
  }, [hoverable, list])

  return (
    <>
      <ol className="cat-list" ref={ol}>
        {list.map((p, i) => {
          return (
            <li key={p.slug + filter} className="row" data-i={i} style={{ '--acc': p.accent } as React.CSSProperties}>
              <a className="row__link" href={p.url} target="_blank" rel="noopener noreferrer">
                <span className="row__num flip-fade">{String(projects.indexOf(p) + 1).padStart(2, '0')}</span>
                {!hoverable && (
                  <span className="row__thumb flip-fade" aria-hidden="true">
                    <img src={asset(p.images.desktopSmall)} alt="" loading="lazy" decoding="async" width={720} height={450} />
                  </span>
                )}
                <span className="row__main">
                  <span className="row__name">
                    <span data-flip-id={'n-' + p.slug}>{p.name}</span>
                  </span>
                  <span className="row__cat flip-fade">{categoryLabel(p.category, lang)}</span>
                </span>
                <span className="row__type flip-fade">{projectTypes[p.type][lang]}</span>
                <span className="row__go flip-fade" aria-hidden="true">
                  <span className="row__go-txt">{t.card.view}</span>
                  <Arrow />
                </span>
                <span className="sr-only">
                  {t.card.view} {t.card.newTab}
                </span>
              </a>
              <button
                type="button"
                className="icon-btn icon-btn--round row__quick flip-fade"
                onClick={(e) => open(p.slug, e.currentTarget.closest('.row'))}
                aria-label={`${t.card.quick}: ${p.name}`}
                title={t.card.quick}
              >
                <Eye size={18} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ol>
      {hoverable && (
        <div className="fp" ref={fp} aria-hidden="true">
          <div className="fp__in">
            <span className="card__bar">
              <i />
              <i />
              <i />
            </span>
            <div className="fp__view">
              <div className="fp__film">
                {list.map((p) => (
                  <img key={p.slug} src={asset(p.images.desktopSmall)} alt="" decoding="async" width={720} height={450} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
