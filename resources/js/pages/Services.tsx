import { ArrowUpRight } from 'lucide-react'
import { Dot, Icon, PageHero, Reveal } from '../components/ui'
import { useServices } from '../lib/site'
import { useLang } from '../lib/i18n'
import { Link } from '../lib/links'
import { FinalCta, HowItWorks } from './Home'

export default function Services() {
  const { t, tx } = useLang()
  const SERVICES = useServices()
  const groupLabel = {
    management: t('Management', 'Менаџирање'),
    transactions: t('Transactions', 'Трансакции'),
    care: t('Property care', 'Грижа за имот'),
  }
  return (
    <>
      <PageHero
        eyebrow={t('Services · 360° ecosystem', 'Услуги · 360° екосистем')}
        title={
          <>
            {t('Every stage of ownership', 'Секоја фаза од сопственоста')}
            <Dot />
          </>
        }
        text={t(
          'One agency for finding the property, furnishing it, renting it out and taking care of it. Choose a service, or let us put the right combination together.',
          'Една агенција за наоѓање, опремување, издавање и грижа за имотот. Изберете услуга или ние ќе ја составиме вистинската комбинација.',
        )}
      />
      <section className="border-t-2 border-ink bg-white pb-24 md:pb-36">
        <div className="container-rem">
          <ul data-fit-group className="border-2 border-b-0 border-ink">
            {SERVICES.map((s, i) => (
              <Reveal as="li" key={s.slug} delay={i * 40}>
                {/* FIX (overflow): gap-x-6 over 12 columns is wider than a 320px row, so titles ran over the border;
                    the desktop row was also too tight on tablets (6-line descriptions). Phones and tablets now use
                    the stacked layout with a smaller gap; the row starts at lg. */}
                <Link
                  to={`/services/${s.slug}`}
                  className="group grid grid-cols-12 items-center gap-x-3 gap-y-3 lg:gap-x-6 border-b-2 border-ink bg-white px-5 py-8 transition-[background-color,color,padding] duration-300 ease-[cubic-bezier(0.7,0,0.2,1)] hover:bg-ink hover:text-white md:px-6 md:py-10 md:hover:pl-10"
                >
                  <span className="mono col-span-2 text-[12px] font-bold text-cardinal tabular-nums lg:col-span-1">[{String(i + 1).padStart(2, '0')}]</span>
                  <span className="col-span-10 flex items-center gap-4 lg:col-span-6">
                    <Icon name={s.icon} size={26} className="hidden shrink-0 transition-colors group-hover:text-cardinal lg:block" />
                    <span data-fit className="min-w-0 text-[24px] leading-[0.95] font-extrabold tracking-[-0.04em] uppercase md:text-[32px] lg:text-[40px]">
                      {tx(s.name)}
                    </span>
                    {s.core && <span className="hidden size-3 shrink-0 bg-cardinal lg:block" title={t('Core service', 'Главна услуга')} />}
                  </span>
                  <span className="col-span-10 col-start-3 text-[15px] leading-relaxed text-graphite group-hover:text-white/75 lg:col-span-3 lg:col-start-auto">
                    <span className="mono mb-1 block text-[11px] font-bold uppercase text-ink group-hover:text-white">
                      {groupLabel[s.group]}
                      {s.comingSoon && <span className="ml-2 text-cardinal">· {t('Coming soon', 'Наскоро')}</span>}
                    </span>
                    {tx(s.short)}
                  </span>
                  <span className="col-span-2 hidden justify-end lg:flex">
                    <span className="relative h-20 w-28 translate-x-4 overflow-hidden border-2 border-white opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                      <img src={s.image} alt="" className="h-full w-full object-cover" />
                    </span>
                    <span className="ml-4 grid size-12 place-items-center self-center border-2 border-current transition-all duration-300 group-hover:border-cardinal group-hover:bg-cardinal group-hover:text-white">
                      <ArrowUpRight size={20} strokeWidth={2.25} className="transition-transform duration-300 group-hover:rotate-45" />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <HowItWorks tone="porcelain" />
      <FinalCta />
    </>
  )
}
