import { useEffect, useRef, type ReactNode, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react'
import { gsap, isTouch, prefersReduced } from '../lib/motion'

/** Стрілка, що «пролітає» при наведенні: стара йде вгору-праворуч, нова приходить знизу-зліва */
export function Arrow({ dir = 'ne' }: { dir?: 'ne' | 'e' | 's' | 'n' }) {
  return (
    <span className={`arrow arrow--${dir}`} aria-hidden="true">
      <svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>
      <svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>
    </span>
  )
}

/** Магнітний ефект: елемент тягнеться до курсора (лише миша) */
export function useMagnetic<T extends HTMLElement>(strength = 0.28) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || isTouch() || prefersReduced()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.45)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.45)' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    }
    const leave = () => {
      xTo(0)
      yTo(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [strength])
  return ref
}

type BtnVariant = 'primary' | 'ghost' | 'line'
export function LinkButton({
  variant = 'primary',
  children,
  magnetic = false,
  arrow = 'ne',
  className = '',
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: BtnVariant; magnetic?: boolean; arrow?: 'ne' | 'e' | 's' | null }) {
  const ref = useMagnetic<HTMLAnchorElement>(magnetic ? 0.3 : 0)
  return (
    <a ref={ref} className={`btn btn--${variant} ${className}`} {...rest}>
      <span className="btn-label">{children}</span>
      {arrow && <Arrow dir={arrow} />}
    </a>
  )
}

export function Button({
  variant = 'ghost',
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  return (
    <button type="button" className={`btn btn--${variant} ${className}`} {...rest}>
      <span className="btn-label">{children}</span>
    </button>
  )
}

export function SectionLabel({ index, children }: { index: string; children: ReactNode }) {
  return (
    <p className="section-label">
      <span className="section-label__idx">{index}</span>
      <span className="section-label__text">{children}</span>
    </p>
  )
}

/**
 * Проста поява для другорядних елементів [data-reveal] у межах root.
 * Один IntersectionObserver замість десятків ScrollTrigger. Лише transform/opacity.
 */
export function useReveal(root: React.RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const items = el.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')
    if (prefersReduced()) {
      items.forEach((i) => i.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -6% 0px' },
    )
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
