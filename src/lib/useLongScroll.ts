import { useEffect, useRef } from 'react'
import { isTouch, prefersReduced } from './motion'

/**
 * Довгий скриншот у «вікні»: при наведенні сторінка сайту прокручується донизу.
 * Записує у змінну --shift, на скільки пікселів треба зсунути зображення.
 * На сенсорних екранах (опційно) прокручується сама, коли вікно на екрані.
 */
export function useLongScroll<T extends HTMLElement>(autoOnTouch = false) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const view = ref.current
    if (!view) return
    const img = view.querySelector<HTMLImageElement>('img.long')
    if (!img) return
    const calc = () => {
      // висота БЕЗ 3D-нахилу рамки: getBoundingClientRect враховує rotate/scale і дає хибне число
      const h = img.naturalWidth ? (img.offsetWidth * img.naturalHeight) / img.naturalWidth : img.offsetHeight
      if (!h) return
      const shift = Math.max(0, h - view.clientHeight)
      view.style.setProperty('--shift', `-${Math.round(shift)}px`)
      view.style.setProperty('--dur', `${Math.min(Math.max(shift / 800, 3), 18).toFixed(2)}s`)
    }
    const ro = new ResizeObserver(calc)
    ro.observe(view)
    ro.observe(img)
    img.addEventListener('load', calc)
    if (img.complete) calc()
    let io: IntersectionObserver | undefined
    if (autoOnTouch && isTouch() && !prefersReduced()) {
      io = new IntersectionObserver(([e]) => view.classList.toggle('is-auto', e.isIntersecting), { threshold: 0.6 })
      io.observe(view)
    }
    return () => {
      ro.disconnect()
      io?.disconnect()
      img.removeEventListener('load', calc)
    }
  }, [autoOnTouch])
  return ref
}
