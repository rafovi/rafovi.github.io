import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Monitor, Smartphone, X } from 'lucide-react'
import { useLang } from '../i18n/LangContext'
import { categoryLabel, projects, projectTypes } from '../data/projects'
import { asset, gsap, lockScroll, prefersReduced } from '../lib/motion'
import { Arrow } from './ui'
import mobileLong from '../data/mobileLong.json'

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
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const parts = (mobileLong as Record<string, number>)[p.slug] ?? 0
  const phoneShots = parts ? Array.from({ length: parts }, (_, i) => `projects/${p.slug}/mobile-long-${i + 1}.webp`) : [p.images.mobile]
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
    panel.current!.querySelector('.qp__phone-view')?.scrollTo(0, 0)
    panel.current!.scrollTo?.(0, 0)
    if (prefersReduced()) return
    gsap.fromTo(panel.current!.querySelectorAll('.qp__in'), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out' })
  }, [slug])

  // зміна «Компʼютер / Телефон»: новий пристрій виринає з глибини
  const firstDevice = useRef(true)
  useLayoutEffect(() => {
    if (firstDevice.current) {
      firstDevice.current = false
      return
    }
    if (prefersReduced()) return
    const st = panel.current!.querySelector('.qp__stage')
    gsap.fromTo(st, { opacity: 0, scale: 0.94, y: 18 }, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'expo.out', clearProps: 'transform,opacity' })
    gsap.fromTo(panel.current!.querySelector('.qp__side-shot'), { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out', delay: 0.08, clearProps: 'transform,opacity' })
  }, [device])

  // свайп ліворуч/праворуч на сенсорному екрані — наступний / попередній проєкт
  useEffect(() => {
    const el = panel.current!
    let x0 = 0
    let y0 = 0
    let t0 = 0
    const start = (e: TouchEvent) => {
      x0 = e.touches[0].clientX
      y0 = e.touches[0].clientY
      t0 = Date.now()
    }
    const end = (e: TouchEvent) => {
      const t = e.changedTouches[0]
      const dx = t.clientX - x0
      const dy = t.clientY - y0
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - t0 < 700) goRef.current(dx < 0 ? 1 : -1)
    }
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchend', end, { passive: true })
    return () => {
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchend', end)
    }
  }, [])
  const goRef = useRef(go)
  useLayoutEffect(() => {
    goRef.current = go
  })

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
            <div className="qp__tools">
              <div className={'vswitch qp__device is-' + (device === 'desktop' ? 'grid' : 'list')} role="group" aria-label={t.preview.device}>
                <span className="vswitch__pill" aria-hidden="true" />
                <button type="button" aria-pressed={device === 'desktop'} aria-label={t.preview.desktop} onClick={() => setDevice('desktop')}>
                  <Monitor size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{t.preview.desktop}</span>
                </button>
                <button type="button" aria-pressed={device === 'mobile'} aria-label={t.preview.mobile} onClick={() => setDevice('mobile')}>
                  <Smartphone size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{t.preview.mobile}</span>
                </button>
              </div>
            {device === 'desktop' && views.length > 1 && (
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
            </div>
            <div className="qp__stage">
            {device === 'desktop' ? (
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
            ) : (
              <div className="qp__device-phone">
                <div className="qp__phone-view" tabIndex={0} aria-label={t.preview.phoneHint}>
                  {phoneShots.map((src, i) => (
                    <img key={src} src={asset(src)} alt={i === 0 ? `${p.name} — ${t.preview.mobile}` : ''} decoding="async" />
                  ))}
                </div>
              </div>
            )}
            </div>
            {(device === 'mobile' || view === 0) && <p className="qp__hint">{device === 'mobile' ? t.preview.phoneHint : t.preview.scrollHint}</p>}
          </div>

          <aside className="qp__side">
            {device === 'desktop' ? (
              <div className="qp__phone qp__in qp__side-shot">
                <img src={asset(p.images.mobile)} alt={`${p.name} — ${t.preview.mobile}`} decoding="async" width={585} height={1266} />
              </div>
            ) : (
              <div className="qp__mini qp__in qp__side-shot">
                <img src={asset(p.images.desktopSmall)} alt={`${p.name} — ${t.preview.desktop}`} decoding="async" width={720} height={450} />
              </div>
            )}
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
