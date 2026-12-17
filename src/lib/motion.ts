import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, Flip)

export { gsap, ScrollTrigger, Flip }

export const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches

let lenis: Lenis | null = null
export const getLenis = () => lenis

/** Плавна прокрутка (лише якщо користувач не просив менше руху) */
export function startLenis() {
  if (lenis || prefersReduced()) return () => {}
  lenis = new Lenis({ autoRaf: false, lerp: 0.11, wheelMultiplier: 1, anchors: false })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

/** Прокрутка до якоря з урахуванням шапки */
export function scrollToId(id: string) {
  const el = id === 'top' ? document.body : document.getElementById(id)
  if (!el) return
  const offset = id === 'top' ? 0 : -8
  if (lenis) {
    lenis.scrollTo(id === 'top' ? 0 : (el as HTMLElement), { offset, duration: 1.3 })
  } else {
    const y = id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY + offset
    scrollTo({ top: y, behavior: prefersReduced() ? 'auto' : 'smooth' })
  }
  // фокус для клавіатури та читачів екрана
  if (id !== 'top') {
    ;(el as HTMLElement).setAttribute('tabindex', '-1')
    ;(el as HTMLElement).focus({ preventScroll: true })
  }
}

export function lockScroll(lock: boolean) {
  if (lock) {
    lenis?.stop()
    document.documentElement.classList.add('is-locked')
  } else {
    lenis?.start()
    document.documentElement.classList.remove('is-locked')
  }
}

export const asset = (p: string) => import.meta.env.BASE_URL + p

/** Подія: орбіта першого екрана «передає» шоукейсу проєкт (detail — slug), коли починається прокрутка вниз */
export const HERO_PICK = 'rafovi:hero-pick'
