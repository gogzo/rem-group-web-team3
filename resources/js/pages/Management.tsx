import { ArrowUpRight, Globe2, Video, FileText, KeyRound } from 'lucide-react'
import { Button, Dot, Eyebrow, Icon, Reveal } from '../components/ui'
import { type ServiceSlug } from '../data'
import { useServiceBySlug } from '../lib/site'
import { useLang } from '../lib/i18n'
import { Link } from '../lib/links'
import { FaqSection, FinalCta, HowItWorks, ManagementSignature } from './Home'

export default function Management() {
  const { t, tx } = useLang()
  const serviceBySlug = useServiceBySlug()
  const models: ServiceSlug[] = ['short-term', 'long-term', 'unoccupied']
  return (
    <>
      <section className="border-t-2 border-ink bg-white pt-36 md:pt-44">
        <div className="container-rem">
          <Reveal>
            <Eyebrow>{t('For property owners', 'За сопственици')}</Eyebrow>
            <h1 className="display mt-8 text-[52px] md:text-[96px] xl:text-[120px]">
              {t('Ownership,', 'Сопственост,')}
              <br />
              <span className="text-graphite">{t('without the work', 'без обврски')}</span>
              <Dot />
            </h1>
          </Reveal>
          <div className="grid-12 mt-14 gap-y-10">
            <Reveal className="col-span-12 lg:col-span-4" delay={100}>
              <p className="border-l-4 border-cardinal pl-5 text-[18px] leading-relaxed text-graphite">
                {t(
                  'Maximize the value of your property without the operational weight. A single point of contact, transparent reporting and clear communication, designed for owners, investors and diaspora clients.',
                  'Максимизирајте ја вредноста на имотот без оперативниот товар. Една контакт-точка, транспарентни извештаи и јасна комуникација, за сопственици, инвеститори и дијаспора.',
                )}
              </p>
              <Button to="/contact?service=submit" arrow className="mt-8">
                {t('Submit your property', 'Пријавете имот')}
              </Button>
            </Reveal>
            <Reveal className="col-span-12 lg:col-span-8" delay={180}>
              <div className="relative border-2 border-ink shadow-[10px_10px_0_var(--color-cardinal)]"><img src="/images/living.jpg" alt="" className="aspect-[16/9] w-full object-cover" /><span className="mono absolute top-0 left-0 border-r-2 border-b-2 border-ink bg-white px-3 py-1.5 text-[11px] font-bold uppercase">{t('For owners', 'За сопственици')}</span></div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t-2 border-ink bg-white py-24 md:py-36">
        <div className="container-rem">
          <Reveal className="max-w-3xl">
            <Eyebrow>{t('Three management models', 'Три модели на менаџирање')}</Eyebrow>
            <h2 className="display mt-6 text-[40px] md:text-[64px]">{t('Choose how your property works for you', 'Изберете како имотот работи за вас')}<Dot /></h2>
          </Reveal>
          <div className="mt-16 grid gap-5 lg:grid-cols-3">
            {models.map((m, i) => {
              const s = serviceBySlug(m)
              if (!s) return null
              const featured = i === 0
              return (
                <Reveal key={m} delay={i * 100}>
                  <Link
                    to={`/services/${m}`}
                    className={`lift group flex h-full flex-col overflow-hidden border-2 border-ink ${featured ? 'lift-red bg-ink text-white' : 'bg-white'}`}
                  >
                    <div className="img-zoom aspect-[16/10] overflow-hidden border-b-2 border-ink">
                      <img src={s.image} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="flex flex-1 flex-col p-8">
                      <div className="flex items-center justify-between">
                        <Icon name={s.icon} size={24} />
                        <span className="mono text-[12px] font-bold text-cardinal">[0{i + 1}]</span>
                      </div>
                      <h3 data-fit className="mt-8 text-[26px] leading-[0.98] font-extrabold tracking-[-0.03em] uppercase">{tx(s.name)}</h3>
                      {/* FIX (spacing): the divider had both mt-auto and mt-8, so the description's last line sat on it.
                          The gap is now on the description; the divider still goes to the bottom of the card. */}
                      <p className={`mt-3 mb-8 text-[15px] leading-relaxed ${featured ? 'text-white/70' : 'text-graphite'}`}>{tx(s.short)}</p>
                      <div className={`mt-auto flex items-center justify-between border-t-2 pt-6 ${featured ? 'border-white/40' : 'border-ink'}`}>
                        <span className="mono text-[13px] font-bold uppercase">{s.price ? tx(s.price) : t('Tailored proposal', 'Прилагодена понуда')}</span>
                        <ArrowUpRight size={22} strokeWidth={2.25} className="transition-transform duration-300 group-hover:rotate-45" />
                      </div>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <ManagementSignature />

      <section className="border-t-2 border-ink bg-porcelain py-24 md:py-36">
        <div className="container-rem grid-12 items-center gap-y-12">
          <Reveal className="col-span-12 lg:col-span-6">
            <img src="/images/terrace.jpg" alt={t('Terrace overlooking Skopje', 'Тераса со поглед на Скопје')} className="aspect-[4/3] w-full border-2 border-ink object-cover shadow-[10px_10px_0_var(--color-ink)]" />
          </Reveal>
          <Reveal className="col-span-12 lg:col-span-5 lg:col-start-8" delay={120}>
            <span className="grid size-14 place-items-center border-2 border-ink bg-cardinal text-white"><Globe2 size={26} strokeWidth={1.75} /></span>
            <h2 className="display mt-6 text-[40px] md:text-[56px]">{t('Living abroad? Your home is in good hands.', 'Живеете во странство? Домот е во сигурни раце.')}</h2>
            <ul className="mt-10 border-2 border-ink bg-white">
              {[
                { icon: Video, text: t('Remote onboarding by video call', 'Онлајн вклучување преку видео-повик') },
                { icon: FileText, text: t('Photo reports and statements you can read anywhere', 'Фото-извештаи и пресметки достапни од секаде') },
                { icon: KeyRound, text: t('Key holding, bills and repairs handled locally', 'Клучеви, сметки и поправки решени локално') },
              ].map((x, i) => (
                <li key={i} className="flex items-start gap-4 border-b-2 border-ink p-5 text-[16px] font-bold last:border-b-0">
                  <x.icon size={22} strokeWidth={1.5} className="mt-0.5 shrink-0" /> {x.text}
                </li>
              ))}
            </ul>
            <Button to="/contact?service=unoccupied" arrow className="mt-10">
              {t('Start remotely', 'Почнете од далечина')}
            </Button>
          </Reveal>
        </div>
      </section>

      <HowItWorks />
      <FaqSection />
      <FinalCta />
    </>
  )
}
