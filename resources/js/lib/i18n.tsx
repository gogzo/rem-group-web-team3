import { usePage } from '@inertiajs/react'

export type Lang = 'en' | 'mk'
export type Tx = { en: string; mk: string }

type Ctx = {
  lang: Lang
  t: (en: string, mk: string) => string
  tx: (v: Tx) => string
}

/**
 * The language comes from the URL: Laravel's SetLocale middleware sets it from the
 * route group (/ or /mk) and shares it as the `lang` Inertia prop.
 * `t()` and `tx()` work exactly as in the design.
 */
export function useLang(): Ctx {
  const lang: Lang = usePage().props.lang === 'mk' ? 'mk' : 'en'
  return {
    lang,
    t: (en, mk) => (lang === 'mk' ? mk : en),
    tx: (v) => v[lang],
  }
}
