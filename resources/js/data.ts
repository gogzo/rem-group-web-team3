/**
 * What is left of the design's data.ts once the content moved to the database: fixed labels for the
 * property type and deal enums, the price formatter and the slugs some pages link to by name.
 * Properties, services, areas, FAQs, reviews and contact details now come from Laravel (see lib/site.ts
 * and the page props); their types are in types/models.ts.
 */
import type { Tx } from './lib/i18n'
import type { Deal, PropertySummary, PropertyType } from './types/models'

export type { Deal, Faq, Property, PropertySummary, PropertyType, Review, Service, ServiceSummary } from './types/models'

export type ServiceSlug =
  | 'buy-sell'
  | 'short-term'
  | 'long-term'
  | 'unoccupied'
  | 'furnishing'
  | 'visualization'
  | 'cleaning'
  | 'rent-a-car'

export const TYPES: { value: PropertyType; label: Tx }[] = [
  { value: 'apartment', label: { en: 'Apartment', mk: 'Стан' } },
  { value: 'house', label: { en: 'House / Villa', mk: 'Куќа / Вила' } },
  { value: 'penthouse', label: { en: 'Penthouse', mk: 'Пентхаус' } },
  { value: 'studio', label: { en: 'Studio', mk: 'Студио' } },
]

export const DEALS: { value: Deal | 'all'; label: Tx }[] = [
  { value: 'all', label: { en: 'All Properties', mk: 'Сите имоти' } },
  { value: 'sale', label: { en: 'For Sale', mk: 'За продажба' } },
  { value: 'rent', label: { en: 'For Rent', mk: 'За издавање' } },
  { value: 'short', label: { en: 'Short-Term Stays', mk: 'Краток престој' } },
]

export function priceLabel(p: Pick<PropertySummary, 'price' | 'deal'>, lang: 'en' | 'mk') {
  if (p.price == null) return lang === 'mk' ? 'Цена на барање' : 'Price on request'
  const n = '€' + p.price.toLocaleString('de-DE')
  if (p.deal === 'rent') return n + (lang === 'mk' ? ' / месечно' : ' / month')
  if (p.deal === 'short') return n + (lang === 'mk' ? ' / ноќ' : ' / night')
  return n
}
