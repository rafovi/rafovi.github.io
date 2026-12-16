import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { LangProvider, useLang } from './i18n/LangContext'
import { PreviewCtx } from './lib/preview'
import { ScrollTrigger, startLenis } from './lib/motion'
import Header from './components/Header'
import Hero from './components/Hero'
import Featured from './components/Featured'
import Catalog from './components/Catalog'
import Services from './components/Services'
import Why from './components/Why'
import Process from './components/Process'
import About from './components/About'
import Contact from './components/Contact'
import Footer from './components/Footer'

const QuickPreview = lazy(() => import('./components/QuickPreview'))

function Page() {
  const { t } = useLang()
  const [preview, setPreview] = useState<{ slug: string; from: DOMRect | null } | null>(null)

  useEffect(() => {
    const stop = startLenis()
    // перерахунок тригерів після шрифтів
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    // якщо відкрили посилання з #якорем
    if (location.hash) {
      const id = location.hash.slice(1)
      setTimeout(() => document.getElementById(id)?.scrollIntoView(), 300)
    }
    return stop
  }, [])

  const open = useCallback((slug: string, from?: HTMLElement | null) => {
    setPreview({ slug, from: from?.getBoundingClientRect() ?? null })
  }, [])

  return (
    <PreviewCtx.Provider value={open}>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <Header />
      <main id="main" className="lang-fade">
        <Hero />
        <Featured />
        <Catalog />
        <Services />
        <Why />
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />
      {preview && (
        <Suspense fallback={null}>
          <QuickPreview
            slug={preview.slug}
            from={preview.from}
            onClose={() => setPreview(null)}
            onSwitch={(slug) => setPreview((p) => (p ? { ...p, slug, from: null } : p))}
          />
        </Suspense>
      )}
    </PreviewCtx.Provider>
  )
}

export default function App() {
  return (
    <LangProvider>
      <Page />
    </LangProvider>
  )
}
