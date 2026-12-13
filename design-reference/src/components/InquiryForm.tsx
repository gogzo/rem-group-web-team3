import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { AREAS, PROPERTIES, TYPES } from '../data'
import { useLang, type Tx } from '../lib/i18n'
import { Button } from './ui'

type FieldDef =
  | { k: string; type: 'text' | 'number' | 'date' | 'email' | 'tel'; label: Tx; placeholder?: Tx; half?: boolean }
  | { k: string; type: 'select'; label: Tx; options: { value: string; label: Tx }[]; half?: boolean }
  | { k: string; type: 'chips'; label: Tx; options: { value: string; label: Tx }[] }
  | { k: string; type: 'check'; label: Tx }

export type TopicId =
  | 'buy'
  | 'rent'
  | 'stay'
  | 'submit'
  | 'short-term'
  | 'long-term'
  | 'unoccupied'
  | 'buy-sell'
  | 'furnishing'
  | 'visualization'
  | 'cleaning'
  | 'rent-a-car'
  | 'property'

const loc: FieldDef = {
  k: 'area',
  type: 'select',
  half: true,
  label: { en: 'Location', mk: 'Локација' },
  options: [{ value: '', label: { en: 'Select location', mk: 'Изберете локација' } }, ...AREAS.map((a) => ({ value: a.value, label: a.label })), { value: 'other', label: { en: 'Other', mk: 'Друго' } }],
}
const ptype: FieldDef = {
  k: 'ptype',
  type: 'select',
  half: true,
  label: { en: 'Property type', mk: 'Тип на имот' },
  options: [{ value: '', label: { en: 'Select type', mk: 'Изберете тип' } }, ...TYPES.map((a) => ({ value: a.value, label: a.label })), { value: 'plot', label: { en: 'Plot / Land', mk: 'Плац / Земјиште' } }],
}
const size: FieldDef = { k: 'size', type: 'number', half: true, label: { en: 'Size (m²)', mk: 'Површина (m²)' }, placeholder: { en: 'e.g. 80', mk: 'пр. 80' } }
const abroad: FieldDef = { k: 'abroad', type: 'check', label: { en: 'I currently live abroad', mk: 'Моментално живеам во странство' } }
const furnished: FieldDef = {
  k: 'furnished',
  type: 'chips',
  label: { en: 'Is the property furnished?', mk: 'Дали имотот е опремен?' },
  options: [
    { value: 'yes', label: { en: 'Furnished', mk: 'Опремен' } },
    { value: 'partly', label: { en: 'Partly', mk: 'Делумно' } },
    { value: 'no', label: { en: 'Empty', mk: 'Празен' } },
  ],
}
const mgmt = [loc, ptype, size, furnished, abroad]

