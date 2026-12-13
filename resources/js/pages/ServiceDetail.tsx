import { ArrowUpRight, Check } from 'lucide-react'
import { Button, Dot, Eyebrow, Icon, Reveal } from '../components/ui'
import type { Service } from '../data'
import { useServices } from '../lib/site'
import { useLang } from '../lib/i18n'
import { Link } from '../lib/links'
import { FaqSection, FinalCta, HowItWorks } from './Home'

export default function ServiceDetail({ service: s }: { service?: Service }) {
  const { t, tx } = useLang()
  const SERVICES = useServices()
  if (!s)
    return (
      <section className="container-rem pt-44 pb-32">
        <h1 className="display text-[56px]">{t('Service not found', 'Услугата не е пронајдена')}</h1>
        <Button to="/services" className="mt-8" arrow>
          {t('All services', 'Сите услуги')}
        </Button>
      </section>
    )
  const idx = SERVICES.findIndex((x) => x.slug === s.slug)
  const related = [1, 2, 3].map((o) => SERVICES[(idx + o) % SERVICES.length])

  return (
    <>
      <section className="border-t-2 border-ink bg-white pt-32 md:pt-40">
        <div className="container-rem">
          <nav className="mono border-y-2 border-ink py-2.5 text-[12px] font-bold uppercase text-graphite" aria-label="Breadcrumb">
            <Link to="/services" className="hover:text-ink">{t('Services', 'Услуги')}</Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{tx(s.name)}</span>
          </nav>
          <div className="grid-12 mt-10 gap-y-12">
            <Reveal className="col-span-12 flex flex-col lg:col-span-6">
              <div className="flex items-center gap-3">
                <span className="grid size-14 place-items-center border-2 border-ink bg-cardinal text-white">
                  <Icon name={s.icon} size={26} />
                </span>
                {s.core && <span className="mono border-2 border-ink bg-ink px-2.5 py-1 text-[10px] font-bold uppercase text-white">{t('Core service', 'Главна услуга')}</span>}
                {s.comingSoon && <span className="mono border-2 border-cardinal px-2.5 py-1 text-[10px] font-bold uppercase text-cardinal">{t('Coming soon', 'Наскоро')}</span>}
              </div>
              <h1 className="display mt-8 text-[40px] md:text-[64px] xl:text-[72px]">
                {tx(s.name)}
                <Dot />
              </h1>
              <p className="mt-8 max-w-xl border-l-4 border-cardinal pl-5 text-[19px] leading-relaxed text-graphite">{tx(s.intro)}</p>
              {s.price && (
                <p className="mono mt-8 w-fit border-2 border-ink px-4 py-2 text-[12px] font-bold uppercase">
                  {t('Fixed fee', 'Фиксен износ')}: <strong className="ml-2 font-sans text-[28px] font-extrabold tracking-[-0.03em] text-cardinal">{tx(s.price)}</strong>
                </p>
              )}
              <div className="mt-10 flex flex-col flex-wrap gap-4 sm:flex-row">
                <Button to={`/contact?service=${s.slug}`} arrow>
                  {s.comingSoon ? t('Join the waitlist', 'Пријави се за листа') : t('Request this service', 'Побарај ја услугата')}
                </Button>
                <Button to="/pricing" variant="outline">
                  {t('See pricing', 'Види цени')}
                </Button>
              </div>
            </Reveal>
            <Reveal className="col-span-12 lg:col-span-6" delay={120}>
              <div className="relative overflow-hidden border-2 border-ink bg-porcelain shadow-[10px_10px_0_var(--color-cardinal)]">
                <img src={s.image} alt="" className="aspect-[4/3] w-full object-cover lg:aspect-[5/6]" />
                <span className="mono absolute top-0 right-0 border-b-2 border-l-2 border-ink bg-white px-3 py-1.5 text-[11px] font-bold">[{String(idx + 1).padStart(2, '0')}/08]</span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t-2 border-ink bg-white py-24 md:py-32">
        <div className="container-rem grid-12 gap-y-12">
          <Reveal className="col-span-12 lg:col-span-4">
            <Eyebrow>{t("What's included", 'Што е вклучено')}</Eyebrow>
            <h2 className="display mt-6 text-[36px] md:text-[52px]">{t('Handled end to end', 'Од почеток до крај')}<Dot /></h2>
          </Reveal>
          <ul className="col-span-12 grid gap-[2px] border-2 border-ink bg-ink md:grid-cols-2 lg:col-span-8">
            {s.includes.map((x, i) => (
              <Reveal as="li" key={i} delay={i * 50} className="group flex items-start gap-4 bg-white p-6 transition-colors duration-200 hover:bg-cardinal hover:text-white md:last:odd:col-span-2">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center border-2 border-ink bg-ink text-white group-hover:border-white">
                  <Check size={14} strokeWidth={2.2} />
                </span>
                <span className="text-[16px] font-bold">{tx(x)}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t-2 border-ink bg-ink py-20 text-white md:py-28">
        <div className="container-rem grid-12 items-end gap-y-10">
          <Reveal className="col-span-12 lg:col-span-8">
            <Eyebrow light>{t('Who it is for', 'За кого е')}</Eyebrow>
            <p className="display mt-8 text-[32px] leading-[0.95] md:text-[56px]">{tx(s.forWhom)}</p>
          </Reveal>
          <div className="col-span-12 lg:col-span-3 lg:col-start-10">
            <Button to={`/contact?service=${s.slug}`} arrow className="w-full">
              {t('Talk to REM', 'Разговарајте со REM')}
            </Button>
          </div>
        </div>
      </section>

      <HowItWorks />

      <section className="border-t-2 border-ink bg-porcelain py-20 md:py-28">
        <div className="container-rem">
          <h2 className="display text-[36px] md:text-[64px]">{t('Pairs well with', 'Се комбинира со')}</h2>
          {/* FIX (overflow): three cards from 768px left ~150px for a title, so titles ran out of the cards and came out
              at three different sizes. Three columns now start at lg, and the titles share one size (data-fit-group). */}
          <div data-fit-group className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <Link key={r.slug} to={`/services/${r.slug}`} className="lift group flex min-h-60 flex-col border-2 border-ink bg-white p-8 transition-colors hover:bg-ink hover:text-white">
                <div className="flex items-start justify-between">
                  <Icon name={r.icon} size={26} />
                  <ArrowUpRight size={20} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cardinal" />
                </div>
                <h3 data-fit className="mt-auto pt-10 text-[24px] leading-[1] font-extrabold tracking-[-0.03em] uppercase">{tx(r.name)}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-graphite transition-colors group-hover:text-white/70">{tx(r.short)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <FaqSection />
      <FinalCta />
    </>
  )
}
