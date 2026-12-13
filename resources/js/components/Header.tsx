import { useEffect, useState } from 'react'
import { Link as InertiaLink, usePage } from '@inertiajs/react'
import { ArrowUpRight, ChevronDown, Heart, Menu, X } from 'lucide-react'
import { useServices } from '../lib/site'
import { useLang, type Lang } from '../lib/i18n'
import { Link, type Route } from '../lib/links'
import { useSaved } from '../lib/saved'
import { Button, Icon, Logo } from './ui'

type Item = { to: string; label: string; desc?: string }
type Group = { key: string; label: string; to: string; items?: Item[] }

export function LangSwitch({ light, className = '' }: { light?: boolean; className?: string }) {
  const { lang } = useLang()
  // Each language has its own URL: link to the same page in the other language.
  const { alternates } = usePage().props
  return (
    <div
      role="group"
      aria-label="Language"
      className={`mono flex items-center border-2 text-[12px] font-bold ${light ? 'border-white' : 'border-ink'} ${className}`}
    >
      {(['en', 'mk'] as Lang[]).map((l) => (
        <InertiaLink
          key={l}
          href={alternates[l]}
          hrefLang={l}
          aria-current={lang === l ? 'true' : undefined}
          className={`cursor-pointer px-2.5 py-1.5 uppercase transition-colors duration-200 ${
            lang === l ? (light ? 'bg-white text-ink' : 'bg-ink text-white') : light ? 'text-white hover:bg-white/15' : 'text-ink hover:bg-porcelain'
          }`}
        >
          {l}
        </InertiaLink>
      ))}
    </div>
  )
}

function useNav(): Group[] {
  const { t } = useLang()
  return [
    {
      key: 'properties',
      label: t('Properties', 'Имоти'),
      to: '/properties',
      items: [
        { to: '/properties?deal=sale', label: t('Buy a property', 'Купи имот'), desc: t('Apartments, houses and plots', 'Станови, куќи и плацеви') },
        { to: '/properties?deal=rent', label: t('Long-term rent', 'Долгорочен закуп'), desc: t('Homes for months or years', 'Домови за месеци или години') },
        { to: '/properties?deal=short', label: t('Short-term stays', 'Краток престој'), desc: t('Managed apartments and villas', 'Менаџирани станови и вили') },
        { to: '/properties?saved=1', label: t('Saved properties', 'Зачувани имоти'), desc: t('Your shortlist', 'Ваш список') },
      ],
    },
    {
      key: 'owners',
      label: t('For Property Owners', 'За сопственици'),
      to: '/management',
      items: [
        { to: '/management', label: t('Property management', 'Менаџирање со имот'), desc: t('Our signature service', 'Нашата главна услуга') },
        { to: '/services/short-term', label: t('Short-term rental management', 'Краткорочен закуп'), desc: t('Guests, pricing, turnovers', 'Гости, цени, подготовка') },
        { to: '/services/long-term', label: t('Long-term rental management', 'Долгорочен закуп'), desc: t('Fixed €50 / month', 'Фиксни €50 / месечно') },
        { to: '/services/buy-sell', label: t('Sell your property', 'Продадете го имотот'), desc: t('Valuation to signature', 'Од проценка до потпис') },
        { to: '/services/furnishing', label: t('Furnishing & maintenance', 'Опремување и одржување'), desc: t('Ready to live or rent', 'Подготвен за живеење или издавање') },
        { to: '/contact?service=submit', label: t('Submit your property', 'Пријавете имот'), desc: t('Start in two minutes', 'Почнете за две минути') },
      ],
    },
    { key: 'services', label: t('Services', 'Услуги'), to: '/services' },
    { key: 'pricing', label: t('Pricing', 'Цени'), to: '/pricing' },
    { key: 'about', label: t('About', 'За нас'), to: '/about' },
    { key: 'contact', label: t('Contact', 'Контакт'), to: '/contact' },
  ]
}

function isActive(route: Route, key: string) {
  const p = route.path[0] ?? ''
  if (key === 'properties') return p === 'properties' || p === 'property'
  if (key === 'owners') return p === 'management'
  return p === key
}

