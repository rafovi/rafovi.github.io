import { createElement, Fragment } from 'react'
import { gsap, prefersReduced } from '../lib/motion'

/**
 * Типографіка з «хвилею насиченості»: кожна літера проявляється від тонкого
 * накреслення до жирного. Рядки задаються явно, слова не переносяться всередині.
 * Слово між *зірочками* — «виділене» (як виділений текст у редакторі).
 */
type Props = {
  lines: string[][]
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div'
  className?: string
  id?: string
}

export function WeightText({ lines, as = 'h2', className = '', id }: Props) {
  let hl = false
  const plain = lines.map((l) => l.join(' ')).join(' ').replace(/\*/g, '')
  const content = (
    <>
      <span className="sr-only">{plain}</span>
      <span className="wt" aria-hidden="true">
        {lines.map((line, li) => (
          <span className="wt-line" key={li}>
            {line.map((raw, wi) => {
              let w = raw
              const open = w.startsWith('*')
              if (open) {
                hl = true
                w = w.slice(1)
              }
              const close = w.endsWith('*')
              if (close) w = w.slice(0, -1)
              const isHl = hl
              if (close) hl = false
              return (
                <Fragment key={wi}>
                  <span className={'wt-word' + (isHl ? ' is-hl' : '') + (isHl && !close ? ' hl-cont' : '')}>
                    {[...w].map((ch, ci) => (
                      <span className="wt-char" key={ci}>
                        {ch}
                      </span>
                    ))}
                    {isHl && (
                      <span className="wt-sel">
                        {w}
                        <i className="wt-caret" />
                      </span>
                    )}
                  </span>{' '}
                </Fragment>
              )
            })}
          </span>
        ))}
      </span>
    </>
  )
  return createElement(as, { className: 'wtext ' + className, id }, content)
}

/** Запуск хвилі. Повертає timeline. Ширини слів фіксуються, щоб текст не «гуляв». */
export function weightWave(root: HTMLElement, opts: { delay?: number; stagger?: number; select?: boolean } = {}) {
  const chars = root.querySelectorAll<HTMLElement>('.wt-char')
  const words = root.querySelectorAll<HTMLElement>('.wt-word')
  const sels = root.querySelectorAll<HTMLElement>('.wt-sel')
  const tl = gsap.timeline({ delay: opts.delay ?? 0 })
  if (prefersReduced()) {
    gsap.set(chars, { clearProps: 'all' })
    gsap.set(sels, { clipPath: 'inset(0 0% 0 0)' })
    return tl
  }
  const end = parseFloat(getComputedStyle(root).fontWeight) || 700
  words.forEach((w) => {
    w.style.width = ''
    w.style.width = w.getBoundingClientRect().width + 'px'
  })
  root.classList.add('is-anim', 'is-played')
  tl.fromTo(
    chars,
    { '--wght': 150, opacity: 0 },
    {
      '--wght': end,
      opacity: 1,
      duration: 0.9,
      ease: 'power3.out',
      stagger: { each: opts.stagger ?? 0.028 },
      onComplete: () => {
        words.forEach((w) => (w.style.width = ''))
        root.classList.remove('is-anim')
        root.dispatchEvent(new Event('wave:done'))
      },
    },
  )
  if (sels.length && opts.select !== false) {
    tl.fromTo(
      sels,
      { clipPath: 'inset(-2% 100% -2% 0%)' },
      { clipPath: 'inset(-2% 0% -2% 0%)', duration: 0.55, ease: 'power2.inOut', stagger: 0.18 },
      '-=0.35',
    )
    tl.fromTo(
      root.querySelectorAll('.is-hl:not(.hl-cont) .wt-caret'),
      { opacity: 0 },
      { opacity: 1, duration: 0.01, repeat: 5, yoyo: true, repeatDelay: 0.32 },
      '<0.2',
    )
  }
  return tl
}
