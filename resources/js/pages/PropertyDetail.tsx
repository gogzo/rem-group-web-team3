import { useState } from 'react'
import { ArrowLeft, ArrowRight, Bath, BedDouble, Building, Check, ChevronLeft, ChevronRight, Maximize, MapPin, Phone } from 'lucide-react'
import InquiryForm from '../components/InquiryForm'
import PropertyCard, { SaveButton, dealLabel } from '../components/PropertyCard'
import { Button, Eyebrow, Reveal, SampleTag } from '../components/ui'
import { TYPES, priceLabel, type Property, type PropertySummary } from '../data'
import { useLang } from '../lib/i18n'
import { Link } from '../lib/links'
import { useContact } from '../lib/site'

export default function PropertyDetail({
  property: p,
  prevId,
  nextId,
  similar,
}: {
  property?: Property
  prevId: string
  nextId: string
  similar: PropertySummary[]
}) {
  const { t, tx, lang } = useLang()
  const CONTACT = useContact()
  const [img, setImg] = useState(0)

  if (!p)
    return (
      <section className="container-rem pt-44 pb-32">
        <h1 className="display text-[56px]">{t('Property not found', 'Имотот не е пронајден')}</h1>
        <Button to="/properties" className="mt-8" arrow>
          {t('Back to properties', 'Назад кон имоти')}
        </Button>
      </section>
    )

  const n = p.images.length
  const specs = [
    { icon: BedDouble, label: t('Bedrooms', 'Спални'), value: p.beds },
    { icon: Bath, label: t('Bathrooms', 'Бањи'), value: p.baths },
    // FIX: "250 / M²" wrapped onto two lines and the uppercase box turned m² into M². Non-breaking space, unit kept lowercase.
    { icon: Maximize, label: t('Area', 'Површина'), value: <>{p.size} <span className="normal-case">m²</span></> },
    { icon: Building, label: t('Type', 'Тип'), value: tx(TYPES.find((x) => x.value === p.type)!.label) },
  ]

  return (
    <>
      <section className="border-t-2 border-ink bg-white pt-28 md:pt-32">
        <div className="container-rem">
          <div className="flex items-center justify-between gap-4 text-[14px]">
            <Link to="/properties" className="mono link-u flex min-h-11 items-center gap-2 text-[12px] font-bold uppercase md:min-h-0">
              <ArrowLeft size={16} /> {t('All properties', 'Сите имоти')}
            </Link>
            <div className="flex items-center gap-2">
              <Link to={`/property/${prevId}`} aria-label={t('Previous property', 'Претходен имот')} className="grid size-11 place-items-center border-2 border-ink transition-colors duration-200 hover:bg-ink hover:text-white">
                <ChevronLeft size={18} />
              </Link>
              <Link to={`/property/${nextId}`} aria-label={t('Next property', 'Следен имот')} className="grid size-11 place-items-center border-2 border-ink transition-colors duration-200 hover:bg-ink hover:text-white">
                <ChevronRight size={18} />
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-4xl">
              <div className="mono flex flex-wrap items-center text-[11px] font-bold uppercase">
                <span className="border-2 border-ink bg-ink px-2.5 py-1 text-white">{dealLabel(p.deal, t)}</span>
                {p.managed && (
                  <span className="-ml-0.5 border-2 border-ink bg-cardinal px-2.5 py-1 text-white">
                    {t('Managed by REM', 'Менаџира REM')}
                  </span>
                )}
                {p.sample && <SampleTag className="-ml-0.5 border-ink bg-white text-ink" label={t('Sample content', 'Пример')} />}
              </div>
              <h1 className="display mt-6 text-[38px] md:text-[72px]">{tx(p.name)}</h1>
              <p className="mono mt-5 flex items-center gap-2 text-[13px] text-graphite">
                <MapPin size={17} strokeWidth={1.6} /> {tx(p.location)}
              </p>
            </div>
            <div className="flex items-stretch border-2 border-ink lg:shrink-0">
              <div className="bg-ink px-5 py-3 text-right text-white">
                <p className="mono text-[11px] font-bold uppercase text-white/70">{t('Price', 'Цена')}</p>
                <p className="text-[26px] font-extrabold tracking-[-0.03em] lg:whitespace-nowrap">
                  {priceLabel(p, lang)}
                  {p.sample && p.price != null && <span className="text-[14px] text-white/70"> *</span>}
                </p>
              </div>
              <SaveButton id={p.id} className="h-auto! w-16! border-y-0! border-r-0!" />
            </div>
          </div>

          {/* Gallery */}
          <div className="mt-10 grid gap-3 lg:grid-cols-12">
            <div className="relative overflow-hidden border-2 border-ink bg-porcelain lg:col-span-9">
              <img key={img} src={p.images[img]} alt={`${tx(p.name)} ${img + 1}`} className="fade-in aspect-[16/10] w-full object-cover" />
              <div className="absolute right-4 bottom-4 flex items-center gap-2">
                <span className="mono border-2 border-ink bg-white px-3 py-2 text-[12px] font-bold tabular-nums">
                  {img + 1} / {n}
                </span>
                <button type="button" onClick={() => setImg((img - 1 + n) % n)} aria-label={t('Previous image', 'Претходна слика')} className="grid size-10 cursor-pointer place-items-center border-2 border-ink bg-white transition-colors duration-200 hover:bg-cardinal hover:text-white">
                  <ArrowLeft size={17} />
                </button>
                <button type="button" onClick={() => setImg((img + 1) % n)} aria-label={t('Next image', 'Следна слика')} className="grid size-10 cursor-pointer place-items-center border-2 border-ink bg-white transition-colors duration-200 hover:bg-cardinal hover:text-white">
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3 lg:col-span-3 lg:grid-cols-1 lg:grid-rows-4">
              {p.images.slice(0, 4).map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setImg(i)}
                  aria-label={`${t('Show image', 'Прикажи слика')} ${i + 1}`}
                  className={`relative cursor-pointer overflow-hidden border-2 transition-all duration-200 ${img === i ? 'border-cardinal shadow-[4px_4px_0_var(--color-cardinal)]' : 'border-ink opacity-60 grayscale hover:opacity-100 hover:grayscale-0'}`}
                >
                  {/* FIX (gallery): the thumbnails' own heights made the row taller than the 16:10 main photo, leaving a grey gap.
                      From lg they fill their quarter of the photo's height instead. */}
                  <img src={src} alt="" className="aspect-[4/3] h-full w-full object-cover lg:absolute lg:inset-0 lg:aspect-auto" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t-2 border-ink bg-white py-16 md:py-24">
        <div className="container-rem grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-7">
            <div data-fit-group className="grid grid-cols-2 gap-[2px] overflow-hidden border-2 border-ink bg-ink md:grid-cols-4">
              {specs.map((s) => (
                <div key={s.label} className="group bg-white p-6 transition-colors duration-200 hover:bg-ink hover:text-white">
                  <s.icon size={22} strokeWidth={1.75} />
                  <p data-fit className="mt-6 text-[28px] font-extrabold tracking-[-0.03em] uppercase">{s.value}</p>
                  <p className="mono mt-1 text-[11px] font-bold uppercase text-graphite group-hover:text-white/70">{s.label}</p>
                </div>
              ))}
            </div>

            <Reveal className="mt-16">
              <Eyebrow>{t('About this property', 'За имотот')}</Eyebrow>
              <p className="mt-6 border-l-4 border-cardinal pl-6 text-[21px] leading-[1.5] font-semibold tracking-[-0.015em] md:text-[25px]">{tx(p.description)}</p>
            </Reveal>

            <Reveal className="mt-16">
              <Eyebrow>{t('Amenities', 'Погодности')}</Eyebrow>
              <ul className="mt-6 grid grid-cols-1 border-2 border-b-0 border-ink sm:grid-cols-2">
                {p.amenities.map((a) => (
                  <li key={a.en} className="flex items-center gap-3 border-b-2 border-ink px-4 py-4 text-[15px] font-semibold odd:sm:border-r-2">
                    <span className="grid size-6 shrink-0 place-items-center bg-cardinal text-white"><Check size={14} strokeWidth={3} /></span> {tx(a)}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="mt-16">
              <Eyebrow>{t('Specifications', 'Спецификации')}</Eyebrow>
              <dl className="mt-6 grid grid-cols-2 border-2 border-ink text-[15px] [&>*]:border-b-2 [&>*]:border-ink [&>*]:px-4 [&>*]:py-3 [&>dd]:border-l-2 [&>*:nth-last-child(-n+2)]:border-b-0">
                <dt className="text-graphite">{t('Listing type', 'Тип на оглас')}</dt>
                <dd className="font-semibold">{dealLabel(p.deal, t)}</dd>
                <dt className="text-graphite">{t('Location', 'Локација')}</dt>
                <dd className="font-semibold">{tx(p.location).split('·')[0]}</dd>
                {p.floor && (
                  <>
                    <dt className="text-graphite">{t('Floor', 'Кат')}</dt>
                    <dd className="font-semibold">{p.floor}</dd>
                  </>
                )}
                {p.year && (
                  <>
                    <dt className="text-graphite">{t('Year built', 'Година на изградба')}</dt>
                    <dd className="font-semibold">{p.year}</dd>
                  </>
                )}
                <dt className="text-graphite">{t('Management', 'Менаџирање')}</dt>
                <dd className="font-semibold">{p.managed ? t('Managed by REM', 'Менаџира REM') : t('Available on request', 'Достапно на барање')}</dd>
                <dt className="text-graphite">{t('Reference', 'Референца')}</dt>
                <dd className="font-semibold uppercase">{p.reference}</dd>
              </dl>
            </Reveal>
          </div>

          <aside className="col-span-12 lg:col-span-4 lg:col-start-9">
            <div className="border-2 border-ink bg-white p-6 shadow-[8px_8px_0_var(--color-ink)] md:p-8 lg:sticky lg:top-28">
              <p className="display text-[30px]">{t('Interested in this property?', 'Заинтересирани сте?')}</p>
              <p className="mt-2 text-[14px] text-graphite">{t('Arrange a viewing or ask a question.', 'Закажете разгледување или поставете прашање.')}</p>
              <div className="mt-6">
                <InquiryForm property={p} compact />
              </div>
              {p.externalUrl && (
                <Button variant="outline" href={p.externalUrl} className="mt-6 w-full" arrow>
                  {t('Book on Airbnb', 'Резервирај на Airbnb')}
                </Button>
              )}
              <a href={CONTACT.phoneHref} className="mono mt-6 flex items-center justify-center gap-2 border-t-2 border-ink pt-6 text-[14px] font-bold hover:text-cardinal">
                <Phone size={16} /> {CONTACT.phone}
              </a>
            </div>
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="border-t-2 border-ink bg-porcelain py-20 md:py-28">
          <div className="container-rem">
            <div className="flex items-end justify-between gap-6">
              <h2 className="display text-[36px] md:text-[64px]">{t('Similar properties', 'Слични имоти')}</h2>
              <Button to={`/properties?deal=${p.deal}`} variant="outline" arrow className="max-md:hidden">
                {t('View all', 'Сите')}
              </Button>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => (
                <PropertyCard key={s.id} p={s} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
