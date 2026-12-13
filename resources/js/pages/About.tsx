import { Eyebrow, Dot, Reveal, Button } from '../components/ui'
import { useContact } from '../lib/site'
import { useLang } from '../lib/i18n'
import { FinalCta, HowItWorks, WhyRem } from './Home'

export default function About() {
  const { t, tx } = useLang()
  const CONTACT = useContact()
  const values = [
    { title: t('Trust', 'Доверба'), text: t('We treat every property as if it were our own.', 'Секој имот го третираме како свој.') },
    { title: t('Professionalism', 'Професионализам'), text: t('Clear processes, trusted partners and high standards.', 'Јасни процеси, доверливи партнери и високи стандарди.') },
    { title: t('Reliability', 'Сигурност'), text: t('One contact who follows through, every time.', 'Еден контакт кој секогаш завршува што ветил.') },
    { title: t('Transparency', 'Транспарентност'), text: t('Honest reporting and no hidden costs.', 'Искрени извештаи и без скриени трошоци.') },
  ]
  return (
    <>
      {/* FIX (spacing): no bottom padding, so the address tag and the photo's red shadow sat on the section divider. */}
      <section className="border-t-2 border-ink bg-white pt-36 pb-20 md:pt-44 md:pb-28">
        <div className="container-rem">
          <Reveal>
            <Eyebrow>{t('About REM', 'За REM')}</Eyebrow>
            <h1 className="display mt-8 max-w-6xl text-[48px] md:text-[88px] xl:text-[112px]">
              {t('We look after property like it is our own', 'Се грижиме за имотите како да се наши')}
              <Dot />
            </h1>
          </Reveal>
          <div className="grid-12 mt-16 gap-y-10">
            <Reveal className="col-span-12 lg:col-span-7">
              <img src="/images/terrace.jpg" alt={t('View over Skopje', 'Поглед над Скопје')} className="aspect-[4/3] w-full border-2 border-ink object-cover shadow-[10px_10px_0_var(--color-cardinal)]" />
            </Reveal>
            <Reveal className="col-span-12 flex flex-col justify-end lg:col-span-4 lg:col-start-9" delay={120}>
              <p className="border-l-4 border-cardinal pl-5 text-[21px] leading-snug font-bold tracking-[-0.02em]">
                {t(
                  'REM is a full-service real estate agency in Skopje working across North Macedonia.',
                  'REM е агенција за недвижности со целосна услуга во Скопје, која работи низ цела Македонија.',
                )}
              </p>
              <p className="mt-6 text-[16px] leading-relaxed text-graphite">
                {t(
                  'We help property owners and investors achieve a hassle-free experience, from furnishing and onboarding to long-term care. Buy or sell apartments, houses and land, rent short or long term, and let us furnish, clean and manage your property end to end.',
                  'Им помагаме на сопствениците и инвеститорите да имаат безгрижно искуство, од опремување и вклучување до долгорочна грижа. Купете или продадете станови, куќи и земјиште, издавајте краткорочно или долгорочно, а ние ќе го опремиме, исчистиме и менаџираме имотот.',
                )}
              </p>
              <p className="mono mt-8 w-fit border-2 border-ink px-3 py-2 text-[12px] font-bold uppercase">{tx(CONTACT.address)}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t-2 border-ink bg-white py-24 md:py-36">
        <div className="container-rem">
          <Reveal>
            <Eyebrow>{t('What guides us', 'Што нè води')}</Eyebrow>
          </Reveal>
          <div data-fit-group className="mt-12 grid grid-cols-1 gap-[2px] overflow-hidden border-2 border-ink bg-ink md:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 90} className="group bg-white p-8 pt-10 transition-colors duration-300 hover:bg-cardinal hover:text-white md:min-h-80">
                <span className="mono text-[12px] font-bold text-cardinal group-hover:text-white">[0{i + 1}]</span>
                <h3 className="display mt-16 text-[30px] xl:text-[34px]">{v.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-graphite group-hover:text-white">{v.text}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-12">
            <Button to="/contact" arrow>
              {t('Meet the team', 'Запознајте го тимот')}
            </Button>
          </div>
        </div>
      </section>
      <WhyRem />
      <HowItWorks />
      <FinalCta />
    </>
  )
}