function ServicesPanel({ close }: { close: () => void }) {
  const { t, tx } = useLang()
  const SERVICES = useServices()
  const groups = [
    { key: 'management', label: t('Management', 'Менаџирање') },
    { key: 'transactions', label: t('Transactions', 'Трансакции') },
    { key: 'care', label: t('Property care', 'Грижа за имот') },
  ] as const
  return (
    <div className="grid-12 gap-y-8">
      {groups.map((g) => (
        <div key={g.key} className={g.key === 'management' ? 'col-span-4' : 'col-span-3'}>
          <p className="mono mb-4 border-b-2 border-ink pb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-ink">{g.label}</p>
          <ul className="space-y-1">
            {SERVICES.filter((s) => s.group === g.key).map((s) => (
              <li key={s.slug}>
                <Link
                  to={`/services/${s.slug}`}
                  onClick={close}
                  className="group -mx-3 flex items-start gap-3 p-3 transition-colors duration-200 hover:bg-ink hover:text-white"
                >
                  <Icon name={s.icon} size={20} className="mt-0.5 shrink-0 group-hover:text-cardinal" />
                  <span>
                    <span className="flex items-center gap-2 text-[14px] font-extrabold uppercase tracking-[-0.01em]">
                      {tx(s.name)}
                      {s.comingSoon && (
                        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cardinal">
                          {t('Soon', 'Наскоро')}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-graphite line-clamp-1 group-hover:text-white/70">{tx(s.short)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link
        to="/services"
        onClick={close}
        className="group relative col-span-2 overflow-hidden border-2 border-ink bg-ink text-white"
      >
        <img src="/images/dark.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-700 group-hover:scale-105" />
        <span className="relative flex h-full min-h-56 flex-col justify-end p-5"><span className="absolute top-0 left-0 size-6 bg-cardinal" />
          <span className="text-[20px] font-extrabold uppercase leading-tight">{t('All services', 'Сите услуги')}</span>
          <span className="mt-2 flex items-center gap-1 text-[13px] text-white/80">
            {t('360° overview', '360° преглед')} <ArrowUpRight size={14} />
          </span>
        </span>
      </Link>
    </div>
  )
}

export default function Header({ route }: { route: Route }) {
  const { t } = useLang()
  const SERVICES = useServices()
  const { saved } = useSaved()
  const nav = useNav()
  const [open, setOpen] = useState<string | null>(null)
  const [mobile, setMobile] = useState(false)
  const [mobileGroup, setMobileGroup] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    setOpen(null)
    setMobile(false)
  }, [route])
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && (setOpen(null), setMobile(false))
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : ''
  }, [mobile])

  const close = () => setOpen(null)
  const active = nav.find((g) => g.key === open)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b-2 border-ink bg-white transition-shadow duration-300 ${scrolled && !open ? 'shadow-[0_4px_0_var(--color-ink)]' : ''}`}
      onMouseLeave={close}
    >
      <div className="container-rem flex h-20 items-center justify-between gap-6">
        <Link to="/" aria-label="REM Real Estate home" className="shrink-0 text-ink">
          <Logo className="h-9 w-[122.5px]" />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {nav.map((g) => {
              const hasMenu = !!g.items || g.key === 'services'
              const act = isActive(route, g.key)
              const underline = <span className={`absolute inset-x-3 bottom-0 h-[3px] origin-left bg-cardinal transition-transform duration-300 ${act ? 'scale-x-100' : 'scale-x-0'}`} />
              return (
                <li key={g.key} onMouseEnter={() => setOpen(hasMenu ? g.key : null)}>
                  {hasMenu ? (
                    <button
                      type="button"
                      aria-expanded={open === g.key}
                      aria-haspopup="true"
                      onClick={() => setOpen(open === g.key ? null : g.key)}
                      className={`relative flex cursor-pointer items-center gap-1 px-3 py-2 text-[13px] font-extrabold uppercase tracking-[0.02em] transition-colors duration-200 ${open === g.key ? 'bg-ink text-white' : 'hover:bg-porcelain'}`}
                    >
                      {g.label}
                      <ChevronDown
                        size={15}
                        strokeWidth={1.75}
                        className={`transition-transform duration-300 ${open === g.key ? 'rotate-180' : ''}`}
                      />
                      {underline}
                    </button>
                  ) : (
                    <Link
                      to={g.to}
                      className={`relative block px-3 py-2 text-[13px] font-extrabold uppercase tracking-[0.02em] transition-colors duration-200 hover:bg-porcelain`}
                    >
                      {g.label}
                      {underline}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/properties?saved=1"
            aria-label={t('Saved properties', 'Зачувани имоти')}
            className="relative hidden size-11 place-items-center border-2 border-ink text-ink transition-colors duration-200 hover:bg-ink hover:text-white sm:grid"
          >
            <Heart size={19} strokeWidth={1.6} />
            {saved.length > 0 && (
              <span className="mono absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center border-2 border-ink bg-cardinal px-1 text-[10px] font-bold text-white">
                {saved.length}
              </span>
            )}
          </Link>
          <LangSwitch className="hidden md:flex" />
          <Button to="/contact" className="h-11 px-5 text-[14px] max-md:hidden">
            {t('Inquire Now', 'Побарај понуда')}
          </Button>
          <button
            type="button"
            onClick={() => setMobile(true)}
            aria-label={t('Open menu', 'Отвори мени')}
            className="grid size-11 cursor-pointer place-items-center border-2 border-ink bg-ink text-white xl:hidden"
          >
            <Menu size={20} strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Desktop dropdown panel */}
      {active && (active.items || active.key === 'services') && (
        <div className="drop-in absolute inset-x-0 top-[calc(5rem-2px)] hidden border-y-2 border-ink bg-white shadow-[0_6px_0_var(--color-ink)] xl:block">
          <div className="container-rem py-10">
            {active.key === 'services' ? (
              <ServicesPanel close={close} />
            ) : (
              <div className="grid-12">
                <div className="col-span-3 pr-8">
                  <p className="display text-[36px]">{active.label}<span className="text-cardinal">.</span></p>
                  <Link
                    to={active.to}
                    onClick={close}
                    className="mono link-u mt-5 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase text-cardinal"
                  >
                    {t('View overview', 'Преглед')} <ArrowUpRight size={15} />
                  </Link>
                </div>
                <ul className="col-span-9 grid grid-cols-3 gap-x-6 gap-y-2">
                  {active.items!.map((it) => (
                    <li key={it.to}>
                      <Link
                        to={it.to}
                        onClick={close}
                        className="group flex items-start justify-between gap-4 border-t-2 border-ink px-2 py-4 transition-[background-color,color,padding] duration-200 hover:bg-ink hover:pl-4 hover:text-white"
                      >
                        <span>
                          <span className="block text-[15px] font-extrabold uppercase tracking-[-0.01em]">{it.label}</span>
                          <span className="mt-1 block text-[13px] text-graphite group-hover:text-white/70">{it.desc}</span>
                        </span>
                        <ArrowUpRight size={16} className="mt-0.5 shrink-0 text-cardinal opacity-0 transition-all duration-200 group-hover:rotate-45 group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile navigation */}
      {mobile && (
        <div className="fade-in fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white xl:hidden" role="dialog" aria-modal="true">
          <div className="container-rem flex h-20 shrink-0 items-center justify-between">
            <Link to="/" className="text-ink">
              <Logo className="h-9 w-[122.5px]" />
            </Link>
            <button
              type="button"
              onClick={() => setMobile(false)}
              aria-label={t('Close menu', 'Затвори мени')}
              className="grid size-11 cursor-pointer place-items-center border-2 border-ink bg-ink text-white"
            >
              <X size={20} strokeWidth={1.6} />
            </button>
          </div>
          <nav className="container-rem flex-1 pt-6 pb-10" aria-label="Mobile">
            <ul className="border-t-2 border-ink">
              {nav.map((g) => {
                const items =
                  g.key === 'services'
                    ? SERVICES.map((s) => ({ to: `/services/${s.slug}`, label: t(s.name.en, s.name.mk) }))
                    : g.items
                const expanded = mobileGroup === g.key
                return (
                  <li key={g.key} className="slide-in border-b-2 border-ink" style={{ animationDelay: `${nav.indexOf(g) * 50}ms` }}>
                    {items ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setMobileGroup(expanded ? null : g.key)}
                          className="display flex w-full cursor-pointer items-center justify-between py-5 text-left text-[30px]"
                        >
                          {g.label}
                          <ChevronDown size={22} strokeWidth={1.5} className={`transition-transform ${expanded ? 'rotate-180 text-cardinal' : ''}`} />
                        </button>
                        {expanded && (
                          <ul className="drop-in pb-5">
                            <li>
                              <Link to={g.to} className="mono block py-2 text-[13px] font-bold uppercase text-cardinal">
                                {t('Overview', 'Преглед')}
                              </Link>
                            </li>
                            {items.map((it) => (
                              <li key={it.to}>
                                <Link to={it.to} className="block py-2 text-[16px] font-semibold text-ink">
                                  {it.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <Link to={g.to} className="display block py-5 text-[30px]">
                        {g.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
            <div className="mt-8 flex items-center justify-between gap-4">
              <LangSwitch />
              <Link to="/properties?saved=1" className="mono flex items-center gap-2 text-[12px] font-bold uppercase">
                <Heart size={17} strokeWidth={1.6} /> {t('Saved', 'Зачувани')} ({saved.length})
              </Link>
            </div>
            <Button to="/contact" arrow className="mt-6 w-full">
              {t('Inquire Now', 'Побарај понуда')}
            </Button>
          </nav>
        </div>
      )}
    </header>
  )
}
