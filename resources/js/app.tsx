import '../css/app.css'
import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react'
import SiteLayout from './layouts/SiteLayout'

createInertiaApp({
  // Laravel's Inertia::render('Home') maps to resources/js/pages/Home.tsx.
  resolve: async (name) => {
    const pages = import.meta.glob<{ default: ResolvedComponent }>('./pages/**/*.tsx')
    const page = (await pages[`./pages/${name}.tsx`]()).default
    page.layout ??= (p: ReactNode) => <SiteLayout>{p}</SiteLayout>
    return page
  },
  setup({ el, App, props }) {
    if (!el) return
    createRoot(el).render(
      <StrictMode>
        <App {...props} />
      </StrictMode>,
    )
  },
  progress: { color: '#c8102e', delay: 250 },
})
