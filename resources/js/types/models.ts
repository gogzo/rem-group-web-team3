/**
 * Shapes the Laravel controllers send to the pages (built in app/Http/Resources/*).
 * They are the types of the design's data.ts, which the components were written against.
 */
import type { Tx } from '@/lib/i18n'

export type { Tx }

export type Deal = 'sale' | 'rent' | 'short'
export type PropertyType = 'apartment' | 'house' | 'penthouse' | 'studio'

/** A property in a list or card (PropertyResource). `id` is the slug. */
export type PropertySummary = {
  id: string
  name: Tx
  location: Tx
  area: string
  type: PropertyType
  deal: Deal
  beds: number
  baths: number
  size: number
  price: number | null
  sample: boolean
  managed: boolean
  images: string[]
}

/** A property on its detail page (PropertyResource::detail). */
export type Property = PropertySummary & {
  description: Tx
  amenities: Tx[]
  floor: string | null
  year: string | null
  /** e.g. the Airbnb listing; shows the "Book on Airbnb" button when set. */
  externalUrl: string | null
  /** e.g. "REM-103" */
  reference: string
}

export type ServiceGroup = 'transactions' | 'management' | 'care'

/** A service without its long texts (ServiceResource), shared with every page. */
export type ServiceSummary = {
  slug: string
  icon: string
  group: ServiceGroup
  name: Tx
  short: Tx
  image: string
  price: Tx | null
  core: boolean
  comingSoon: boolean
}

/** A service with everything (ServiceResource::full). */
export type Service = ServiceSummary & {
  intro: Tx
  includes: Tx[]
  forWhom: Tx
}

export type Area = { value: string; label: Tx }
export type Faq = { q: Tx; a: Tx }
export type Review = { text: Tx; name: Tx; category: Tx; rating: number | null; placeholder: boolean }

/** The design's CONTACT constant, from the site settings row (SiteSettingResource). */
export type Contact = {
  phone: string
  phoneHref: string
  email: string
  instagram: string
  instagramHref: string
  /** International format, digits only; empty until REM sets it in the admin. */
  whatsapp: string
  address: Tx
  area: Tx
}

/** Data shared with every page (HandleInertiaRequests::site). */
export type Site = {
  contact: Contact
  areas: Area[]
  services: ServiceSummary[]
}

export type Paginated<T> = { data: T[]; currentPage: number; lastPage: number; perPage: number; total: number }

export type DealCounts = Record<Deal | 'all', number>

/** <head> data for one page, built by App\Support\Seo (every page sends it as the `meta` prop). */
export interface Meta {
  title: string
  description: string
  robots: string | null
  canonical: string
  alternates: Record<'en' | 'mk' | 'x-default', string>
  siteName: string
  type: string
  image: string
  locale: string
  localeAlternate: string
  /** RealEstateAgent JSON-LD, already encoded (and safe inside <script>) on the server. */
  jsonLd: string | null
}
