import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import { ArrowLeft, ArrowRight, Heart, RotateCcw, SlidersHorizontal } from 'lucide-react'
import PropertyCard from '../components/PropertyCard'
import { BUDGETS, Field } from '../components/SearchBar'
import { Button, Dot, Eyebrow, Reveal, SegmentTabs } from '../components/ui'
import { DEALS, TYPES, type Deal } from '../data'
import { useLang } from '../lib/i18n'
import { useLocalize, useRoute } from '../lib/links'
import { useSaved } from '../lib/saved'
import { useSite } from '../lib/site'
import type { DealCounts, Paginated, PropertySummary } from '../types/models'
import { FinalCta } from './Home'

/** Query string for the current filters (defaults left out), e.g. "deal=sale&area=centar". */
function filterQuery(f: Record<string, string>) {
  const defaults: Record<string, string> = { deal: 'all', sort: 'featured' }
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(f)) if (v && v !== defaults[k]) q.set(k, v)
  q.sort()
  return q.toString()
}

export default function Properties({ properties, dealCounts }: { properties: Paginated<PropertySummary>; dealCounts: DealCounts }) {
  const route = useRoute()
  const localize = useLocalize()
  const { t, tx } = useLang()
  const { saved } = useSaved()
  const AREAS = useSite().areas
  const q = route.query
  const [deal, setDeal] = useState<Deal | 'all'>((q.get('deal') as Deal) || 'all')
  const [area, setArea] = useState(q.get('area') ?? '')
  const [type, setType] = useState(q.get('type') ?? '')
  const [max, setMax] = useState(q.get('max') ?? '')
  const [beds, setBeds] = useState(q.get('beds') ?? '')
  const [sort, setSort] = useState(q.get('sort') ?? 'featured')
  const [onlySaved, setOnlySaved] = useState(q.get('saved') === '1')
  const [showFilters, setShowFilters] = useState(false)

  // Filtering and sorting run on the server (PropertyController::index). When a filter changes, put the
  // filters in the URL and reload only the `properties` prop; preserveState keeps this page mounted.
  const query = filterQuery({ deal, area, type, max, beds, sort, saved: onlySaved ? '1' : '' })
  useEffect(() => {
    const current = new URLSearchParams(route.query)
    current.delete('page')
    current.sort()
    if (current.toString() === query) return
    router.get(localize('/properties' + (query ? '?' + query : '')), {}, { only: ['properties', 'meta'], preserveState: true, preserveScroll: true, replace: true })
  }, [query]) // eslint-disable-line react-hooks/exhaustive-deps

  // The saved list lives in localStorage, so the "Saved" view is filtered here (the server sends up to 200 matches).
  const results = onlySaved ? properties.data.filter((p) => saved.includes(p.id)) : properties.data
  const total = onlySaved ? results.length : properties.total
  const pageHref = (n: number) => {
    const p = new URLSearchParams(route.query)
    if (n > 1) p.set('page', String(n))
    else p.delete('page')
    return '/properties' + (p.size ? '?' + p.toString() : '')
  }

  const reset = () => {
    setDeal('all')
    setArea('')
    setType('')
    setMax('')
    setBeds('')
    setOnlySaved(false)
  }
  const budgetOpts = deal === 'sale' || deal === 'rent' ? BUDGETS[deal] : null
  const fieldCls = 'border-b-2 border-ink pb-3 lg:border-b-0 lg:border-r-2 lg:pb-0 lg:pr-5'

  return (
    <>
      <section className="border-t-2 border-ink bg-white pt-36 pb-12 md:pt-44">
        <div className="container-rem">
          <Reveal className="grid-12 gap-y-8">
            <div className="col-span-12 lg:col-span-8">
              <Eyebrow>{t('Properties', 'Имоти')}</Eyebrow>
              <h1 className="display mt-6 text-[48px] md:text-[88px] xl:text-[104px]">
                {onlySaved ? t('Your shortlist', 'Ваш список') : t('Find your space', 'Пронајдете простор')}
                <Dot />
              </h1>
            </div>
            <p className="col-span-12 self-end text-[17px] leading-relaxed text-graphite lg:col-span-4">
              {t(
                'Homes to buy, rent or stay in across Skopje and North Macedonia. Every listing can come with REM management.',
                'Домови за купување, закуп или престој низ Скопје и Македонија. Секој имот може да биде менаџиран од REM.',
              )}
            </p>
          </Reveal>
        </div>
      </section>

      {/* FIX (overlap): the sticky filter bar's parent was the whole page, so it stayed pinned over the closing red
          band. The bar and the results now share a wrapper, and the bar lets go when the results end. */}
      <div>
      <div className="sticky top-20 z-30 border-y-2 border-ink bg-white">
        {/* Tabs and filters only fit side by side from 2xl; below that they take two rows (on 1024-1366px the row cut
            the tabs off). */}
        <div className="container-rem flex flex-col gap-4 py-4 2xl:flex-row 2xl:items-center 2xl:justify-between">
          <div className="flex min-w-0 items-center justify-between gap-3 2xl:shrink-0">
            {/* FIX (staircase tabs): SegmentTabs always adds flex-wrap, which beat a plain flex-nowrap, so the tabs
                wrapped and the pinned bar took a quarter of a phone screen. They now stay on one line and scroll. */}
            <div className="-mx-1 min-w-0 overflow-x-auto px-1 pb-1">
              <SegmentTabs
                className="flex-nowrap!"
                label={t('Listing type', 'Тип на оглас')}
                value={deal}
                onChange={(v) => {
                  setDeal(v)
                  setMax('')
                }}
                options={DEALS.map((d) => ({
                  value: d.value,
                  label: tx(d.label),
                  count: dealCounts[d.value],
                }))}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              className="flex shrink-0 cursor-pointer items-center gap-2 border-2 border-ink bg-ink px-3 py-2 text-[12px] font-extrabold uppercase text-white lg:hidden"
            >
              <SlidersHorizontal size={16} /> {t('Filters', 'Филтри')}
            </button>
          </div>
          <div className={`${showFilters ? 'flex drop-in' : 'hidden'} flex-col gap-4 lg:flex lg:flex-row lg:items-center lg:gap-5`}>
            <Field
              className={`lg:w-40 ${fieldCls}`}
              label={t('Location', 'Локација')}
              value={area}
              onChange={setArea}
              options={[{ value: '', label: t('All', 'Сите') }, ...AREAS.map((a) => ({ value: a.value, label: tx(a.label) }))]}
            />
            <Field
              className={`lg:w-36 ${fieldCls}`}
              label={t('Type', 'Тип')}
              value={type}
              onChange={setType}
              options={[{ value: '', label: t('Any', 'Било кој') }, ...TYPES.map((a) => ({ value: a.value, label: tx(a.label) }))]}
            />
            {budgetOpts && (
              <Field
                className={`lg:w-36 ${fieldCls}`}
                label={t('Budget', 'Буџет')}
                value={max}
                onChange={setMax}
                options={[{ value: '', label: t('Any', 'Било кој') }, ...budgetOpts.map((b) => ({ value: String(b), label: `≤ €${b.toLocaleString('de-DE')}` }))]}
              />
            )}
            <Field
              className={`lg:w-32 ${fieldCls}`}
              label={t('Bedrooms', 'Спални')}
              value={beds}
              onChange={setBeds}
              options={[{ value: '', label: t('Any', 'Било кој') }, ...['1', '2', '3', '4'].map((b) => ({ value: b, label: `${b}+` }))]}
            />
            <Field
              className="lg:w-36"
              label={t('Sort', 'Подреди')}
              value={sort}
              onChange={setSort}
              options={[
                { value: 'featured', label: t('Featured', 'Издвоени') },
                { value: 'price-asc', label: t('Price: low to high', 'Цена: растечки') },
                { value: 'price-desc', label: t('Price: high to low', 'Цена: опаѓачки') },
                { value: 'size', label: t('Largest first', 'Најголеми') },
              ]}
            />
            <button
              type="button"
              aria-pressed={onlySaved}
              onClick={() => setOnlySaved((v) => !v)}
              className={`flex cursor-pointer items-center justify-center gap-2 border-2 border-ink px-3.5 py-2.5 text-[12px] font-extrabold uppercase transition-colors duration-200 ${
                onlySaved ? 'bg-cardinal text-white' : 'bg-white hover:bg-porcelain'
              }`}
            >
              <Heart size={16} className={onlySaved ? 'fill-white' : ''} /> {t('Saved', 'Зачувани')} ({saved.length})
            </button>
          </div>
        </div>
      </div>

      <section className="border-t-2 border-ink bg-white py-14 md:py-20">
        <div className="container-rem">
          <div className="mono mb-10 flex items-center justify-between border-b-2 border-ink pb-4 text-[12px] uppercase text-ink">
            <p aria-live="polite">
              <strong className="text-ink">{total}</strong> {total === 1 ? t('property', 'имот') : t('properties', 'имоти')}
            </p>
            <button type="button" onClick={reset} className="link-u flex min-h-11 cursor-pointer items-center gap-1.5 font-bold hover:text-cardinal md:min-h-0">
              <RotateCcw size={14} /> {t('Reset filters', 'Ресетирај')}
            </button>
          </div>
          {results.length ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((p, i) => (
                <div key={p.id} className="slide-in" style={{ animationDelay: `${i * 60}ms` }}>
                  <PropertyCard p={p} index={(properties.currentPage - 1) * properties.perPage + i} />
                </div>
              ))}
            </div>
          ) : (
            <div className="stripes-wrap relative border-2 border-ink bg-porcelain px-8 py-20 text-center">
              <p className="display text-[32px] md:text-[44px]">
                {onlySaved && saved.length === 0 ? t('No saved properties yet', 'Сè уште нема зачувани имоти') : t('No properties match these filters', 'Нема имоти за овие филтри')}
              </p>
              <p className="mx-auto mt-3 max-w-md text-graphite">
                {t(
                  'Tell us what you are looking for and we will search our off-market network for you.',
                  'Кажете ни што барате и ќе пребараме во нашата мрежа за вас.',
                )}
              </p>
              <div className="mt-8 flex flex-col flex-wrap justify-center gap-4 sm:flex-row">
                <Button variant="outline" onClick={reset}>
                  {t('Reset filters', 'Ресетирај филтри')}
                </Button>
                <Button to="/contact?service=buy" arrow>
                  {t('Request a search', 'Побарај пребарување')}
                </Button>
              </div>
            </div>
          )}
          {/* Only rendered when there is more than one page of results. */}
          {!onlySaved && properties.lastPage > 1 && (
            <nav aria-label={t('Pages', 'Страници')} className="mt-12 flex items-center justify-between gap-4">
              {properties.currentPage > 1 ? (
                <Button variant="outline" to={pageHref(properties.currentPage - 1)}>
                  <ArrowLeft size={16} className="inline" /> {t('Previous', 'Претходна')}
                </Button>
              ) : (
                <span />
              )}
              <p className="mono text-[12px] font-bold uppercase">
                {t('Page', 'Страница')} {properties.currentPage} / {properties.lastPage}
              </p>
              {properties.currentPage < properties.lastPage ? (
                <Button variant="outline" to={pageHref(properties.currentPage + 1)}>
                  {t('Next', 'Следна')} <ArrowRight size={16} className="inline" />
                </Button>
              ) : (
                <span />
              )}
            </nav>
          )}
          <p className="mono mt-16 border-t-2 border-ink pt-6 text-[12px] text-graphite">
            {t(
              '"Managed by REM" listings are from rem.mk, prices on request. "Sample content" listings and prices marked * are for demonstration only.',
              'Огласите „Менаџира REM“ се од rem.mk, цени на барање. Огласите „Пример“ и цените со * се само за демонстрација.',
            )}
          </p>
        </div>
      </section>
      </div>
      <FinalCta />
    </>
  )
}
