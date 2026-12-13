import { usePage } from '@inertiajs/react'
import type { Faq } from '@/types/models'

/** Contact details, areas and services, shared by the server with every page (replaces data.ts constants). */
export function useSite() {
  return usePage().props.site
}

export function useContact() {
  return useSite().contact
}

export function useServices() {
  return useSite().services
}

/** Replaces the design's serviceBySlug(): look up a service from the shared list. */
export function useServiceBySlug() {
  const services = useServices()
  return (slug: string) => services.find((s) => s.slug === slug)
}

/** FAQs, sent as a page prop by the pages that show the FAQ section. */
export function useFaqs(): Faq[] {
  return (usePage().props as { faqs?: Faq[] }).faqs ?? []
}
