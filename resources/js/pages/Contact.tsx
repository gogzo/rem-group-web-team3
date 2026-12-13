import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { InstagramIcon } from '../components/Footer'
import InquiryForm, { TOPICS, type TopicId } from '../components/InquiryForm'
import { Dot, Eyebrow, Reveal } from '../components/ui'
import { usePage } from '@inertiajs/react'
import type { PropertySummary } from '../data'
import { useContact } from '../lib/site'
import { useLang } from '../lib/i18n'
import { useRoute } from '../lib/links'

export default function Contact() {
  const route = useRoute()
  const { t, tx } = useLang()
  const CONTACT = useContact()
  const { inquiryProperty } = usePage<{ inquiryProperty: PropertySummary | null }>().props
  const q = route.query.get('service') as TopicId | null
  const initial = q && TOPICS.some((x) => x.id === q) ? q : 'buy'
  // ?property=<slug> preselects an inquiry about that property (looked up by ContactController).
  const rows = [
    { icon: Phone, label: t('Phone', 'Телефон'), value: CONTACT.phone, href: CONTACT.phoneHref },
    { icon: Mail, label: t('Email', 'Е-пошта'), value: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: InstagramIcon, label: 'Instagram', value: CONTACT.instagram, href: CONTACT.instagramHref },
    { icon: MapPin, label: t('Office', 'Канцеларија'), value: tx(CONTACT.address) },
  ]
  return (
    <section className="border-t-2 border-ink bg-white pt-36 pb-24 md:pt-44 md:pb-36">
      <div className="container-rem grid-12 gap-y-16">
        <Reveal className="col-span-12 lg:col-span-5">
          <Eyebrow>{t('Contact & inquiry', 'Контакт и барање')}</Eyebrow>
          <h1 className="display mt-8 text-[48px] md:text-[88px] lg:text-[56px] xl:text-[68px]">
            {t("Let's talk", 'Да разговараме')}
            <Dot />
          </h1>
          <p className="mt-8 max-w-md border-l-4 border-cardinal pl-5 text-[18px] leading-relaxed text-graphite">
            {t(
              'Tell us what you need. The form adapts to your service, so we can come back with a useful answer the first time.',
              'Кажете ни што ви треба. Формуларот се прилагодува на услугата, за да ви одговориме корисно уште првиот пат.',
            )}
          </p>
          <ul className="mt-12 border-2 border-b-0 border-ink">
            {rows.map((r) => {
              const inner = (
                <>
                  <r.icon size={20} />
                  <span className="mono w-24 shrink-0 text-[11px] font-bold uppercase text-graphite group-hover:text-white/70">{r.label}</span>
                  <span className="min-w-0 truncate text-[16px] font-extrabold">{r.value}</span>
                </>
              )
              return (
                <li key={r.label} className="border-b-2 border-ink">
                  {r.href ? (
                    <a href={r.href} target={r.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="group flex items-center gap-4 px-5 py-5 transition-colors duration-200 hover:bg-ink hover:text-white">
                      {inner}
                    </a>
                  ) : (
                    <div className="group flex items-center gap-4 px-5 py-5">{inner}</div>
                  )}
                </li>
              )
            })}
          </ul>
          <p className="mono mt-8 flex items-start gap-3 text-[12px] leading-relaxed text-graphite">
            <Clock size={17} className="mt-0.5 shrink-0" /> {tx(CONTACT.area)}
          </p>
        </Reveal>
        <Reveal className="col-span-12 lg:col-span-6 lg:col-start-7" delay={120}>
          <div className="border-2 border-ink bg-white p-6 shadow-[10px_10px_0_var(--color-ink)] md:p-10">
            <InquiryForm initialTopic={initial} property={inquiryProperty ?? undefined} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
