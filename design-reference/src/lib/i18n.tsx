import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'mk'
export type Tx = { en: string; mk: string }

type Ctx = {
  lang: Lang
  setLang: (l: Lang) => void
  t: (en: string, mk: string) => string
  tx: (v: Tx) => string
}

const LangContext = createContext<Ctx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('rem-lang') as Lang) || 'en')
  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem('rem-lang', lang)
  }, [lang])
  const value: Ctx = {
    lang,
    setLang: setLangState,
    t: (en, mk) => (lang === 'mk' ? mk : en),
    tx: (v) => v[lang],
  }
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang outside provider')
  return ctx
}
