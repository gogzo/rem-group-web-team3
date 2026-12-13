import { useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  BedDouble,
  Building2,
  CalendarDays,
  Globe2,
  HandCoins,
  KeyRound,
  MessagesSquare,
  Sofa,
  Sparkles,
  UserRound,
  Wrench,
} from 'lucide-react'
import Faq from '../components/Faq'
import PropertyCard from '../components/PropertyCard'
import SearchBar from '../components/SearchBar'
import { Button, Dot, Eyebrow, Icon, Reveal, SegmentTabs, useParallax } from '../components/ui'
import { usePage } from '@inertiajs/react'
import { DEALS, type Deal, type ServiceSlug } from '../data'
import { useServiceBySlug, useServices } from '../lib/site'
import type { DealCounts, PropertySummary, Review } from '../types/models'

type HomeProps = { properties: PropertySummary[]; dealCounts: DealCounts; reviews: Review[] }
import { useLang } from '../lib/i18n'
import { Link } from '../lib/links'

function Hero() {
  const { t } = useLang()
  const imgRef = useParallax<HTMLDivElement>(0.08)
  const blockRef = useParallax<HTMLDivElement>(-0.06)
  const services = [
    t('Sales', 'Продажба'),
    t('Rentals', 'Издавање'),
    t('Management', 'Менаџирање'),
    t('Furnishing', 'Опремување'),
    t('3D Visualization', '3D Визуелизација'),
    t('Cleaning', 'Чистење'),
  ]
  return (
    <section className="relative bg-white pt-20">
      <div className="container-rem pt-10 md:pt-14">
        <Reveal>
          <div className="mono flex items-center justify-between gap-6 border-y-2 border-ink py-2.5 text-[11px] font-bold uppercase md:text-[12px]">
            <span className="flex items-center gap-2.5">
              <span className="size-2.5 bg-cardinal" />
              {t('REM Real Estate · Skopje, MK', 'REM Недвижности · Скопје, МК')}
            </span>
            <span className="hidden md:block">{t('Sales / Rentals / Management / Care', 'Продажба / Издавање / Менаџирање / Грижа')}</span>
            <span>360°</span>
          </div>
          <h1 className="display mt-6 text-[clamp(34px,9.4vw,144px)] md:mt-8">
            <span className="block">{t('Real Estate.', 'Недвижности.')}</span>
            <span className="flex items-center gap-[0.18em]">
              <span className="outline-text-ink">{t('Beyond', 'Над')}</span>
              <span className="mb-[0.08em] hidden h-[0.62em] flex-1 bg-cardinal sm:block" aria-hidden />
            </span>
            <span className="block">
              {t('Expectations', 'Очекувањата')}
              <Dot />
            </span>
          </h1>
        </Reveal>

        <div className="grid-12 mt-10 gap-y-10 border-t-2 border-ink pt-10 lg:mt-14">
          <Reveal className="col-span-12 flex flex-col lg:col-span-4 lg:pr-6" delay={120}>
            <p className="border-l-4 border-cardinal pl-5 text-[18px] leading-relaxed font-medium text-ink md:text-[19px]">
              {t(
                'From finding your ideal property to managing every detail. One trusted partner for complete real estate solutions.',
                'Од наоѓање на идеалниот имот до грижа за секој детал. Еден доверлив партнер за целосни решенија за недвижности.',
              )}
            </p>
            {/* FIX (design overlap): flex-wrap, so a button that doesn't fit next to the other one goes to the next
                row instead of running under the hero image. */}
            <div className="mt-8 flex flex-col flex-wrap gap-4 sm:flex-row lg:flex-col xl:flex-row">
              <Button to="/properties" arrow>
                {t('Explore Properties', 'Истражи имоти')}
              </Button>
              <Button to="/management" variant="outline">
                {t('Manage My Property', 'Менаџирај мој имот')}
              </Button>
            </div>
            <div className="mt-auto hidden pt-12 lg:block">
              <p className="mono border-b-2 border-ink pb-2 text-[11px] font-bold uppercase">{t('One partner for', 'Еден партнер за')}</p>
              <ul className="grid grid-cols-2 text-[13px] font-extrabold uppercase">
                {services.map((s, i) => (
                  <li key={s} className={`flex min-w-0 items-center gap-2 border-b-2 border-ink py-2.5 text-[12px] xl:gap-2.5 xl:text-[13px] ${i % 2 === 0 ? 'border-r-2 pr-2' : 'pl-3'}`}>
                    <span className="mono text-[10px] text-cardinal tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal className="relative col-span-12 lg:col-span-8" delay={200}>
            <div ref={blockRef} className="absolute -top-4 -right-4 hidden h-3/4 w-2/5 bg-cardinal md:block" aria-hidden />
            <div className="relative overflow-hidden border-2 border-ink bg-ink">
              <div ref={imgRef} className="scale-[1.12]">
                <img
                  src="/images/hero.jpg"
                  alt={t('Contemporary villa with pool at dusk', 'Современа вила со базен во самрак')}
                  className="aspect-[4/3] w-full object-cover md:aspect-[16/10]"
                />
              </div>
              <span className="mono absolute top-0 left-0 border-r-2 border-b-2 border-ink bg-white px-3 py-1.5 text-[11px] font-bold uppercase">
                {t('Fig. 01 — Residence, Skopje', 'Сл. 01 — Резиденција, Скопје')}
              </span>
            </div>
            <div className="absolute -top-12 right-8 hidden size-32 md:block">
              <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 text-ink">
                <defs>
                  <path id="c" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                </defs>
                <rect x="1" y="1" width="98" height="98" fill="#fff" stroke="currentColor" strokeWidth="2" />
                <text fontSize="9.2" fontWeight="800" letterSpacing="2.6" fill="currentColor">
                  <textPath href="#c">{t('BUY · RENT · MANAGE · FURNISH · CARE · ', 'КУПИ · ИЗНАЈМИ · МЕНАЏИРАЈ · ОПРЕМИ · ')}</textPath>
                </text>
              </svg>
              <span className="absolute inset-0 m-auto grid size-14 place-items-center border-2 border-ink bg-cardinal text-[15px] font-extrabold text-white">
                360°
              </span>
            </div>
            {/* FIX (overlap): -12% pulled the search bar over the right half of the "Еден партнер за" list (it hid
                "Опремување" and "Чистење"); -5% still overlaps the photo's edge but clears the list. */}
            <div className="relative z-10 mt-6 lg:absolute lg:right-auto lg:-bottom-16 lg:-left-[5%] lg:mt-0 lg:w-[96%]">
              <SearchBar />
            </div>
          </Reveal>
        </div>
      </div>
      <div className="h-20 lg:h-36" />
      <Ticker />
    </section>
  )
}

function Ticker({ tone = 'ink', items: custom }: { tone?: 'ink' | 'red'; items?: string[] }) {
  const { tx, t } = useLang()
  const SERVICES = useServices()
  const items = custom ?? SERVICES.map((s) => tx(s.name) + (s.comingSoon ? ` (${t('soon', 'наскоро')})` : ''))
  return (
    <div className={`overflow-hidden border-y-2 border-ink py-4 ${tone === 'red' ? 'bg-cardinal' : 'bg-ink'} text-white`} aria-hidden>
      <div className="marquee">
        {[...items, ...items].map((s, i) => (
          <span key={i} className="flex items-center gap-8 pr-8 text-[18px] font-extrabold tracking-[-0.02em] whitespace-nowrap uppercase md:text-[24px]">
            {s}
            <span className={`size-3 rotate-45 ${tone === 'red' ? 'bg-ink' : 'bg-cardinal'}`} />
          </span>
        ))}
      </div>
    </div>
  )
}

function Journeys() {
  const { t } = useLang()
  const seek = [
    { icon: Building2, to: '/properties?deal=sale', label: t('Buy a home or investment', 'Купи дом или инвестиција') },
    { icon: KeyRound, to: '/properties?deal=rent', label: t('Rent long-term', 'Изнајми долгорочно') },
    { icon: BedDouble, to: '/properties?deal=short', label: t('Book a short-term stay', 'Резервирај краток престој') },
  ]
  const own = [
    { icon: ShieldIcon, to: '/management', label: t('Property management', 'Менаџирање со имот') },
    { icon: HandCoins, to: '/services/buy-sell', label: t('Selling', 'Продажба') },
    { icon: CalendarDays, to: '/services/short-term', label: t('Rental management', 'Менаџирање закуп') },
    { icon: Sofa, to: '/services/furnishing', label: t('Furnishing', 'Опремување') },
    { icon: Wrench, to: '/services/unoccupied', label: t('Maintenance', 'Одржување') },
  ]
  return (
    <section className="border-t-2 border-ink bg-white py-24 md:py-36">
      <div className="container-rem">
        <Reveal className="grid-12 gap-y-6">
          <div className="col-span-12 lg:col-span-7">
            <Eyebrow>{t('Two ways to start', 'Два начина за почеток')}</Eyebrow>
            <h2 className="display mt-6 text-[44px] md:text-[80px]">
              {t('Which describes you?', 'Што ве опишува вас?')}
            </h2>
          </div>
          <p className="col-span-12 self-end border-l-4 border-cardinal pl-5 text-[17px] leading-relaxed text-graphite lg:col-span-4 lg:col-start-9">
            {t(
              'Choose your path. Every journey leads to the same dedicated REM contact.',
              'Изберете пат. Секој пат води до истата посветена контакт-личност од REM.',
            )}
          </p>
        </Reveal>

        <div className="mt-16 grid gap-8 lg:grid-cols-2 lg:gap-0">
          <Reveal className="group relative flex flex-col overflow-hidden border-2 border-ink bg-porcelain">
            <div className="img-zoom relative aspect-[16/10] overflow-hidden border-b-2 border-ink">
              <img src="/images/living.jpg" alt="" className="h-full w-full object-cover" />
              <span className="mono absolute top-0 left-0 border-r-2 border-b-2 border-ink bg-white px-3 py-1.5 text-[11px] font-bold uppercase">
                [A] {t('Seekers', 'Барачи')}
              </span>
            </div>
            <div className="relative flex flex-1 flex-col p-8 md:p-12">
              <span className="display outline-text-ink pointer-events-none absolute -top-[0.62em] right-6 text-[140px] md:text-[200px]" aria-hidden>A</span>
              <h3 className="display relative text-[38px] md:text-[56px]">{t("I'm looking for a property", 'Барам имот')}<Dot /></h3>
              <ul className="mt-10 border-t-2 border-ink">
                {seek.map((s) => (
                  <li key={s.to}>
                    <Link to={s.to} className="group/row flex items-center gap-4 border-b-2 border-ink px-0 py-4 text-[16px] font-extrabold uppercase tracking-[-0.01em] transition-[background-color,color,padding] duration-200 hover:bg-ink hover:px-4 hover:text-white">
                      <s.icon size={20} strokeWidth={1.75} />
                      <span className="flex-1">{s.label}</span>
                      <ArrowUpRight size={20} strokeWidth={2.25} className="transition-transform duration-300 group-hover/row:rotate-45" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-10">
                <Button to="/properties" variant="dark" arrow>
                  {t('Find a Property', 'Пронајди имот')}
                </Button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120} className="group relative flex flex-col overflow-hidden border-2 border-ink bg-ink text-white lg:-ml-0.5 lg:mt-24 lg:shadow-[10px_10px_0_var(--color-cardinal)]">
            <div className="relative flex flex-1 flex-col p-8 md:p-12">
              <span className="display outline-text pointer-events-none absolute top-4 right-6 text-[140px] text-white/30 lg:text-[200px]" aria-hidden>B</span>
              <span className="mono relative w-fit border-2 border-white bg-cardinal px-3 py-1.5 text-[11px] font-bold uppercase">
                [B] {t('Owners', 'Сопственици')}
              </span>
              <h3 className="display relative mt-8 text-[38px] md:text-[56px]">{t('I own a property', 'Поседувам имот')}<span className="text-cardinal">.</span></h3>
              <ul className="relative mt-10 border-t-2 border-white/35">
                {own.map((s) => (
                  <li key={s.to}>
                    <Link to={s.to} className="group/row flex items-center gap-4 border-b-2 border-white/35 px-0 py-4 text-[16px] font-extrabold uppercase tracking-[-0.01em] transition-[background-color,color,padding] duration-200 hover:bg-cardinal hover:px-4">
                      <s.icon size={20} strokeWidth={1.75} />
                      <span className="flex-1">{s.label}</span>
                      <ArrowUpRight size={20} strokeWidth={2.25} className="transition-transform duration-300 group-hover/row:rotate-45" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <Button to="/management" arrow>
                  {t('Explore Owner Services', 'Услуги за сопственици')}
                </Button>
              </div>
            </div>
            <div className="img-zoom relative aspect-[16/9] overflow-hidden border-t-2 border-ink">
              <img src="/images/facade.jpg" alt="" className="h-full w-full object-cover object-[50%_30%]" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function ShieldIcon(p: { size?: number; strokeWidth?: number }) {
  return <Icon name="ShieldCheck" {...p} />
}

type BentoTone = 'image' | 'ink' | 'white' | 'red' | 'dashed'
function Bento({
  slug,
  tone,
  n,
  className = '',
  big,
  extra,
}: {
  slug: ServiceSlug
  tone: BentoTone
  n: number
  className?: string
  big?: boolean
  extra?: ReactNode
}) {
  const { tx, t } = useLang()
  const s = useServiceBySlug()(slug)
  if (!s) return null
  const dark = tone === 'image' || tone === 'ink' || tone === 'red'
  const toneCls = {
    image: 'bg-ink text-white',
    ink: 'bg-ink text-white lift-red',
    white: 'bg-white text-ink',
    red: 'bg-cardinal text-white',
    dashed: 'bg-porcelain text-ink',
  }[tone]
  return (
    <Link
      to={`/services/${slug}`}
      className={`lift group img-zoom relative flex min-h-[280px] flex-col overflow-hidden border-2 border-ink p-7 md:p-9 ${toneCls} ${className}`}
    >
      {tone === 'image' && (
        <>
          <img src={s.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-ink/55 transition-colors duration-500 group-hover:bg-ink/35" />
        </>
      )}
      {tone === 'dashed' && <span className="stripes absolute inset-0 text-ink/15" aria-hidden />}
      <span
        className={`mono absolute top-0 left-0 border-r-2 border-b-2 border-ink px-2.5 py-1 text-[11px] font-bold ${dark ? 'bg-white text-ink' : 'bg-ink text-white'}`}
      >
        [{String(n).padStart(2, '0')}/08]
      </span>
      <div className="relative flex items-start justify-end gap-4">
        <span className="mono flex items-center gap-0 text-[10px] font-bold uppercase">
          {s.core && <span className="border-2 border-ink bg-cardinal px-2.5 py-1 text-white">{t('Core service', 'Главна услуга')}</span>}
          {s.comingSoon && <span className="border-2 border-ink bg-white px-2.5 py-1 text-cardinal">{t('Coming soon', 'Наскоро')}</span>}
        </span>
        <span className={`grid size-12 shrink-0 place-items-center border-2 ${dark ? 'border-white' : 'border-ink'}`}>
          <Icon name={s.icon} size={22} />
        </span>
      </div>
      <div className="relative mt-auto pt-14">
        {extra}
        <h3 data-fit className={`font-extrabold tracking-[-0.04em] leading-[0.95] uppercase ${big ? 'text-[38px] md:text-[60px]' : 'text-[22px] md:text-[26px]'}`}>
          {tx(s.name)}
        </h3>
        <div className={`mt-5 flex items-end justify-between gap-6 border-t-2 pt-4 ${dark ? 'border-white/40' : 'border-ink'}`}>
          <p className={`max-w-md text-[15px] leading-relaxed ${dark ? 'text-white/85' : 'text-graphite'}`}>{tx(s.short)}</p>
          <span
            className={`grid size-11 shrink-0 place-items-center border-2 transition-colors duration-200 ${
              dark ? 'border-white bg-white text-ink group-hover:bg-cardinal group-hover:text-white' : 'border-ink bg-ink text-white group-hover:bg-cardinal'
            }`}
          >
            <ArrowUpRight size={18} strokeWidth={2.25} className="transition-transform duration-300 group-hover:rotate-45" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function Ecosystem() {
  const { t } = useLang()
  return (
    <section className="border-t-2 border-ink bg-porcelain py-24 md:py-36">
      <div className="container-rem">
        <Reveal className="grid-12 gap-y-6">
          <div className="col-span-12 lg:col-span-9">
            <Eyebrow>{t('The REM ecosystem · 08 services', 'REM екосистемот · 08 услуги')}</Eyebrow>
            <h2 className="display mt-6 text-[40px] md:text-[72px] xl:text-[92px]">
              {t('Everything Your Property Needs.', 'Сè што му треба на вашиот имот.')}{' '}
              {/* FIX (design overlap): a plain background fills the font's full ~1.2em letter height, but .display
                  lines are 0.86em apart, so it covered the line above. The ink band is now a one-line (0.92em) gradient
                  strip centred on the capitals. */}
              <span className="bg-[linear-gradient(var(--color-ink),var(--color-ink))] bg-[length:100%_0.92em] bg-center bg-no-repeat px-[0.1em] text-white [box-decoration-break:clone]">
                {t('Under One Roof.', 'Под еден покрив.')}
              </span>
            </h2>
          </div>
          <div className="col-span-12 self-end lg:col-span-3">
            <p className="border-l-4 border-cardinal pl-5 text-[16px] leading-relaxed text-graphite">
              {t(
                'Eight services, one point of contact. Property management sits at the centre of everything we do.',
                'Осум услуги, една контакт-точка. Менаџирањето со имоти е во центарот на сè што правиме.',
              )}
            </p>
            <Link to="/services" className="mono link-u mt-3 ml-6 inline-flex min-h-11 items-center gap-1.5 text-[12px] md:mt-5 md:min-h-0 font-bold uppercase text-cardinal">
              {t('All services', 'Сите услуги')} <ArrowUpRight size={15} strokeWidth={2.25} />
            </Link>
          </div>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12 lg:gap-5">
          <Reveal className="md:col-span-6 lg:col-span-7 lg:row-span-2">
            <Bento n={1} slug="short-term" tone="image" big className="h-full min-h-[460px] lg:min-h-[640px]" />
          </Reveal>
          <Reveal className="md:col-span-3 lg:col-span-5" delay={80}>
            <Bento
              n={2}
              slug="long-term"
              tone="red"
              className="h-full"
              extra={
                <p className="mb-4 text-[64px] font-extrabold tracking-[-0.06em] leading-none">
                  €50<span className="mono ml-2 text-[14px] font-bold tracking-normal">/ {t('month', 'месечно')}</span>
                </p>
              }
            />
          </Reveal>
          <Reveal className="md:col-span-3 lg:col-span-5" delay={160}>
            <Bento n={3} slug="unoccupied" tone="ink" className="h-full" />
          </Reveal>
          <Reveal className="md:col-span-3 lg:col-span-4">
            <Bento n={4} slug="buy-sell" tone="image" className="h-full min-h-[380px]" />
          </Reveal>
          <Reveal className="md:col-span-3 lg:col-span-4 2xl:col-span-5" delay={80}>
            <Bento n={5} slug="furnishing" tone="image" className="h-full min-h-[380px]" />
          </Reveal>
          {/* 4/5/3 columns left ~220px for the 3D card text below 2xl (one or two words a line): equal thirds until 2xl. */}
          <Reveal className="md:col-span-6 lg:col-span-4 2xl:col-span-3" delay={160}>
            <Bento n={6} slug="visualization" tone="white" className="h-full min-h-[380px]" />
          </Reveal>
          <Reveal className="md:col-span-4 lg:col-span-8">
            <Bento n={7} slug="cleaning" tone="white" className="h-full" />
          </Reveal>
          <Reveal className="md:col-span-2 lg:col-span-4" delay={80}>
            <Bento n={8} slug="rent-a-car" tone="dashed" className="h-full" />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

const LAYOUT = [
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-4',
]

function Featured() {
  const { t, tx } = useLang()
  const [deal, setDeal] = useState<Deal | 'all'>('all')
  // The server sends each tab's first 5 listings (PageController::homeProperties) and the full counts.
  const { properties: PROPERTIES, dealCounts } = usePage<HomeProps>().props
  const list = PROPERTIES.filter((p) => deal === 'all' || p.deal === deal).slice(0, 5)
  return (
    <section className="border-t-2 border-ink bg-white py-24 md:py-36">
      <div className="container-rem">
        {/* FIX (wrapping tabs): next to the heading the tabs wrapped (a staircase on phones, "Краток престој" alone at
            1366). They sit beside it only from xl, never shrink there, and scroll sideways on phones. */}
        <Reveal className="flex flex-col gap-10 border-b-2 border-ink pb-10 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 max-w-3xl">
            <Eyebrow>{t('Featured properties', 'Издвоени имоти')}</Eyebrow>
            <h2 className="display mt-6 text-[40px] md:text-[72px]">
              {t('Exceptional Spaces.', 'Исклучителни простори.')}
              <br />
              <span className="outline-text-ink">{t('Exceptional Opportunities.', 'Исклучителни можности.')}</span>
            </h2>
          </div>
          <div className="-mx-1 min-w-0 overflow-x-auto px-1 pb-1 xl:shrink-0">
          <SegmentTabs
            className="flex-nowrap!"
            label={t('Filter properties', 'Филтрирај имоти')}
            value={deal}
            onChange={setDeal}
            options={DEALS.map((d) => ({
              value: d.value,
              label: tx(d.label),
              count: dealCounts[d.value],
            }))}
          />
          </div>
        </Reveal>

        <div key={deal} className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          {list.map((p, i) => (
            <div key={p.id} className={`slide-in ${LAYOUT[i]}`} style={{ animationDelay: `${i * 70}ms` }}>
              <PropertyCard p={p} size={i < 2 ? 'lg' : 'md'} index={i} />
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t-2 border-ink pt-8 md:flex-row md:items-center">
          <p className="mono max-w-xl text-[12px] leading-relaxed text-graphite">
            {t(
              'Listings marked "Managed by REM" are taken from rem.mk; prices are available on request. Listings marked "Sample content" and prices with * are demonstration content.',
              'Огласите означени „Менаџира REM“ се од rem.mk; цените се на барање. Огласите означени „Пример“ и цените со * се демонстрациска содржина.',
            )}
          </p>
          <Button to="/properties" variant="outline" arrow>
            {t('View All Properties', 'Сите имоти')}
          </Button>
        </div>
      </div>
    </section>
  )
}

export function ManagementSignature() {
  const { t } = useLang()
  const imgRef = useParallax<HTMLDivElement>(0.07)
  const items = [
    { icon: HandCoins, title: t('Passive income opportunities', 'Можности за пасивен приход'), text: t('Your property earns while you get on with life.', 'Имотот заработува додека вие си го живеете животот.') },
    { icon: UserRound, title: t('Rental and guest management', 'Менаџирање закупци и гости'), text: t('Screening, contracts, check-ins and communication.', 'Проверка, договори, пријавувања и комуникација.') },
    { icon: Wrench, title: t('Property maintenance', 'Одржување на имотот'), text: t('Repairs and inspections with trusted contractors.', 'Поправки и инспекции со доверливи изведувачи.') },
    { icon: Sparkles, title: t('Cleaning and preparation', 'Чистење и подготовка'), text: t('Hotel-standard turnovers between every stay.', 'Подготовка по хотелски стандард меѓу престоите.') },
    { icon: MessagesSquare, title: t('Transparent communication', 'Транспарентна комуникација'), text: t('Regular reports, photos and one direct contact.', 'Редовни извештаи, фотографии и еден директен контакт.') },
    { icon: Globe2, title: t('Remote management for diaspora owners', 'Менаџирање од далечина за дијаспората'), text: t('Onboard remotely and stay informed from anywhere.', 'Вклучете се онлајн и бидете информирани од секаде.') },
  ]
  return (
    <section className="relative overflow-hidden border-t-2 border-ink bg-ink text-white">
      <div className="container-rem py-24 md:py-36">
        <Reveal>
          <Eyebrow light>{t('Signature service · Property management', 'Главна услуга · Менаџирање со имот')}</Eyebrow>
          <h2 className="display mt-8 text-[clamp(30px,8.4vw,124px)]">
            <span className="block">{t('Your Property.', 'Вашиот имот.')}</span>
            {/* FIX (design overlap): same as "Under One Roof." in Ecosystem. A plain red background filled the font's
                full letter height (~1.2em) while .display lines are 0.86em apart, so each red line covered half of
                the line above ("Вашиот имот." and "Наша"). The band is now a strip one line (0.92em) tall, centred on the capitals. */}
            <span className="bg-[linear-gradient(var(--color-cardinal),var(--color-cardinal))] bg-[length:100%_0.92em] bg-center bg-no-repeat px-[0.08em] [box-decoration-break:clone]">
              {t('Our Responsibility.', 'Наша одговорност.')}
            </span>
          </h2>
        </Reveal>
        <div className="grid-12 mt-14 gap-y-14 md:mt-20">
          <Reveal className="col-span-12 flex flex-col lg:col-span-6" delay={100}>
            <p className="max-w-xl border-l-4 border-cardinal pl-6 text-[20px] leading-relaxed font-medium text-white md:text-[22px]">
              {t(
                'Enjoy the benefits of property ownership without the daily responsibilities. REM takes care of every detail.',
                'Уживајте во предностите на сопственоста без секојдневните обврски. REM се грижи за секој детал.',
              )}
            </p>
            {/* FIX (design overlap): flex-wrap, so the second button wraps instead of running under the image. */}
            <div className="mt-10 flex flex-col flex-wrap gap-4 sm:flex-row">
              <Button to="/contact?service=short-term" arrow className="h-15 px-8 text-[14px]">
                {t('Let Us Manage Your Property', 'Препуштете ни го имотот')}
              </Button>
              <Button to="/management" variant="outline-light" className="h-15 px-8 text-[14px]">
                {t('How management works', 'Како функционира')}
              </Button>
            </div>
            <div className="mono mt-auto hidden w-fit border-2 border-white px-4 py-3 pt-3 text-[12px] font-bold uppercase lg:mt-16 lg:block">
              <span className="text-cardinal">■</span> {t('Managed. Maintained. Ready.', 'Менаџиран. Одржуван. Подготвен.')}
            </div>
          </Reveal>
          <Reveal className="relative col-span-12 lg:col-span-6" delay={150}>
            <div className="absolute -top-5 -left-5 h-2/3 w-1/2 bg-cardinal" aria-hidden />
            <div className="relative overflow-hidden border-2 border-white">
              <div ref={imgRef} className="scale-[1.12]">
                <img src="/images/dark.jpg" alt={t('Managed penthouse interior', 'Ентериер на менаџиран пентхаус')} className="aspect-[4/3] w-full object-cover" />
              </div>
              <span className="mono absolute right-0 bottom-0 border-t-2 border-l-2 border-white bg-ink px-3 py-1.5 text-[11px] font-bold uppercase">
                {t('Fig. 02 — Managed by REM', 'Сл. 02 — Менаџира REM')}
              </span>
            </div>
          </Reveal>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-[2px] border-2 border-white bg-white md:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <Reveal key={i} delay={(i % 3) * 90} className="group bg-ink p-8 transition-colors duration-300 hover:bg-cardinal md:p-10">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center border-2 border-white transition-colors duration-300 group-hover:bg-white group-hover:text-ink">
                  <it.icon size={22} strokeWidth={1.75} />
                </span>
                <span className="mono text-[12px] font-bold tabular-nums text-cardinal transition-colors group-hover:text-white">[{String(i + 1).padStart(2, '0')}]</span>
              </div>
              <h3 data-fit className="mt-10 text-[21px] leading-[1.05] font-extrabold tracking-[-0.02em] uppercase md:text-[24px]">{it.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/75 group-hover:text-white">{it.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
      <Ticker
        tone="red"
        items={[
          t('Passive income', 'Пасивен приход'),
          t('Guest management', 'Менаџирање гости'),
          t('Maintenance', 'Одржување'),
          t('Cleaning', 'Чистење'),
          t('Transparent reporting', 'Транспарентни извештаи'),
          t('Diaspora-friendly', 'За дијаспората'),
        ]}
      />
    </section>
  )
}

export function HowItWorks({ tone = 'white' }: { tone?: 'white' | 'porcelain' }) {
  const { t } = useLang()
  const steps = [
    { title: t('Tell Us What You Need', 'Кажете ни што ви треба'), text: t('A short call or message about your property and your goals.', 'Краток разговор или порака за вашиот имот и цели.') },
    { title: t('We Create Your Property Plan', 'Креираме план за имотот'), text: t('A clear proposal covering scope, timing and costs.', 'Јасна понуда со обем, рокови и трошоци.') },
    { title: t('We Handle Every Detail', 'Се грижиме за секој детал'), text: t('Our team coordinates people, works and paperwork.', 'Нашиот тим ги координира луѓето, работите и документите.') },
    { title: t('You Enjoy Peace of Mind', 'Вие уживате во мирот'), text: t('Regular updates. One contact. No surprises.', 'Редовни новости. Еден контакт. Без изненадувања.') },
  ]
  return (
    <section className={`${tone === 'porcelain' ? 'bg-porcelain' : 'bg-white'} border-t-2 border-ink py-24 md:py-36`}>
      <div className="container-rem">
        <Reveal className="grid-12 gap-y-6">
          <div className="col-span-12 lg:col-span-8">
            <Eyebrow>{t('How it works', 'Како функционира')}</Eyebrow>
            <h2 className="display mt-6 text-[40px] md:text-[72px]">
              {/* FIX (orphan): the forced break left "ДО" alone on a line on 768-1279px screens; it applies from xl. */}
              {t('Four steps to', 'Четири чекори до')} <br className="hidden xl:block" />
              {t('a carefree property', 'безгрижен имот')}
              <Dot />
            </h2>
          </div>
        </Reveal>
        <ol className="mt-16 grid border-2 border-ink md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal
              as="li"
              key={i}
              delay={i * 110}
              // FIX (half diamonds): each card is its own layer (scroll reveal), so the next card covered the right half
              // of the diamond on this card's edge. Earlier cards now sit above later ones.
              className={`group relative flex flex-col bg-white p-7 transition-colors duration-300 hover:bg-ink hover:text-white md:p-8 ${['lg:z-30', 'lg:z-20', 'lg:z-10', ''][i] ?? ''} ${i > 0 ? 'border-t-2 border-ink md:border-t-0' : ''} ${i % 2 === 1 ? 'md:border-l-2' : ''} ${i >= 2 ? 'md:border-t-2 lg:border-t-0' : ''} ${i > 0 ? 'lg:border-l-2' : ''}`}
            >
              <div className="flex items-center justify-between">
                <span className={`size-4 ${i === 0 ? 'bg-cardinal' : 'border-2 border-current'}`} />
                <span className="mono text-[11px] font-bold uppercase">{t('Step', 'Чекор')}</span>
              </div>
              <p className="outline-text-ink mt-10 text-[112px] font-extrabold leading-[0.8] tracking-[-0.07em] transition-colors duration-300 group-hover:text-cardinal group-hover:[-webkit-text-stroke-color:var(--color-cardinal)] lg:text-[136px]">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 data-fit className="mt-10 text-[21px] leading-[1.05] font-extrabold tracking-[-0.02em] uppercase">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-graphite transition-colors group-hover:text-white/75">{s.text}</p>
              {i < 3 && (
                <span className="absolute top-1/2 -right-[13px] z-10 hidden size-6 rotate-45 border-2 border-ink bg-cardinal lg:block" aria-hidden />
              )}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function WhyRem() {
  const { t } = useLang()
  const imgRef = useParallax<HTMLDivElement>(0.06)
  const pts = [
    { title: t('One dedicated point of contact', 'Една посветена контакт-личност'), text: t('One person who knows your property and answers your call.', 'Една личност која го познава вашиот имот и ви одговара.') },
    { title: t('Complete property lifecycle management', 'Целосен животен циклус на имотот'), text: t('From purchase and furnishing to renting, care and resale.', 'Од купување и опремување до издавање, грижа и препродажба.') },
    { title: t('Professional and transparent service', 'Професионална и транспарентна услуга'), text: t('Clear proposals, honest reporting and no hidden costs.', 'Јасни понуди, искрени извештаи и без скриени трошоци.') },
    { title: t('High-end quality', 'Врвен квалитет'), text: t('Every detail handled to the standard we would expect ourselves.', 'Секој детал по стандард што и самите би го очекувале.') },
    { title: t('Solutions for local and international owners', 'Решенија за домашни и меѓународни сопственици'), text: t('Remote onboarding and reporting for owners abroad.', 'Онлајн вклучување и извештаи за сопственици во странство.') },
  ]
  return (
    <section className="border-t-2 border-ink bg-porcelain py-24 md:py-36">
      <div className="container-rem grid-12 gap-y-14">
        <Reveal className="relative col-span-12 lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div className="relative overflow-hidden border-2 border-ink shadow-[10px_10px_0_var(--color-ink)]">
              <div ref={imgRef} className="scale-[1.12]">
                <img src="/images/facade.jpg" alt={t('Modern residential architecture', 'Модерна станбена архитектура')} className="aspect-[4/5] w-full object-cover" />
              </div>
              <span className="display absolute bottom-0 left-0 border-t-2 border-r-2 border-ink bg-cardinal px-4 py-3 text-[40px] text-white md:text-[56px]">REM</span>
            </div>
          </div>
        </Reveal>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <Reveal>
            <Eyebrow>{t('Why REM', 'Зошто REM')}</Eyebrow>
            <h2 className="display mt-6 text-[40px] md:text-[64px]">
              {t('More Than an Agency.', 'Повеќе од агенција.')}{' '}
              <span className="outline-text-ink">{t('A Complete Property Partner.', 'Целосен партнер за имот.')}</span>
            </h2>
            <p className="mt-8 max-w-lg border-l-4 border-cardinal pl-5 text-[17px] leading-relaxed text-graphite">
              {t(
                'Trust, professionalism, reliability and transparency guide every engagement. We treat every property as if it were our own.',
                'Довербата, професионализмот, сигурноста и транспарентноста го водат секој ангажман. Секој имот го третираме како свој.',
              )}
            </p>
          </Reveal>
          <ul className="mt-14 border-2 border-ink bg-white">
            {pts.map((p, i) => (
              <Reveal
                as="li"
                key={i}
                delay={i * 60}
                className="group grid grid-cols-[56px_minmax(0,1fr)] gap-x-4 border-b-2 border-ink p-6 transition-colors duration-200 last:border-b-0 hover:bg-ink hover:text-white"
              >
                <span className="mono pt-1 text-[12px] font-bold text-cardinal tabular-nums">[{String(i + 1).padStart(2, '0')}]</span>
                <div className="transition-transform duration-300 group-hover:translate-x-1.5">
                  <h3 data-fit className="text-[19px] leading-[1.1] font-extrabold tracking-[-0.02em] uppercase md:text-[22px]">{p.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-graphite group-hover:text-white/75">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function FaqSection() {
  const { t } = useLang()
  return (
    <section className="border-t-2 border-ink bg-white py-24 md:py-36">
      <div className="container-rem grid-12 gap-y-12">
        <Reveal className="col-span-12 lg:col-span-4">
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="display mt-6 text-[44px] md:text-[64px]">{t('Questions we hear often', 'Чести прашања')}<Dot /></h2>
          <p className="mt-6 max-w-sm text-[16px] leading-relaxed text-graphite">
            {t("If your question isn't here, we'll answer it directly.", 'Ако вашето прашање не е тука, ќе ви одговориме директно.')}
          </p>
          <Button to="/contact" variant="outline" arrow className="mt-8">
            {t('Ask a question', 'Поставете прашање')}
          </Button>
        </Reveal>
        <Reveal className="col-span-12 lg:col-span-8" delay={100}>
          <Faq />
        </Reveal>
      </div>
    </section>
  )
}

export function FinalCta() {
  const { t } = useLang()
  return (
    <section className="relative overflow-hidden border-t-2 border-ink bg-cardinal text-white">
      <div className="pointer-events-none absolute top-0 right-0 hidden h-full w-[22%] border-l-2 border-ink bg-ink lg:block" aria-hidden>
        <span className="stripes absolute inset-0 text-white/10" />
      </div>
      <div className="container-rem relative py-24 md:py-36">
        <Reveal>
          <p className="mono mb-8 w-fit border-2 border-white px-3 py-1.5 text-[11px] font-bold uppercase">{t('Start with REM', 'Почнете со REM')}</p>
          {/* FIX (overlap): on 1024-1366px the heading ran into the dark striped panel on the right; it now keeps the
              same right margin as the row below it (fitText lowers the size when a word no longer fits). Its own line
              height: the tail of "У" in "Заслужува" met the accent of "Ќ" in "Повеќе" below it. */}
          <h2 className="display max-w-5xl text-[52px] leading-[1.08] md:text-[112px] lg:mr-[22%] lg:pr-10 xl:text-[136px]">
            {t('Your Property', 'Вашиот имот')} <br />
            <span className="outline-text">{t('Deserves', 'Заслужува')}</span> {t('More.', 'Повеќе.')}
          </h2>
          <div className="mt-12 flex flex-col gap-10 border-t-2 border-white pt-10 md:flex-row md:items-end md:justify-between lg:mr-[22%] lg:pr-10">
            <p className="max-w-md text-[20px] leading-relaxed font-semibold text-white">
              {t('One partner. Every solution. Complete peace of mind.', 'Еден партнер. Секое решение. Целосен мир.')}
            </p>
            <div className="flex flex-col flex-wrap gap-4 sm:flex-row">
              <Button to="/contact" variant="light" arrow className="h-15 px-8 text-[14px]">
                {t('Get in Touch', 'Контактирајте нè')}
              </Button>
              <Button to="/services" variant="outline-light" className="h-15 px-8 text-[14px]">
                {t('Explore Our Services', 'Нашите услуги')}
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Reviews() {
  const { t, tx } = useLang()
  // Only published, non-placeholder reviews are sent; with none, the section is hidden.
  const REVIEWS = usePage<HomeProps>().props.reviews
  if (REVIEWS.length === 0) return null
  return (
    <section className="border-t-2 border-ink bg-white py-20 md:py-28">
      <div className="container-rem">
        <Reveal className="grid-12 gap-y-6">
          <div className="col-span-12 lg:col-span-8">
            <Eyebrow>{t('Client reviews', 'Рецензии од клиенти')}</Eyebrow>
            <h2 className="display mt-6 text-[40px] md:text-[64px]">
              {t('What Our Clients Say', 'Што велат нашите клиенти')}
              <Dot />
            </h2>
          </div>
          <p className="col-span-12 self-end border-l-4 border-cardinal pl-5 text-[17px] leading-relaxed text-graphite lg:col-span-4">
            {t(
              'Real experiences. Genuine trust. Better property experiences.',
              'Вистински искуства. Искрена доверба. Подобри искуства со имотите.',
            )}
          </p>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {REVIEWS.map((r, i) => (
            <Reveal key={i} delay={i * 90} className="h-full">
              <figure className="lift flex h-full flex-col border-2 border-ink bg-white">
                <div className="flex items-start justify-between p-6 pb-0">
                  <span className="display text-[72px] leading-[0.7] text-cardinal" aria-hidden>
                    “
                  </span>
                  {r.placeholder && (
                    <span className="mono border-2 border-ink bg-porcelain px-2 py-0.5 text-[10px] font-bold uppercase">
                      {t('Placeholder', 'Пример')}
                    </span>
                  )}
                </div>
                {r.rating != null && (
                  <p className="mono px-6 pt-4 text-[14px] text-cardinal" aria-label={`${r.rating} / 5`}>
                    {'★'.repeat(r.rating)}
                    <span className="text-ink/25">{'★'.repeat(5 - r.rating)}</span>
                  </p>
                )}
                <blockquote className="flex-1 p-6 text-[17px] leading-relaxed font-medium">{tx(r.text)}</blockquote>
                <figcaption className="flex items-center justify-between gap-4 border-t-2 border-ink px-6 py-4">
                  <span>
                    <span className="block text-[15px] font-extrabold uppercase tracking-[-0.01em]">{tx(r.name)}</span>
                    <span className="mono mt-1 block text-[11px] font-bold uppercase text-graphite">{tx(r.category)}</span>
                  </span>
                  <span className="mono text-[12px] font-bold text-cardinal">[{String(i + 1).padStart(2, '0')}]</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Journeys />
      <Ecosystem />
      <Featured />
      <ManagementSignature />
      <HowItWorks />
      <WhyRem />
      <FaqSection />
      <FinalCta />
      <Reviews />
    </>
  )
}
