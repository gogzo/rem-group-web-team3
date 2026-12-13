import '@inertiajs/core'
import type { Lang } from '@/lib/i18n'
import type { Meta, Site } from './models'

declare module '@inertiajs/core' {
  export interface InertiaConfig {
    sharedPageProps: {
      lang: Lang
      /** The current URL in each language (path + query). */
      alternates: Record<Lang, string>
      site: Site
      /** Not shared: each page sends its own (App\\Support\\Seo). */
      meta?: Meta
    }
  }
}
