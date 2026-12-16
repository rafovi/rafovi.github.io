import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useLang } from '../i18n/LangContext'
import { categoryLabel, projects, projectTypes } from '../data/projects'
import { asset, gsap, lockScroll, prefersReduced } from '../lib/motion'
import { Arrow } from './ui'

type Props = { slug: string; from: DOMRect | null; onClose: () => void; onSwitch: (slug: string) => void }

/**
 * Швидкий перегляд проєкту. Вікно «розгортається» з картки, з якої його відкрили,
 * і згортається назад. Без iframe: довгий скриншот сторінки, телефонна версія й розділи.
 */
export default function QuickPreview({ slug, from, onClose, onSwitch }: Props) {
  const { t, lang } = useLang()
  const idx = projects.findIndex((p) => p.slug === slug)
  const p = projects[idx]
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const closing = useRef(false)
  const [view, setView] = useState(0)
  const returnFocus = useRef<HTMLElement | null>(document.activeElement as HTMLElement)
  const views = [p.images.long, ...p.images.extra]

  useEffect(() => setView(0), [slug])

  // відкриття: FLIP від прямокутника картки
  useLayoutEffect(() => {
    lockScroll(true)
    const el = panel.current!
    const bg = root.current!.querySelector('.qp__bg')
    const inner = el.querySelectorAll('.qp__in')
    if (prefersReduced()) {
      gsap.set([bg, el, inner], { opacity: 1 })
    } else {
      const to = el.getBoundingClientRect()
      const tl = gsap.timeline()
      tl.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
      if (from && from.width > 0) {
        tl.fromTo(
          el,
          {
            x: from.left - to.left,
            y: from.top - to.top,
            scaleX: from.width / to.width,
            scaleY: from.height / to.height,
            opacity: 1,
          },
          { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.75, ease: 'expo.inOut' },
          0,
        )
      } else {
        tl.fromTo(el, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'expo.out' }, 0)
      }
      tl.fromTo(inner, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out' }, 0.5)
    }
    root.current!.querySelector<HTMLElement>('.qp__close')?.focus({ preventScroll: true })
    return () => lockScroll(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = () => {
    if (closing.current) return
    closing.current = true
    const el = panel.current!
    const bg = root.current!.querySelector('.qp__bg')
    const done = () => {
      onClose()
      returnFocus.current?.focus?.({ preventScroll: true })
    }
    if (prefersReduced()) return done()
    const to = el.getBoundingClientRect()
    const tl = gsap.timeline({ onComplete: done })
    tl.to(el.querySelectorAll('.qp__in'), { opacity: 0, duration: 0.2 }, 0)
    const visible = from && from.width > 0 && from.bottom > 0 && from.top < innerHeight
    if (visible) {
      tl.to(el, { x: from!.left - to.left, y: from!.top - to.top, scaleX: from!.width / to.width, scaleY: from!.height / to.height, duration: 0.6, ease: 'expo.inOut' }, 0.1)
      tl.to(el, { opacity: 0, duration: 0.2 }, 0.55)
    } else {
      tl.to(el, { opacity: 0, y: 30, scale: 0.97, duration: 0.4, ease: 'power3.in' }, 0.05)
    }
    tl.to(bg, { opacity: 0, duration: 0.45 }, 0.25)
  }

  const go = (d: number) => onSwitch(projects[(idx + d + projects.length) % projects.length].slug)

  // клавіатура: Esc, стрілки, утримання фокусу у вікні
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'Tab') {
        const f = [...panel.current!.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex="0"]')]
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // зміна проєкту всередині вікна — мʼякий перехід
  const firstSlug = useRef(slug)
  useLayoutEffect(() => {
    if (slug === firstSlug.current) return
    firstSlug.current = slug
    panel.current!.querySelector('.qp__frame-view')?.scrollTo(0, 0)
    panel.current!.scrollTo?.(0, 0)
    if (prefersReduced()) return
    gsap.fromTo(panel.current!.querySelectorAll('.qp__in'), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out' })
  }, [slug])

  const label = `${t.preview.open}: ${p.name} ${t.card.newTab}`
  return (
    <div ref={root} className="qp" role="dialog" aria-modal="true" aria-labelledby="qp-title">
      <div className="qp__bg" onClick={close} />
      <div ref={panel} className="qp__panel" data-lenis-prevent style={{ '--acc': p.accent } as React.CSSProperties}>
        <header className="qp__head qp__in">
          <div className="qp__title-wrap">
            <p className="qp__num">
              {String(idx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </p>
            <h2 id="qp-title" className="qp__title">
              {p.name}
            </h2>
          </div>
          <div className="qp__nav">
            <a className="btn btn--primary btn--sm qp__head-cta" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={label}>
              <span className="btn-label">{t.preview.open}</span>
              <Arrow />
            </a>
            <button type="button" className="icon-btn icon-btn--round" onClick={() => go(-1)} aria-label={t.preview.prev}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn icon-btn--round" onClick={() => go(1)} aria-label={t.preview.next}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn icon-btn--round qp__close" onClick={close} aria-label={t.preview.close}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="qp__body">
          <div className="qp__main qp__in">
            {views.length > 1 && (
              <div className="qp__tabs" role="tablist" aria-label={t.preview.desktop}>
                {views.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={view === i}
                    className={'qp__tab' + (view === i ? ' is-active' : '')}
                    onClick={() => setView(i)}
                  >
                    {i === 0 ? t.preview.page : `${t.preview.section} ${i}`}
                  </button>
                ))}
              </div>
            )}
            <div className="qp__frame">
              <span className="browser__bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span className="browser__url">rafovi.github.io/{p.slug}</span>
              </span>
              <div className={'qp__frame-view' + (view === 0 ? ' is-long' : '')} tabIndex={0} aria-label={t.preview.scrollHint}>
                <img key={views[view]} src={asset(views[view])} alt={`${p.name} — ${t.preview.desktop}`} decoding="async" />
              </div>
            </div>
            {view === 0 && <p className="qp__hint">{t.preview.scrollHint}</p>}
          </div>

          <aside className="qp__side">
            <div className="qp__phone qp__in">
              <img src={asset(p.images.mobile)} alt={`${p.name} — ${t.preview.mobile}`} decoding="async" width={585} height={1266} />
            </div>
            <div className="qp__info qp__in">
              <p className="qp__desc">{p.description[lang]}</p>
              <dl className="qp__dl">
                <div>
                  <dt>{t.preview.niche}</dt>
                  <dd>{categoryLabel(p.category, lang)}</dd>
                </div>
                <div>
                  <dt>{t.preview.format}</dt>
                  <dd>
                    {p.format[lang]} · {projectTypes[p.type][lang]}
                  </dd>
                </div>
                <div>
                  <dt>{t.preview.stack}</dt>
                  <dd>{p.stack.join(' · ')}</dd>
                </div>
                <div>
                  <dt>{t.preview.inside}</dt>
                  <dd>{p.features[lang].join(' · ')}</dd>
                </div>
              </dl>
              <a className="btn btn--primary btn--lg qp__cta" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={label}>
                <span className="btn-label">{t.preview.open}</span>
                <Arrow />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
