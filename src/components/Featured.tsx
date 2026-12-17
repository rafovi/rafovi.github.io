import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLang } from '../i18n/LangContext'
import { categoryLabel, featuredProjects, projectTypes, type Project } from '../data/projects'
import { asset, gsap, HERO_PICK, isTouch, prefersReduced, ScrollTrigger } from '../lib/motion'
import { createGLFade, type GLFade } from '../lib/glFade'
import { usePreview } from '../lib/preview'
import { Arrow, Button, LinkButton, SectionLabel, useReveal } from './ui'

/**
 * «У фокусі» — інтерактивний шоукейс. Великий центральний сайт, сусідні видно в перспективі.
 * Перехід: на компʼютері — WebGL-хвиля (glFade), на телефоні — шари, що розсуваються (лише transform).
 * Керування: стрілки, точки прогресу, перетягування мишею, свайп, клавіші ← →. Автогортання,
 * поки блок на екрані й користувач з ним не взаємодіє.
 */

const LIST = featuredProjects
const N = LIST.length
const AUTO = 7 // секунд на проєкт
const DUR = 1.15

const wrapI = (i: number) => (i + N) % N
const pad = (i: number) => String(i).padStart(2, '0')

function usePhone() {
  const q = '(max-width: 599px)'
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const mq = matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

export default function Featured() {
  const { t, lang } = useLang()
  const open = usePreview()
  const phone = usePhone()
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const imgA = useRef<HTMLImageElement>(null)
  const maskB = useRef<HTMLDivElement>(null)
  const imgB = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const info = useRef<HTMLDivElement>(null)
  const prog = useRef<HTMLOListElement>(null)
  const [idx, setIdx] = useState(0)
  useReveal(root, [lang])

  // спільний стан, який не повинен викликати перемальовування
  const s = useRef({
    cur: 0,
    busy: false,
    dir: 1,
    phone,
    gl: null as GLFade | null,
    imgs: new Map<string, Promise<HTMLImageElement>>(),
    auto: null as gsap.core.Tween | null,
    hold: { hover: false, focus: false, off: true, drag: false, hidden: false },
    textIntro: false,
  }).current

  const src = (p: Project) => asset(s.phone ? p.images.mobile : p.images.desktop)

  /** Завантажити й розпакувати зображення заздалегідь */
  const ensure = useCallback(
    (i: number) => {
      const url = src(LIST[i])
      let pr = s.imgs.get(url)
      if (!pr) {
        pr = new Promise<HTMLImageElement>((res) => {
          const im = new Image()
          im.decoding = 'async'
          im.src = url
          im.decode().then(
            () => res(im),
            () => res(im),
          )
        })
        s.imgs.set(url, pr)
      }
      return Promise.race([pr, new Promise<null>((r) => setTimeout(() => r(null), 2500))])
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // поточне зображення ставимо вручну: React не повинен міняти його посеред переходу
  useLayoutEffect(() => {
    s.phone = phone
    if (imgA.current) imgA.current.src = src(LIST[s.cur])
    if (s.gl && !phone) {
      // повернулись до ширшого екрана — полотну потрібна актуальна картинка
      ensure(s.cur).then((im) => {
        if (!im || !s.gl) return
        s.gl.resize()
        s.gl.set(im, im)
        s.gl.render(0, 1)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone])

  /* ---------- рушій переходу ---------- */
  const glOn = () => !!s.gl && !s.phone

  const prepare = async (to: number, dir: number) => {
    const [a, b] = await Promise.all([ensure(s.cur), ensure(to)])
    if (glOn() && a && b) {
      s.gl!.set(a, b)
      s.gl!.render(0, dir)
      root.current!.classList.add('sc--gl-ready')
      return 'gl'
    }
    const ib = imgB.current!
    ib.src = src(LIST[to])
    await ib.decode().catch(() => {})
    setP(0, dir, 'dom')
    maskB.current!.style.visibility = 'visible'
    return 'dom'
  }

  const setP = (p: number, dir: number, mode: string) => {
    if (mode === 'gl') return s.gl!.render(p, dir)
    const k = 1 - p
    gsap.set(maskB.current, { xPercent: dir * 100 * k })
    gsap.set(imgB.current, { xPercent: -dir * 70 * k, scale: 1 + 0.08 * k })
    gsap.set(imgA.current, { xPercent: -dir * 28 * p, scale: 1 + 0.04 * p })
  }

  const commit = async (to: number, mode: string) => {
    s.cur = to
    const ia = imgA.current!
    if (mode === 'gl') {
      ia.src = src(LIST[to])
      return
    }
    // нове зображення вже на екрані в шарі B — підміняємо A і лише тоді ховаємо B
    ia.src = src(LIST[to])
    await ia.decode().catch(() => {})
    gsap.set(ia, { xPercent: 0, scale: 1 })
    maskB.current!.style.visibility = 'hidden'
  }

  const cancel = (mode: string) => {
    if (mode === 'gl') return s.gl!.render(0, s.dir)
    gsap.set(imgA.current, { xPercent: 0, scale: 1 })
    maskB.current!.style.visibility = 'hidden'
  }

  /* ---------- текст ---------- */
  const textOut = (dir: number) => {
    const el = info.current!
    const tl = gsap.timeline()
    tl.to(el.querySelectorAll('.sc-ch > span'), { yPercent: -110, duration: 0.32, ease: 'power2.in', stagger: { each: 0.018, from: dir > 0 ? 'start' : 'end' } }, 0)
    tl.to(el.querySelectorAll('[data-sc-fade]'), { opacity: 0, y: -10, duration: 0.25, ease: 'power2.in' }, 0)
    return tl
  }
  const textIn = (dir: number) => {
    const el = info.current!
    gsap.fromTo(
      el.querySelectorAll('.sc-ch > span'),
      { yPercent: 110 },
      { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: { each: 0.035, from: dir > 0 ? 'start' : 'end' } },
    )
    gsap.fromTo(el.querySelectorAll('[data-sc-fade]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06, delay: 0.1 })
  }
  useLayoutEffect(() => {
    if (!s.textIntro) return
    s.textIntro = false
    if (!prefersReduced()) textIn(s.dir)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  /* ---------- автогортання й прогрес ---------- */
  const paintProgress = (i: number) => {
    prog.current?.querySelectorAll<HTMLElement>('.sc-fill').forEach((f, j) => gsap.set(f, { scaleX: j < i ? 1 : 0 }))
  }
  const syncAuto = () => {
    const h = s.hold
    const stop = h.hover || h.focus || h.off || h.drag || h.hidden || s.busy
    if (stop) s.auto?.pause()
    else s.auto?.resume()
  }
  const startAuto = () => {
    s.auto?.kill()
    paintProgress(s.cur)
    const fill = prog.current?.querySelectorAll<HTMLElement>('.sc-fill')[s.cur]
    if (!fill || prefersReduced()) {
      if (fill) gsap.set(fill, { scaleX: 1 })
      return
    }
    s.auto = gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: AUTO, ease: 'none', paused: true, onComplete: () => go(1) })
    syncAuto()
  }

  /* ---------- перемикання ---------- */
  const animateTo = async (to: number, dir: number, fromP = 0, mode?: string) => {
    s.busy = true
    s.dir = dir
    syncAuto()
    const m = mode ?? (await prepare(to, dir))
    const reduce = prefersReduced()
    const d = reduce ? 0.01 : DUR * (1 - fromP * 0.6)
    // кадр «відступає» в глибину й повертається з поворотом у бік гортання
    if (!reduce && fromP === 0) {
      gsap.timeline()
        .to(frame.current, { rotationY: -dir * 7, scale: 0.955, duration: d * 0.45, ease: 'power2.inOut' })
        .to(frame.current, { rotationY: 0, scale: 1, x: 0, duration: d * 0.55, ease: 'power3.out' })
    } else {
      gsap.to(frame.current, { rotationY: 0, x: 0, scale: 1, duration: d * 0.8, ease: 'power3.out' })
    }
    const proxy = { p: fromP }
    // текст: старий іде, новий приходить по ходу переходу
    const out = reduce ? null : textOut(dir)
    const swap = () => {
      s.textIntro = true
      setIdx(to)
    }
    if (out) out.eventCallback('onComplete', swap)
    else swap()
    await new Promise<void>((res) =>
      gsap.to(proxy, { p: 1, duration: d, ease: fromP ? 'power3.out' : 'power2.inOut', onUpdate: () => setP(proxy.p, dir, m), onComplete: () => res() }),
    )
    await commit(to, m)
    s.busy = false
    startAuto()
  }

  const go = (dir: number) => {
    if (s.busy) return
    animateTo(wrapI(s.cur + dir), dir)
  }
  const jump = (i: number) => {
    if (s.busy || i === s.cur) return
    animateTo(i, i > s.cur ? 1 : -1)
  }

  /* ---------- WebGL, передзавантаження, видимість ---------- */
  useEffect(() => {
    const el = root.current!
    const canUseGL = matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReduced()
    if (canUseGL && canvas.current) {
      s.gl = createGLFade(canvas.current, () => {
        s.gl = null
        el.classList.remove('sc--gl')
      })
      if (s.gl) el.classList.add('sc--gl')
    }
    const ro = new ResizeObserver(() => s.gl?.resize())
    if (canvas.current) ro.observe(canvas.current)

    // підвантажуємо всі зображення шоукейсу, коли блок наближається
    let warmed = false
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || warmed) return
        warmed = true
        LIST.forEach((_, i) => ensure(i))
        // перший кадр у WebGL, щоб полотно показувало поточний сайт
        ensure(s.cur).then((im) => {
          if (im && s.gl && !s.phone) {
            s.gl.set(im, im)
            s.gl.render(0, 1)
            el.classList.add('sc--gl-ready')
          }
        })
      },
      { rootMargin: '1200px 0px' },
    )
    near.observe(el)

    const vis = new IntersectionObserver(([e]) => {
      s.hold.off = !e.isIntersecting
      syncAuto()
    }, { threshold: 0.35 })
    vis.observe(el.querySelector('.sc-stage')!)
    const onVis = () => {
      s.hold.hidden = document.hidden
      syncAuto()
    }
    document.addEventListener('visibilitychange', onVis)

    startAuto()

    /**
     * Орбіта на першому екрані «передає» проєкт, що був у центрі на початку прокрутки.
     * Якщо він є в шоукейсі — показуємо саме його: поки блок ще нижче екрана, підміняємо миттєво,
     * якщо вже видно — звичайним переходом. Проєкти поза шоукейсом його не змінюють.
     */
    const onPick = (e: Event) => {
      const i = LIST.findIndex((q) => q.slug === (e as CustomEvent<string>).detail)
      if (i < 0 || i === s.cur || s.busy) return
      const stage = el.querySelector('.sc-stage')!
      if (stage.getBoundingClientRect().top < innerHeight * 0.85) return jump(i)
      s.cur = i
      s.textIntro = false
      if (imgA.current) imgA.current.src = src(LIST[i])
      ensure(i).then((im) => {
        if (im && s.gl && !s.phone && s.cur === i) {
          s.gl.set(im, im)
          s.gl.render(0, 1)
        }
      })
      setIdx(i)
      startAuto()
    }
    addEventListener(HERO_PICK, onPick)
    return () => {
      removeEventListener(HERO_PICK, onPick)
      ro.disconnect()
      near.disconnect()
      vis.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      s.auto?.kill()
      s.gl?.destroy()
      s.gl = null
      el.classList.remove('sc--gl', 'sc--gl-ready')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // поява сцени: кадр «лягає» з нахилу (компʼютер — за прокруткою, телефон — один раз)
  useEffect(() => {
    const el = root.current!
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      if (isTouch()) {
        gsap.from('.sc-stage', { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.sc-stage', start: 'top 90%', once: true } })
      } else {
        gsap.fromTo(
          '.sc-stage',
          { rotationX: 24, scale: 0.86, y: 60 },
          { rotationX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.sc-stage', start: 'top bottom', end: 'top 30%', scrub: 0.6 } },
        )
      }
      ScrollTrigger.create({
        trigger: info.current,
        start: 'top 92%',
        once: true,
        onEnter: () => textIn(1),
      })
      gsap.set(info.current!.querySelectorAll('.sc-ch > span'), { yPercent: 110 })
    }, el)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---------- мишка: нахил центрального кадру ---------- */
  useEffect(() => {
    const st = stage.current!
    if (isTouch() || prefersReduced()) return
    const tilt = st.querySelector('.sc-tilt')
    const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.8, ease: 'power3.out' })
    const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.8, ease: 'power3.out' })
    const link = st.querySelector<HTMLElement>('.sc-link')!
    const move = (e: PointerEvent) => {
      const r = link.getBoundingClientRect()
      rx(((e.clientY - r.top) / r.height - 0.5) * -4)
      ry(((e.clientX - r.left) / r.width - 0.5) * 6)
    }
    const leave = () => {
      rx(0)
      ry(0)
    }
    link.addEventListener('pointermove', move)
    link.addEventListener('pointerleave', leave)
    return () => {
      link.removeEventListener('pointermove', move)
      link.removeEventListener('pointerleave', leave)
    }
  }, [])

  /* ---------- перетягування / свайп ---------- */
  useEffect(() => {
    const st = stage.current!
    let x0 = 0
    let y0 = 0
    let t0 = 0
    let id = -1
    let state: 'idle' | 'wait' | 'drag' | 'scroll' = 'idle'
    let dir = 0
    let mode: string | null = null
    let prepping: Promise<string> | null = null
    let p = 0
    let moved = false

    const down = (e: PointerEvent) => {
      if (s.busy || (e.pointerType === 'mouse' && e.button !== 0)) return
      if ((e.target as HTMLElement).closest('.sc-peek')) return
      x0 = e.clientX
      y0 = e.clientY
      t0 = performance.now()
      id = e.pointerId
      state = 'wait'
      moved = false
      dir = 0
      mode = null
      prepping = null
      p = 0
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id || state === 'idle' || state === 'scroll') return
      const dx = e.clientX - x0
      const dy = e.clientY - y0
      if (state === 'wait') {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
          state = 'scroll'
          return
        }
        if (Math.abs(dx) < 8) return
        state = 'drag'
        moved = true
        s.hold.drag = true
        syncAuto()
        st.setPointerCapture(id)
        st.classList.add('is-drag')
      }
      const W = st.clientWidth
      const nd = dx < 0 ? 1 : -1
      if (nd !== dir) {
        // змінили напрямок — готуємо інший сусідній проєкт
        if (mode) cancel(mode)
        dir = nd
        mode = null
        const myDir = dir
        prepping = prepare(wrapI(s.cur + dir), dir).then((m) => {
          if (dir === myDir && state === 'drag') mode = m
          return m
        })
      }
      p = Math.min(Math.abs(dx) / (W * 0.55), 1)
      if (mode) setP(p, dir, mode)
      gsap.set(frame.current, { x: dx * 0.12, rotationY: (dx / W) * 10 })
    }
    const up = async (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const was = state
      state = 'idle'
      id = -1
      st.classList.remove('is-drag')
      if (was !== 'drag') return
      s.hold.drag = false
      const dx = e.clientX - x0
      const v = Math.abs(dx) / Math.max(performance.now() - t0, 1)
      const m = mode ?? (prepping ? await prepping : null)
      if (m && (p > 0.28 || v > 0.55)) {
        animateTo(wrapI(s.cur + dir), dir, p, m)
      } else {
        const proxy = { p }
        gsap.to(frame.current, { x: 0, rotationY: 0, duration: 0.6, ease: 'power3.out' })
        if (m) {
          gsap.to(proxy, { p: 0, duration: 0.45, ease: 'power2.out', onUpdate: () => setP(proxy.p, dir, m), onComplete: () => cancel(m) })
        }
        syncAuto()
      }
    }
    // після перетягування клік по посиланню не повинен відкривати сайт
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }
    st.addEventListener('pointerdown', down)
    st.addEventListener('pointermove', move)
    st.addEventListener('pointerup', up)
    st.addEventListener('pointercancel', up)
    st.addEventListener('click', click, true)
    return () => {
      st.removeEventListener('pointerdown', down)
      st.removeEventListener('pointermove', move)
      st.removeEventListener('pointerup', up)
      st.removeEventListener('pointercancel', up)
      st.removeEventListener('click', click, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const p = LIST[idx]
  const prev = LIST[wrapI(idx - 1)]
  const next = LIST[wrapI(idx + 1)]
  const label = `${t.card.view}: ${p.name} ${t.card.newTab}`
  const peekSrc = (q: Project) => asset(phone ? q.images.mobile : q.images.desktopSmall)

  return (
    <section
      id="work"
      ref={root}
      className="sc section"
      style={{ '--tint': p.accent, '--acc': p.accent } as React.CSSProperties}
      aria-labelledby="featured-title"
    >
      <div className="sc-glow" aria-hidden="true" />
      <div className="wrap">
        <header className="sec-head sec-head--split sc-head">
          <div>
            <SectionLabel index="01">{t.featured.label}</SectionLabel>
            <h2 id="featured-title" className="sec-title" data-reveal>
              {t.featured.title}
            </h2>
          </div>
          <p className="sec-lead" data-reveal>
            {t.featured.note}
          </p>
        </header>
      </div>

      <div
        className="sc-car"
        role="region"
        aria-roledescription="carousel"
        aria-label={t.featured.carousel}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault()
            go(1)
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            go(-1)
          }
        }}
        onFocus={() => {
          s.hold.focus = true
          syncAuto()
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            s.hold.focus = false
            syncAuto()
          }
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return
          s.hold.hover = true
          syncAuto()
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse') return
          s.hold.hover = false
          syncAuto()
        }}
      >
        <div className="sc-stage" ref={stage}>
          <button type="button" className="sc-peek is-l" onClick={() => go(-1)} aria-label={`${t.featured.prev}: ${prev.name}`} tabIndex={-1}>
            <img key={prev.slug + phone} src={peekSrc(prev)} alt="" decoding="async" draggable={false} />
          </button>
          <div className="sc-frame" ref={frame}>
            <div className="sc-tilt">
              <a className="sc-link" href={p.url} target="_blank" rel="noopener noreferrer" draggable={false}>
                <span className="browser__bar sc-bar" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <span className="browser__url">rafovi.github.io/{p.slug}</span>
                  <span className="browser__open">
                    {t.card.view}
                    <Arrow />
                  </span>
                </span>
                <div className="sc-view">
                  <img ref={imgA} className="sc-img" alt={`${p.name} — ${p.short[lang]}`} decoding="async" draggable={false} width={1440} height={900} />
                  <div ref={maskB} className="sc-mask" aria-hidden="true">
                    <img ref={imgB} className="sc-img" alt="" decoding="async" draggable={false} />
                  </div>
                  <canvas ref={canvas} className="sc-canvas" aria-hidden="true" />
                  <span className="sr-only">
                    {t.card.view} {t.card.newTab}
                  </span>
                  <span className="sc-open-m" aria-hidden="true">
                    {t.card.view}
                    <Arrow />
                  </span>
                </div>
              </a>
            </div>
          </div>
          <button type="button" className="sc-peek is-r" onClick={() => go(1)} aria-label={`${t.featured.next}: ${next.name}`} tabIndex={-1}>
            <img key={next.slug + phone} src={peekSrc(next)} alt="" decoding="async" draggable={false} />
          </button>
        </div>

        <div className="wrap">
          <div className="sc-info" ref={info}>
            <div className="sc-col-name">
              <p className="sc-count" data-sc-fade>
                <span>{pad(idx + 1)}</span> / {pad(N)}
              </p>
              <h3 className="sc-name" aria-label={p.name}>
                {[...p.name].map((c, i) => (
                  <span key={p.slug + i} className="sc-ch" aria-hidden="true">
                    <span>{c}</span>
                  </span>
                ))}
              </h3>
              <p className="sc-meta" data-sc-fade>
                <span>{categoryLabel(p.category, lang)}</span>
                <span className="sc-type">{projectTypes[p.type][lang]}</span>
              </p>
            </div>
            {/* усі описи в одній клітинці — висота блоку не стрибає між проєктами */}
            <div className="sc-desc">
              {LIST.map((q, i) => (
                <p key={q.slug} className={i === idx ? 'is-on' : ''} aria-hidden={i !== idx} data-sc-fade={i === idx ? '' : undefined}>
                  {q.description[lang]}
                </p>
              ))}
            </div>
            <div className="sc-actions" data-sc-fade>
              <LinkButton href={p.url} target="_blank" rel="noopener noreferrer" aria-label={label} magnetic>
                {t.card.view}
              </LinkButton>
              <Button variant="line" onClick={() => open(p.slug, frame.current?.querySelector('.sc-link'))}>
                {t.card.quick}
              </Button>
            </div>
          </div>

          <div className="sc-ctrl">
            <ol className="sc-prog" ref={prog}>
              {LIST.map((q, i) => (
                <li key={q.slug}>
                  <button type="button" onClick={() => jump(i)} aria-label={`${pad(i + 1)} — ${t.featured.goTo(q.name)}`} aria-current={i === idx ? 'true' : undefined}>
                    <span className="sc-prog__n">{pad(i + 1)}</span>
                    <span className="sc-prog__bar">
                      <i className="sc-fill" />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <p className="sc-hint" aria-hidden="true">
              {t.featured.drag}
            </p>
            <div className="sc-arrows">
              <button type="button" className="icon-btn icon-btn--round sc-arrow" onClick={() => go(-1)} aria-label={t.featured.prev}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button type="button" className="icon-btn icon-btn--round sc-arrow" onClick={() => go(1)} aria-label={t.featured.next}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {t.featured.slide(idx + 1, N, p.name)}
        </p>
      </div>
    </section>
  )
}
