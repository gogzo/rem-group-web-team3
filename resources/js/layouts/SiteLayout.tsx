import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { router, usePage } from '@inertiajs/react'
import Footer from '../components/Footer'
import Header from '../components/Header'
import Seo from '../components/Seo'
import { fitText, watchFitText } from '../lib/fitText'
import { useLang } from '../lib/i18n'
import { useRoute } from '../lib/links'
import { SavedProvider } from '../lib/saved'

/**
 * Port of the design's App.tsx. Used as a persistent Inertia layout: it stays mounted
 * between visits, so the header state and saved list survive navigation.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  const route = useRoute()
  const { url } = usePage()
  const { lang } = useLang()

  // <main> is keyed by URL like the design, so a new page remounts and its entry animations replay.
  // Visits made with preserveState (the /properties filters) keep the key: the page stays mounted.
  const preserving = useRef(false)
  const mainKey = useRef(url)
  if (mainKey.current !== url && !preserving.current) mainKey.current = url

  // Shrink headings whose longest word does not fit (lib/fitText.ts): before paint on every page, then on
  // resize, font load and content changes.
  useLayoutEffect(() => fitText(), [url, lang])
  useEffect(() => watchFitText(), [])

  // The server sets <html lang> on the first load; keep it in sync on client-side visits.
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // The design jumps to the top instantly on page change (scrollTo with behavior 'instant'). Inertia's scroll
  // reset uses plain scrollTo, which would follow the CSS `scroll-behavior: smooth`, so turn it off during visits.
  // 'before' rather than 'start': a click on a link whose page was already prefetched (lib/links.tsx) shows the
  // saved answer without a request, so it fires no 'start'. Prefetches themselves are not page changes.
  useEffect(() => {
    const html = document.documentElement
    let timer = 0
    const restore = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => (html.style.scrollBehavior = ''), 100)
    }
    const offBefore = router.on('before', (event) => {
      if (event.detail.visit.prefetch) return
      preserving.current = event.detail.visit.preserveState === true
      html.style.scrollBehavior = 'auto'
    })
    // 'navigate' follows every page change, also one served from the prefetch cache; 'finish' covers visits
    // that end without one (validation errors, a cancelled visit).
    const offNavigate = router.on('navigate', restore)
    const offFinish = router.on('finish', (event) => {
      if (!event.detail.visit.prefetch) restore()
    })
    // Back/forward does not fire 'before': treat it as a normal page change.
    const onPop = () => (preserving.current = false)
    window.addEventListener('popstate', onPop)
    return () => {
      clearTimeout(timer)
      offBefore()
      offNavigate()
      offFinish()
      window.removeEventListener('popstate', onPop)
    }
  }, [])

  return (
    <SavedProvider>
      <Seo />
      <Header route={route} />
      <main key={mainKey.current}>{children}</main>
      <Footer />
    </SavedProvider>
  )
}
