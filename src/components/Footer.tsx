import { useEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext'
import { contactLinks, site } from '../config/site'
import { gsap, prefersReduced } from '../lib/motion'
import { NAV, go, Logo } from './Header'
import { Arrow } from './ui'

/** Підвал: величезне RAFOVI «збирається» з розрідженого тонкого в щільне жирне в кінці сторінки */
export default function Footer() {
  const { t } = useLang()
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current!
    const word = el.querySelector<HTMLElement>('.footer__word')!
    const fit = () => {
      word.style.fontSize = '100px'
      word.classList.add('is-measure')
      const w = word.querySelector<HTMLElement>('.footer__word-in')!.getBoundingClientRect().width
      word.classList.remove('is-measure')
      word.style.fontSize = Math.floor((100 * word.clientWidth) / w) + 'px'
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    if (prefersReduced()) return () => ro.disconnect()
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.footer__char',
        { '--wght': 120, yPercent: (i: number) => (i % 2 ? 30 : -30), opacity: 0.2 },
        {
          '--wght': 860,
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          stagger: 0.04,
          scrollTrigger: { trigger: word, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
        },
      )
    }, el)
    return () => {
      ro.disconnect()
      ctx.revert()
    }
  }, [])

  return (
    <footer ref={root} className="footer">
      <div className="wrap">
        <div className="footer__top">
          <a href="#top" className="footer__logo" onClick={(e) => go(e, 'top')} aria-label={site.brand}>
            <Logo />
          </a>
          <nav aria-label="Footer">
            <ul className="footer__nav">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={'#' + n.id} onClick={(e) => go(e, n.id)} className="u-link">
                    {t.nav[n.key]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="footer__contacts">
            {contactLinks().map((c) => (
              <li key={c.key}>
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="u-link">
                  {c.label}
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
          <a href="#top" className="footer__up" onClick={(e) => go(e, 'top')}>
            <span>{t.footer.top}</span>
            <span className="footer__up-ico">
              <Arrow dir="n" />
            </span>
          </a>
        </div>
        <p className="footer__word" aria-hidden="true">
          <span className="footer__word-in">
            {[...site.brand].map((c, i) => (
              <span key={i} className="footer__char">
                {c}
              </span>
            ))}
          </span>
        </p>
        <div className="footer__bottom">
          <span>
            © {new Date().getFullYear()} {site.brand} — {t.footer.rights}
          </span>
          <span>{t.footer.note}</span>
        </div>
      </div>
    </footer>
  )
}
