import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Lang } from '../data/projects'
import { dicts, type Dict } from './dict'

const KEY = 'rafovi-lang'

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void }
const LangCtx = createContext<Ctx | null>(null)

function initial(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'ua' || saved === 'en') return saved
  } catch {
    /* приватний режим */
  }
  return 'ua'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial)

  const setLang = useCallback((l: Lang) => {
    if (l === lang) return
    try {
      localStorage.setItem(KEY, l)
    } catch {
      /* ignore */
    }
    const root = document.documentElement
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setLangState(l)
      return
    }
    // мʼяка зміна мови: короткий «подих» тексту
    root.classList.add('is-lang-switching')
    window.setTimeout(() => {
      setLangState(l)
      requestAnimationFrame(() => root.classList.remove('is-lang-switching'))
    }, 160)
  }, [lang])

  useEffect(() => {
    const t = dicts[lang]
    document.documentElement.lang = lang === 'ua' ? 'uk' : 'en'
    document.title = t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
  }, [lang])

  return <LangCtx.Provider value={{ lang, t: dicts[lang], setLang }}>{children}</LangCtx.Provider>
}

export function useLang() {
  const c = useContext(LangCtx)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}