export const TOPICS: { id: TopicId; group: 'seek' | 'own'; label: Tx; fields: FieldDef[]; hint?: Tx }[] = [
  {
    id: 'buy',
    group: 'seek',
    label: { en: 'Buy a property', mk: 'Купување имот' },
    fields: [
      loc,
      ptype,
      { k: 'budget', type: 'number', half: true, label: { en: 'Max budget (€)', mk: 'Макс. буџет (€)' }, placeholder: { en: 'e.g. 200000', mk: 'пр. 200000' } },
      {
        k: 'beds',
        type: 'select',
        half: true,
        label: { en: 'Bedrooms', mk: 'Спални' },
        options: ['1', '2', '3', '4+'].map((v) => ({ value: v, label: { en: v, mk: v } })),
      },
    ],
  },
  {
    id: 'rent',
    group: 'seek',
    label: { en: 'Rent long-term', mk: 'Долгорочен закуп' },
    fields: [
      loc,
      { k: 'budget', type: 'number', half: true, label: { en: 'Monthly budget (€)', mk: 'Месечен буџет (€)' }, placeholder: { en: 'e.g. 600', mk: 'пр. 600' } },
      { k: 'movein', type: 'date', half: true, label: { en: 'Move-in date', mk: 'Датум на вселување' } },
      {
        k: 'duration',
        type: 'select',
        half: true,
        label: { en: 'Duration', mk: 'Времетраење' },
        options: [
          { value: '6', label: { en: '6 months', mk: '6 месеци' } },
          { value: '12', label: { en: '12 months', mk: '12 месеци' } },
          { value: '24', label: { en: '24+ months', mk: '24+ месеци' } },
        ],
      },
    ],
  },
  {
    id: 'stay',
    group: 'seek',
    label: { en: 'Short stay', mk: 'Краток престој' },
    fields: [
      { k: 'checkin', type: 'date', half: true, label: { en: 'Check-in', mk: 'Пријавување' } },
      { k: 'checkout', type: 'date', half: true, label: { en: 'Check-out', mk: 'Одјавување' } },
      { k: 'guests', type: 'number', half: true, label: { en: 'Guests', mk: 'Гости' }, placeholder: { en: '2', mk: '2' } },
      loc,
    ],
  },
  {
    id: 'submit',
    group: 'own',
    label: { en: 'Submit my property', mk: 'Пријави мој имот' },
    fields: [
      {
        k: 'goal',
        type: 'chips',
        label: { en: 'What would you like to do?', mk: 'Што сакате да направите?' },
        options: [
          { value: 'sell', label: { en: 'Sell', mk: 'Продадам' } },
          { value: 'rent', label: { en: 'Rent out', mk: 'Издадам' } },
          { value: 'manage', label: { en: 'Have it managed', mk: 'Да се менаџира' } },
          { value: 'unsure', label: { en: 'Not sure yet', mk: 'Сè уште не знам' } },
        ],
      },
      ...mgmt,
    ],
  },
  { id: 'short-term', group: 'own', label: { en: 'Short-term rental management', mk: 'Краткорочен закуп' }, fields: mgmt },
  {
    id: 'long-term',
    group: 'own',
    label: { en: 'Long-term rental management', mk: 'Долгорочен закуп' },
    fields: mgmt,
    hint: { en: 'Fixed fee: €50 per month.', mk: 'Фиксен износ: €50 месечно.' },
  },
  {
    id: 'unoccupied',
    group: 'own',
    label: { en: 'Unoccupied property care', mk: 'Грижа за ненаселен имот' },
    fields: [
      loc,
      ptype,
      {
        k: 'visits',
        type: 'chips',
        label: { en: 'Visit frequency', mk: 'Зачестеност на посети' },
        options: [
          { value: 'weekly', label: { en: 'Weekly', mk: 'Неделно' } },
          { value: 'biweekly', label: { en: 'Every two weeks', mk: 'На две недели' } },
          { value: 'monthly', label: { en: 'Monthly', mk: 'Месечно' } },
        ],
      },
      abroad,
    ],
  },
  {
    id: 'buy-sell',
    group: 'own',
    label: { en: 'Sell a property', mk: 'Продажба на имот' },
    fields: [loc, ptype, size, { k: 'expected', type: 'number', half: true, label: { en: 'Expected price (€, optional)', mk: 'Очекувана цена (€, опц.)' } }],
  },
  {
    id: 'furnishing',
    group: 'own',
    label: { en: 'Furnishing & renovation', mk: 'Опремување и реновирање' },
    fields: [
      {
        k: 'scope',
        type: 'chips',
        label: { en: 'Scope of work', mk: 'Обем на работа' },
        options: [
          { value: 'furnish', label: { en: 'Furnishing', mk: 'Опремување' } },
          { value: 'renovate', label: { en: 'Renovation', mk: 'Реновирање' } },
          { value: 'both', label: { en: 'Both', mk: 'Двете' } },
        ],
      },
      size,
      {
        k: 'timeline',
        type: 'select',
        half: true,
        label: { en: 'Timeline', mk: 'Рок' },
        options: [
          { value: 'asap', label: { en: 'As soon as possible', mk: 'Што побрзо' } },
          { value: '3m', label: { en: 'Within 3 months', mk: 'За 3 месеци' } },
          { value: 'flex', label: { en: 'Flexible', mk: 'Флексибилно' } },
        ],
      },
    ],
  },
  {
    id: 'visualization',
    group: 'own',
    label: { en: '3D visualization', mk: '3D визуелизација' },
    fields: [
      size,
      { k: 'rooms', type: 'number', half: true, label: { en: 'Rooms to visualize', mk: 'Простории за визуелизација' } },
      { k: 'plans', type: 'check', label: { en: 'I have floor plans available', mk: 'Имам основи на располагање' } },
    ],
  },
  {
    id: 'cleaning',
    group: 'own',
    label: { en: 'Professional cleaning', mk: 'Професионално чистење' },
    fields: [
      {
        k: 'ctype',
        type: 'chips',
        label: { en: 'Cleaning type', mk: 'Тип на чистење' },
        options: [
          { value: 'regular', label: { en: 'Regular', mk: 'Редовно' } },
          { value: 'deep', label: { en: 'Deep', mk: 'Длабинско' } },
          { value: 'move', label: { en: 'Move-in / out', mk: 'Вселување / иселување' } },
          { value: 'reno', label: { en: 'Post-renovation', mk: 'По реновирање' } },
        ],
      },
      size,
      { k: 'date', type: 'date', half: true, label: { en: 'Preferred date', mk: 'Посакуван датум' } },
    ],
  },
  {
    id: 'rent-a-car',
    group: 'own',
    label: { en: 'Rent a car (waitlist)', mk: 'Возило (листа на чекање)' },
    fields: [],
    hint: { en: 'Coming soon. Leave your details and we will let you know when it launches.', mk: 'Наскоро. Оставете податоци и ќе ве известиме.' },
  },
]

