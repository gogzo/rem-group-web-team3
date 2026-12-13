import { useMemo } from 'react'
import { Link as InertiaLink, router, usePage, type InertiaLinkProps } from '@inertiajs/react'
import { useLang, type Lang } from './i18n'

/**
 * Replaces the design's hash router (src/lib/router.tsx).
 * Components keep writing language-neutral paths like `/properties?deal=sale`;
 * these helpers add the `/mk` prefix when the current page is Macedonian.
 */

export type Route = { path: string[]; query: URLSearchParams }

export function localizePath(to: string, lang: Lang): string {
  if (lang !== 'mk' || !to.startsWith('/') || to.startsWith('//')) return to
  if (to === '/') return '/mk'
  if (to.startsWith('/?')) return '/mk' + to.slice(1)
  return '/mk' + to
}

export function useLocalize() {
  const { lang } = useLang()
  return (to: string) => localizePath(to, lang)
}

/** Current path segments (without the /mk prefix) and query, like the design's useRoute(). */
export function useRoute(): Route {
  const { url } = usePage()
  return useMemo(() => {
    const [p, q = ''] = url.split('?')
    const path = p.split('/').filter(Boolean)
    if (path[0] === 'mk') path.shift()
    return { path, query: new URLSearchParams(q) }
  }, [url])
}

export function useNavigate() {
  const localize = useLocalize()
  return (to: string) => router.visit(localize(to))
}

/**
 * Internal link. It fetches the page while the pointer rests on it (Inertia prefetch, after 75 ms) and keeps
 * that answer for a minute, so the click shows the page at once and going back and forth does not wait for
 * the server. A link can turn it off with prefetch={false}.
 */
export function Link({ to, ...rest }: Omit<InertiaLinkProps, 'href'> & { to: string }) {
  const localize = useLocalize()
  return <InertiaLink href={localize(to)} prefetch cacheFor="1m" {...rest} />
}
