import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Ctx = { saved: string[]; toggle: (id: string) => void; isSaved: (id: string) => boolean }
const SavedContext = createContext<Ctx | null>(null)

export function SavedProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('rem-saved') || '[]')
    } catch {
      return []
    }
  })
  useEffect(() => localStorage.setItem('rem-saved', JSON.stringify(saved)), [saved])
  const toggle = (id: string) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  return (
    <SavedContext.Provider value={{ saved, toggle, isSaved: (id) => saved.includes(id) }}>{children}</SavedContext.Provider>
  )
}

export function useSaved() {
  const ctx = useContext(SavedContext)
  if (!ctx) throw new Error('useSaved outside provider')
  return ctx
}
