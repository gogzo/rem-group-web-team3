import { useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { TYPES } from '../data'
import { useSite } from '../lib/site'
import { useLang } from '../lib/i18n'
import { useNavigate } from '../lib/links'

export const BUDGETS = {
  sale: [100000, 200000, 300000, 500000],
  rent: [400, 600, 800, 1200],
}

export function Field({
  label,
  value,
  onChange,
  options,
  className = '',
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  className?: string
}) {
  return (
    <label className={`group relative block cursor-pointer ${className}`}>
      <span className="mono block text-[11px] font-bold uppercase tracking-[0.08em] text-graphite">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-0.5 min-h-11 w-full cursor-pointer appearance-none bg-transparent pr-6 text-[15px] font-extrabold text-ink uppercase tracking-[-0.01em] outline-none md:mt-1.5 md:min-h-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} strokeWidth={2.25} className="pointer-events-none absolute right-0 bottom-3.5 text-ink md:bottom-0.5 transition-transform duration-200 group-hover:translate-y-0.5" />
    </label>
  )
}

export default function SearchBar() {
  const { t, tx } = useLang()
  const AREAS = useSite().areas
  const [deal, setDeal] = useState<'sale' | 'rent'>('sale')
  const [area, setArea] = useState('')
  const [type, setType] = useState('')
  const [max, setMax] = useState('')
  const navigate = useNavigate()

  const go = () => {
    const q = new URLSearchParams({ deal })
    if (area) q.set('area', area)
    if (type) q.set('type', type)
    if (max) q.set('max', max)
    navigate(`/properties?${q}`)
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        go()
      }}
      className="border-2 border-ink bg-white shadow-[8px_8px_0_var(--color-ink)]"
      aria-label={t('Property search', 'Пребарување имоти')}
    >
      <div role="tablist" className="flex border-b-2 border-ink">
        {(['sale', 'rent'] as const).map((d) => (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={deal === d}
            onClick={() => {
              setDeal(d)
              setMax('')
            }}
            className={`relative cursor-pointer border-r-2 border-ink px-6 py-3.5 text-[13px] font-extrabold uppercase tracking-[0.06em] transition-colors duration-200 ${deal === d ? 'bg-ink text-white' : 'text-ink hover:bg-porcelain'}`}
          >
            {d === 'sale' ? t('Buy', 'Купи') : t('Rent', 'Изнајми')}
            {deal === d && <span className="slide-in absolute inset-x-0 bottom-0 h-1 bg-cardinal" />}
          </button>
        ))}
      </div>
      {/* FIX (cut-off values): from md up the three fields and the button shared one row, so on tablets and
          1024px laptops the values were cut ("СИТЕ ЛОКА", "БИЛО КОЈ Т"). Up to xl they now sit in a 2×2 grid;
          from xl (1280px) on, in one row as designed. */}
      <div className="grid gap-5 p-5 md:grid-cols-2 md:gap-0 md:p-0 xl:flex xl:items-stretch">
        <Field
          className="md:border-r-2 md:border-b-2 md:border-ink md:px-5 md:py-5 xl:flex-1 xl:border-b-0"
          label={t('Location', 'Локација')}
          value={area}
          onChange={setArea}
          options={[{ value: '', label: t('All locations', 'Сите локации') }, ...AREAS.map((a) => ({ value: a.value, label: tx(a.label) }))]}
        />
        <Field
          className="md:border-b-2 md:border-ink md:px-5 md:py-5 xl:flex-1 xl:border-r-2 xl:border-b-0"
          label={t('Property type', 'Тип на имот')}
          value={type}
          onChange={setType}
          options={[{ value: '', label: t('Any type', 'Било кој тип') }, ...TYPES.map((a) => ({ value: a.value, label: tx(a.label) }))]}
        />
        <Field
          className="md:border-r-2 md:border-ink md:px-5 md:py-5 xl:flex-1"
          label={t('Budget', 'Буџет')}
          value={max}
          onChange={setMax}
          options={[
            { value: '', label: t('Any budget', 'Било кој буџет') },
            ...BUDGETS[deal].map((b) => ({
              value: String(b),
              label: `${t('Up to', 'До')} €${b.toLocaleString('de-DE')}${deal === 'rent' ? t(' / mo', ' / мес') : ''}`,
            })),
          ]}
        />
        <div>
          <button
            type="submit"
            className="group/s flex h-13 w-full cursor-pointer items-center justify-center gap-2.5 border-2 border-ink bg-cardinal px-8 text-[14px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors duration-200 hover:bg-ink md:h-full md:border-0"
          >
            <Search size={18} strokeWidth={2.5} className="transition-transform duration-300 group-hover/s:scale-110 group-hover/s:-rotate-12" />
            {t('Search', 'Барај')}
          </button>
        </div>
      </div>
    </form>
  )
}
