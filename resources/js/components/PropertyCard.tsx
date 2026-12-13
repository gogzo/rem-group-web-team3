import { ArrowUpRight, Bath, BedDouble, Heart, MapPin, Maximize } from 'lucide-react'
import { priceLabel, type Property, type PropertySummary } from '../data'
import { useLang } from '../lib/i18n'
import { Link } from '../lib/links'
import { useSaved } from '../lib/saved'

export function dealLabel(d: Property['deal'], t: (e: string, m: string) => string) {
  return d === 'sale' ? t('For Sale', 'Продажба') : d === 'rent' ? t('For Rent', 'Издавање') : t('Short Stay', 'Краток престој')
}

export function SaveButton({ id, className = '' }: { id: string; className?: string }) {
  const { isSaved, toggle } = useSaved()
  const { t } = useLang()
  const on = isSaved(id)
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t('Remove from saved', 'Отстрани од зачувани') : t('Save property', 'Зачувај имот')}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle(id)
      }}
      className={`grid size-11 cursor-pointer place-items-center border-2 border-ink transition-colors duration-200 ${on ? 'bg-cardinal text-white' : 'bg-white text-ink hover:bg-ink hover:text-white'} ${className}`}
    >
      <Heart
        size={18}
        strokeWidth={2}
        className={`transition-transform duration-300 ${on ? 'scale-110 fill-white' : ''}`}
      />
    </button>
  )
}

export default function PropertyCard({ p, size = 'md', index }: { p: PropertySummary; size?: 'lg' | 'md'; index?: number }) {
  const { t, tx, lang } = useLang()
  return (
    <Link to={`/property/${p.id}`} className="lift group flex h-full flex-col border-2 border-ink bg-white">
      <div className={`img-zoom relative overflow-hidden border-b-2 border-ink bg-porcelain ${size === 'lg' ? 'aspect-[16/11]' : 'aspect-[4/5]'}`}>
        <img src={p.images[0]} alt={tx(p.name)} loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="mono flex flex-wrap gap-0 text-[10px] font-bold uppercase tracking-[0.08em]">
            <span className="border-2 border-ink bg-white px-2 py-1 text-ink">{dealLabel(p.deal, t)}</span>
            {p.managed && <span className="-ml-0.5 border-2 border-ink bg-cardinal px-2 py-1 text-white">{t('Managed by REM', 'Менаџира REM')}</span>}
            {p.sample && <span className="-ml-0.5 border-2 border-ink bg-ink px-2 py-1 text-white">{t('Sample content', 'Пример')}</span>}
          </div>
          <SaveButton id={p.id} />
        </div>
        {index != null && (
          <span className="mono absolute bottom-0 left-0 border-t-2 border-r-2 border-ink bg-white px-2.5 py-1 text-[11px] font-bold">
            [{String(index + 1).padStart(2, '0')}]
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-5 p-5">
          <div className="min-w-0">
            <h3 data-fit className="text-[20px] leading-[1.1] font-extrabold tracking-[-0.03em] uppercase">
              <span className="link-u">{tx(p.name)}</span>
            </h3>
            <p className="mono mt-2 flex items-center gap-1.5 text-[12px] text-graphite">
              <MapPin size={13} strokeWidth={2} className="shrink-0" />
              <span className="truncate">{tx(p.location)}</span>
            </p>
          </div>
          <span className="grid size-10 shrink-0 place-items-center border-2 border-ink transition-colors duration-200 group-hover:bg-cardinal group-hover:text-white">
            <ArrowUpRight size={18} strokeWidth={2.25} className="transition-transform duration-300 group-hover:rotate-45" />
          </span>
        </div>
        {/* FIX (wrapping): "600 m²" and the price wrapped mid-value at 1024 and 320px. The area never breaks; the price stays
            on one line from sm (on the smallest phones it may take two lines rather than push the card wider). */}
        <div className="mt-auto grid grid-cols-[minmax(0,1fr)_fit-content(45%)] border-t-2 border-ink sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="mono flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-[12px] font-medium sm:gap-x-4 sm:px-5">
            <span className="flex items-center gap-1.5">
              <BedDouble size={15} strokeWidth={1.75} /> {p.beds}
            </span>
            <span className="flex items-center gap-1.5">
              <Bath size={15} strokeWidth={1.75} /> {p.baths}
            </span>
            <span className="flex items-center gap-1.5">
              <Maximize size={14} strokeWidth={1.75} /> <span className="whitespace-nowrap">{p.size} m²</span>
            </span>
          </div>
          <span className="flex items-center border-l-2 border-ink bg-ink px-4 py-3 text-right text-[14px] leading-tight font-extrabold text-white transition-colors duration-200 group-hover:bg-cardinal sm:whitespace-nowrap">
            {priceLabel(p, lang)}
            {p.sample && p.price != null && <span className="ml-0.5 text-[11px] text-white/70">*</span>}
          </span>
        </div>
      </div>
      <span className="sr-only">{t('View details', 'Погледни детали')}</span>
    </Link>
  )
}