const inputCls =
  'mt-2 h-12 w-full border-2 border-ink bg-white px-4 text-[15px] font-medium text-ink outline-none transition-[box-shadow,transform] duration-200 placeholder:text-graphite/70 focus:-translate-x-0.5 focus:-translate-y-0.5 focus:shadow-[4px_4px_0_var(--color-cardinal)]'

function Lbl({ children, req }: { children: ReactNode; req?: boolean }) {
  return (
    <span className="mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
      {children}
      {req && <span className="text-cardinal"> *</span>}
    </span>
  )
}

export default function InquiryForm({
  initialTopic = 'buy',
  propertyId,
  compact,
  showTopics = true,
}: {
  initialTopic?: TopicId
  propertyId?: string
  compact?: boolean
  showTopics?: boolean
}) {
  const { t, tx } = useLang()
  const [topic, setTopic] = useState<TopicId>(propertyId ? 'property' : initialTopic)
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!propertyId) setTopic(initialTopic)
  }, [initialTopic, propertyId])

  const property = PROPERTIES.find((p) => p.id === propertyId)
  const def = useMemo(() => TOPICS.find((x) => x.id === topic), [topic])
  const set = (k: string, v: string) => {
    setValues((s) => ({ ...s, [k]: v }))
    setErrors((e) => ({ ...e, [k]: false }))
  }

  const submit = () => {
    const e: Record<string, boolean> = {}
    if (!values.name?.trim()) e.name = true
    if (!/^\S+@\S+\.\S+$/.test(values.email ?? '')) e.email = true
    setErrors(e)
    if (Object.keys(e).length === 0) setSent(true)
  }

  if (sent)
    return (
      <div className="fade-in border-2 border-ink bg-porcelain p-8 shadow-[8px_8px_0_var(--color-cardinal)] md:p-10" role="status">
        <span className="grid size-12 place-items-center border-2 border-ink bg-cardinal text-white">
          <Check size={22} strokeWidth={2} />
        </span>
        <h3 className="display mt-6 text-[36px]">
          {t('Thank you', 'Ви благодариме')}, {values.name?.split(' ')[0]}.
        </h3>
        <p className="mt-3 max-w-md text-[16px] leading-relaxed text-graphite">
          {t(
            'Your inquiry has been received. A dedicated REM contact will get back to you within one business day.',
            'Вашето барање е примено. Посветена контакт-личност од REM ќе ви одговори во рок од еден работен ден.',
          )}
        </p>
        <p className="mt-6 text-[13px] text-graphite">
          {t('Topic', 'Тема')}: <strong className="text-ink">{property ? tx(property.name) : def && tx(def.label)}</strong>
        </p>
        <p className="mt-1 text-[12px] text-graphite/80">{t('Prototype: no data was sent.', 'Прототип: податоците не се испратени.')}</p>
        <Button
          variant="outline"
          className="mt-8"
          onClick={() => {
            setSent(false)
            setValues({})
          }}
        >
          {t('Send another inquiry', 'Испрати ново барање')}
        </Button>
      </div>
    )

  const fields = def?.fields ?? []

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="space-y-8"
    >
      {showTopics && !propertyId && (
        <fieldset>
          <legend className="mb-4">
            <Lbl>{t('How can we help?', 'Како можеме да помогнеме?')}</Lbl>
          </legend>
          {(['seek', 'own'] as const).map((g) => (
            <div key={g} className="mb-4">
              <p className="mono mb-2.5 text-[12px] font-bold uppercase text-graphite">
                {g === 'seek' ? t("I'm looking for a property", 'Барам имот') : t('I own a property', 'Поседувам имот')}
              </p>
              <div className="flex flex-wrap gap-2">
                {TOPICS.filter((x) => x.group === g).map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    aria-pressed={topic === x.id}
                    onClick={() => setTopic(x.id)}
                    className={`cursor-pointer border-2 border-ink px-3.5 py-2 text-[13px] font-bold transition-[background-color,color,transform,box-shadow] duration-200 ${
                      topic === x.id ? 'bg-ink text-white shadow-[3px_3px_0_var(--color-cardinal)] -translate-x-0.5 -translate-y-0.5' : 'bg-white text-ink hover:bg-porcelain'
                    }`}
                  >
                    {tx(x.label)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
      )}

      {property && (
        <div className="flex items-center gap-4 border-2 border-ink bg-porcelain p-3">
          <img src={property.images[0]} alt="" className="size-14 border-2 border-ink object-cover" />
          <div>
            <p className="text-[12px] text-graphite">{t('Inquiry about', 'Барање за')}</p>
            <p className="text-[15px] font-extrabold uppercase leading-tight">{tx(property.name)}</p>
          </div>
        </div>
      )}

      {def?.hint && (
        <p className="flex items-center gap-2 border-2 border-ink bg-cardinal px-4 py-3 text-[14px] font-bold text-white">{tx(def.hint)}</p>
      )}

      {fields.length > 0 && (
        <div key={topic} className="slide-in grid grid-cols-2 gap-x-4 gap-y-6">
          {fields.map((f) => {
            if (f.type === 'chips')
              return (
                <div key={f.k} className="col-span-2">
                  <Lbl>{tx(f.label)}</Lbl>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {f.options.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        aria-pressed={values[f.k] === o.value}
                        onClick={() => set(f.k, o.value)}
                        className={`cursor-pointer border-2 border-ink px-4 py-2 text-[14px] font-semibold transition-colors duration-200 ${
                          values[f.k] === o.value ? 'bg-cardinal text-white' : 'bg-white hover:bg-porcelain'
                        }`}
                      >
                        {tx(o.label)}
                      </button>
                    ))}
                  </div>
                </div>
              )
            if (f.type === 'check')
              return (
                <label key={f.k} className="col-span-2 flex cursor-pointer items-center gap-3 text-[15px]">
                  <span
                    className={`grid size-5 place-items-center border-2 border-ink transition-colors ${values[f.k] === '1' ? 'bg-cardinal text-white' : 'bg-white'}`}
                  >
                    {values[f.k] === '1' && <Check size={14} strokeWidth={2.5} />}
                  </span>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={values[f.k] === '1'}
                    onChange={(e) => set(f.k, e.target.checked ? '1' : '')}
                  />
                  {tx(f.label)}
                </label>
              )
            const span = f.half && !compact ? 'col-span-2 sm:col-span-1' : 'col-span-2'
            if (f.type === 'select')
              return (
                <label key={f.k} className={`relative block ${span}`}>
                  <Lbl>{tx(f.label)}</Lbl>
                  <select value={values[f.k] ?? ''} onChange={(e) => set(f.k, e.target.value)} className={`${inputCls} cursor-pointer appearance-none pr-10`}>
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {tx(o.label)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-4 bottom-4 text-graphite" />
                </label>
              )
            return (
              <label key={f.k} className={`block ${span}`}>
                <Lbl>{tx(f.label)}</Lbl>
                <input
                  type={f.type}
                  value={values[f.k] ?? ''}
                  placeholder={f.placeholder ? tx(f.placeholder) : undefined}
                  onChange={(e) => set(f.k, e.target.value)}
                  className={inputCls}
                />
              </label>
            )
          })}
        </div>
      )}

      <div className="grid grid-cols-2 gap-x-4 gap-y-6 border-t-2 border-ink pt-8">
        <label className={`block ${compact ? 'col-span-2' : 'col-span-2 sm:col-span-1'}`}>
          <Lbl req>{t('Full name', 'Име и презиме')}</Lbl>
          <input
            value={values.name ?? ''}
            onChange={(e) => set('name', e.target.value)}
            aria-invalid={errors.name}
            className={`${inputCls} ${errors.name ? 'border-cardinal' : ''}`}
            autoComplete="name"
          />
          {errors.name && <span className="mt-1.5 block text-[13px] text-cardinal">{t('Please enter your name.', 'Внесете име.')}</span>}
        </label>
        <label className={`block ${compact ? 'col-span-2' : 'col-span-2 sm:col-span-1'}`}>
          <Lbl req>{t('Email', 'Е-пошта')}</Lbl>
          <input
            type="email"
            value={values.email ?? ''}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={errors.email}
            className={`${inputCls} ${errors.email ? 'border-cardinal' : ''}`}
            autoComplete="email"
          />
          {errors.email && <span className="mt-1.5 block text-[13px] text-cardinal">{t('Please enter a valid email.', 'Внесете валидна е-пошта.')}</span>}
        </label>
        <label className="col-span-2 block">
          <Lbl>{t('Phone / WhatsApp / Viber', 'Телефон / WhatsApp / Viber')}</Lbl>
          <input type="tel" value={values.phone ?? ''} onChange={(e) => set('phone', e.target.value)} className={inputCls} autoComplete="tel" />
        </label>
        <label className="col-span-2 block">
          <Lbl>{t('Message', 'Порака')}</Lbl>
          <textarea
            rows={compact ? 3 : 4}
            value={values.message ?? ''}
            onChange={(e) => set('message', e.target.value)}
            placeholder={property ? t("I'd like to arrange a viewing.", 'Би сакал/а да закажам разгледување.') : t('Tell us a little more', 'Кажете ни нешто повеќе')}
            className={`${inputCls} h-auto py-3`}
          />
        </label>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-graphite">{t('We reply within one business day.', 'Одговараме во рок од еден работен ден.')}</p>
        <Button type="submit" arrow className={compact ? 'w-full' : ''}>
          {property ? t('Request a viewing', 'Закажи разгледување') : t('Send inquiry', 'Испрати барање')}
        </Button>
      </div>
    </form>
  )
}
