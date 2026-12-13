import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { useContact, useServices } from '../lib/site'
import { useLang } from '../lib/i18n'
import { Link, useLocalize } from '../lib/links'
import { LangSwitch } from './Header'
import { Logo } from './ui'

export function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
    </svg>
  )
}

/** Official WhatsApp glyph (filled, as per brand guidelines). */
export function WhatsAppIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  )
}

export default function Footer() {
  const { t, tx } = useLang()
  const CONTACT = useContact()
  const SERVICES = useServices()
  const localize = useLocalize()
  const col = 'mono border-b-2 border-white/35 pb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-white'
  // FIX (touch targets): on phones each footer link was an 18px-tall target; now 44px (rows lose their gap instead).
  const lnk = 'link-u inline-flex min-h-11 items-center text-[15px] text-white/80 transition-colors hover:text-white md:min-h-0'
  return (
    <footer className="border-t-2 border-ink bg-ink text-white">
      <div className="container-rem pt-20 pb-10 md:pt-28">
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-4">
            <Logo light className="h-14 w-[190.6px]" />
            <p className="mt-8 max-w-sm text-[16px] leading-relaxed text-white/70">
              {t(
                'A complete 360° property partner in Skopje and across North Macedonia. Sales, rentals, management, furnishing and care, handled by one trusted team.',
                'Целосен 360° партнер за недвижности во Скопје и низ Македонија. Продажба, издавање, менаџирање, опремување и грижа, од еден доверлив тим.',
              )}
            </p>
            <div className="mt-8 flex items-center gap-3">
              <a
                href={CONTACT.instagramHref}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="grid size-11 place-items-center border-2 border-white transition-colors duration-200 hover:border-cardinal hover:bg-cardinal"
              >
                <InstagramIcon />
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                aria-label="Email"
                className="grid size-11 place-items-center border-2 border-white transition-colors duration-200 hover:border-cardinal hover:bg-cardinal"
              >
                <Mail size={18} strokeWidth={1.5} />
              </a>
              <a
                href={CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp}` : localize('/contact')}
                target={CONTACT.whatsapp ? '_blank' : undefined}
                rel="noreferrer"
                aria-label="WhatsApp"
                className="grid size-11 place-items-center border-2 border-white transition-colors duration-200 hover:border-cardinal hover:bg-cardinal"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </div>
          <div className="col-span-6 md:col-span-3 lg:col-span-2">
            <p className={col}>{t('Properties', 'Имоти')}</p>
            <ul className="mt-4 md:mt-6 md:space-y-3">
              <li><Link className={lnk} to="/properties?deal=sale">{t('For sale', 'За продажба')}</Link></li>
              <li><Link className={lnk} to="/properties?deal=rent">{t('For rent', 'За издавање')}</Link></li>
              <li><Link className={lnk} to="/properties?deal=short">{t('Short-term stays', 'Краток престој')}</Link></li>
              <li><Link className={lnk} to="/properties?saved=1">{t('Saved', 'Зачувани')}</Link></li>
              <li><Link className={lnk} to="/contact?service=submit">{t('Submit a property', 'Пријави имот')}</Link></li>
            </ul>
          </div>
          <div className="col-span-6 md:col-span-4 lg:col-span-3">
            <p className={col}>{t('Services', 'Услуги')}</p>
            <ul className="mt-4 md:mt-6 md:space-y-3">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link className={lnk} to={`/services/${s.slug}`}>
                    {tx(s.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-12 md:col-span-5 lg:col-span-3">
            <p className={col}>{t('Contact', 'Контакт')}</p>
            <ul className="mt-4 text-[15px] text-white/80 md:mt-6 md:space-y-4">
              <li>
                <a href={CONTACT.phoneHref} className="flex min-h-11 items-center gap-3 hover:text-white md:min-h-0">
                  <Phone size={17} strokeWidth={1.5} /> {CONTACT.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`} className="flex min-h-11 items-center gap-3 hover:text-white md:min-h-0">
                  <Mail size={17} strokeWidth={1.5} /> {CONTACT.email}
                </a>
              </li>
              <li>
                <a href={CONTACT.instagramHref} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 hover:text-white md:min-h-0">
                  <InstagramIcon size={17} /> {CONTACT.instagram}
                </a>
              </li>
              <li className="flex items-start gap-3 py-2.5 md:py-0">
                <MapPin size={17} strokeWidth={1.5} className="mt-0.5 shrink-0" /> {tx(CONTACT.address)}
              </li>
            </ul>
            <p className="mt-6 text-[13px] leading-relaxed text-white/50">{tx(CONTACT.area)}</p>
          </div>
        </div>

        <Link
          to="/contact"
          className="group mt-20 flex items-end justify-between gap-6 border-t-2 border-white pt-10"
        >
          <span className="display min-w-0 text-[48px] transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:translate-x-3 md:text-[104px] xl:text-[168px]">
            {t("Let's talk", 'Да разговараме')}
            <span className="text-cardinal">.</span>
          </span>
          <span className="mb-3 grid size-14 shrink-0 place-items-center border-2 border-white bg-cardinal transition-all duration-300 group-hover:bg-white group-hover:text-ink md:size-24">
            <ArrowUpRight size={32} strokeWidth={2} className="transition-transform duration-300 group-hover:rotate-45" />
          </span>
        </Link>

        <div className="mono mt-12 flex flex-col gap-5 border-t-2 border-white/35 pt-8 text-[12px] text-white/60 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} REM Real Estate Management. {t('All rights reserved.', 'Сите права задржани.')}</p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="inline-flex min-h-11 items-center hover:text-white md:min-h-0">{t('About', 'За нас')}</Link>
            <Link to="/pricing" className="inline-flex min-h-11 items-center hover:text-white md:min-h-0">{t('Pricing', 'Цени')}</Link>
            <LangSwitch light />
          </div>
        </div>
      </div>
    </footer>
  )
}
