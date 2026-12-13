import { Check } from 'lucide-react'
import { Button, Dot, Eyebrow, Icon, PageHero, Reveal } from '../components/ui'
import { usePage } from '@inertiajs/react'
import { type Service, type ServiceSlug } from '../data'
import { useLang } from '../lib/i18n'
import { Link } from '../lib/links'
import { FaqSection, FinalCta } from './Home'

export default function Pricing() {
  const { t, tx } = useLang()
  const { services } = usePage<{ services: Service[] }>().props
  const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug)
  const plans: { slug: ServiceSlug; price: string; unit?: string; note: string; featured?: boolean }[] = [
    {
      slug: 'long-term',
      price: '€50',
      unit: t('/ month', '/ месечно'),
      note: t('Fixed fee. Complete long-term rental management.', 'Фиксен износ. Целосно менаџирање долгорочен закуп.'),
      featured: true,
    },
    {
      slug: 'short-term',
      price: t('Tailored', 'Прилагодено'),
      note: t('Based on property, location and the level of service.', 'Според имотот, локацијата и нивото на услуга.'),
    },
    {
      slug: 'unoccupied',
      price: t('Tailored', 'Прилагодено'),
      note: t('Based on visit frequency and the tasks you need covered.', 'Според зачестеноста на посети и потребните задачи.'),
    },
  ]
  const oneOff: ServiceSlug[] = ['buy-sell', 'furnishing', 'visualization', 'cleaning']
  return (
    <>
      <PageHero
        eyebrow={t('Pricing', 'Цени')}
        title={
          <>
            {t('Clear terms. No surprises', 'Јасни услови. Без изненадувања')}
            <Dot />
          </>
        }
        text={t(
          'Our only fixed published fee is long-term rental management. Everything else is quoted after we understand your property, so you only pay for what it actually needs.',
          'Единствениот фиксен објавен износ е за долгорочен закуп. Сè друго се пресметува откако ќе го запознаеме имотот, за да плаќате само она што му треба.',
        )}
      />
      <section className="border-t-2 border-ink bg-white pb-24 md:pb-32">
        {/* grid-cols-1 (minmax(0, 1fr)): without it the phone column grew to the width of "ПРИЛАГОДЕНО" (536px on a
            390px screen) before fitText could shrink it. */}
        <div className="container-rem grid grid-cols-1 gap-5 lg:grid-cols-3">
          {plans.map((p, i) => {
            const s = serviceBySlug(p.slug)
            if (!s) return null
            return (
              <Reveal key={p.slug} delay={i * 100} className={`flex flex-col border-2 border-ink p-8 md:p-10 lg:p-8 xl:p-10 ${p.featured ? 'bg-ink text-white shadow-[10px_10px_0_var(--color-cardinal)] lg:-translate-y-4' : 'bg-white'}`}>
                <div className="flex items-center justify-between">
                  <Icon name={s.icon} size={26} />
                  {p.featured && (
                    <span className="mono border-2 border-white bg-cardinal px-2.5 py-1 text-[10px] font-bold uppercase">{t('Fixed price', 'Фиксна цена')}</span>
                  )}
                </div>
                <h2 className="mt-10 text-[24px] leading-[1] font-extrabold tracking-[-0.03em] uppercase">{tx(s.name)}</h2>
                {/* FIX (overflow): "ПРИЛАГОДЕНО" at a fixed 64px is wider than a card on phones and on 1024-1440px
                    laptops, so it was cut off and pushed the page sideways. data-fit (lib/fitText.ts) lowers the size
                    only when the word does not fit; min-w-0 lets the flex item be narrower than its text, so the
                    width it has can be measured. "€50" keeps its full size. */}
                <p className="mt-6 flex items-baseline gap-2">
                  <span data-fit className="min-w-0 text-[64px] font-extrabold leading-none tracking-[-0.06em] uppercase">{p.price}</span>
                  {p.unit && <span className={`mono text-[13px] font-bold ${p.featured ? 'text-white/80' : 'text-graphite'}`}>{p.unit}</span>}
                </p>
                <p className={`mt-4 text-[15px] leading-relaxed ${p.featured ? 'text-white/70' : 'text-graphite'}`}>{p.note}</p>
                <ul className={`mt-8 space-y-3 border-t-2 pt-8 ${p.featured ? 'border-white/40' : 'border-ink'}`}>
                  {s.includes.slice(0, 5).map((x, j) => (
                    <li key={j} className="flex items-start gap-3 text-[15px]">
                      <Check size={17} className="mt-0.5 shrink-0 text-cardinal" strokeWidth={2} /> {tx(x)}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-10">
                  <Button to={`/contact?service=${p.slug}`} variant={p.featured ? 'primary' : 'dark'} arrow className="w-full">
                    {p.featured ? t('Get started', 'Започнете') : t('Request a proposal', 'Побарајте понуда')}
                  </Button>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="border-t-2 border-ink bg-porcelain py-24 md:py-32">
        <div className="container-rem grid-12 gap-y-12">
          <Reveal className="col-span-12 lg:col-span-4">
            <Eyebrow>{t('Project-based services', 'Проектни услуги')}</Eyebrow>
            <h2 className="display mt-6 text-[36px] md:text-[52px]">{t('Quoted per project', 'Понуда по проект')}<Dot /></h2>
            <p className="mt-6 text-[16px] leading-relaxed text-graphite">
              {t(
                'Prices depend on the size, location, condition and scope of work. You receive a written proposal before anything begins.',
                'Цените зависат од големината, локацијата, состојбата и обемот. Добивате писмена понуда пред да почнеме.',
              )}
            </p>
          </Reveal>
          <ul className="col-span-12 border-2 border-ink bg-white lg:col-span-7 lg:col-start-6">
            {oneOff.map((slug) => {
              const s = serviceBySlug(slug)
              if (!s) return null
              return (
                <li key={slug} className="border-b-2 border-ink last:border-b-0">
                  <Link to={`/contact?service=${slug}`} className="group flex items-center gap-5 p-6 transition-colors duration-200 hover:bg-ink hover:text-white">
                    <Icon name={s.icon} size={24} className="shrink-0" />
                    <span className="flex-1">
                      <span className="block text-[19px] font-extrabold tracking-[-0.02em] uppercase">{tx(s.name)}</span>
                      <span className="mt-1 block text-[14px] text-graphite group-hover:text-white/70">{tx(s.short)}</span>
                    </span>
                    <span className="mono hidden border-2 border-current px-3 py-1.5 text-[11px] font-bold uppercase group-hover:border-cardinal group-hover:bg-cardinal sm:block">{t('Request a quote', 'Побарај понуда')}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
      <FaqSection />
      <FinalCta />
    </>
  )
}
