/**
 * Motion and interaction prototype (/prototype, /mk/prototype). Not linked from the menu, not in the sitemap,
 * noindex. Every section shows one idea that could move to the real pages, on real data (listings, services,
 * areas from the database). Built without an animation library: CSS transitions, a small spring
 * (components/proto/motion.ts), IntersectionObserver and View Transitions. Everything falls back to a static
 * page with reduced motion, and the mouse effects stay off on touch screens.
 */
import { useEffect, useRef } from 'react'
import { usePage } from '@inertiajs/react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { type PropertySummary } from '../data'
import { useLang } from '../lib/i18n'
import { useSite } from '../lib/site'
import { Button } from '../components/ui'
import { CountStat, Cursor, KineticHeading, Magnetic, ScrollProgressBar, VelocityTicker, WaveText } from '../components/proto/Effects'
import { AreaExplorer, CompareSlider, HorizontalGallery, IncomeCalculator, ServicesCarousel, StickyStory } from '../components/proto/Sections'
import { createSpring, useFinePointer, useReducedMotion, useScrollFrame } from '../components/proto/motion'

type Props = { properties: PropertySummary[]; propertyCount: number }

function useFeatures() {
  const { t } = useLang()
  return [
    { id: 'hero', title: t('Kinetic type', 'Кинетичка типографија'), note: t('Words rise in, the photo follows the mouse', 'Зборовите влегуваат, фотографијата го следи глушецот') },
    { id: 'numbers', title: t('Counting numbers', 'Броеви што бројат'), note: t('Real figures from the database', 'Вистински бројки од базата') },
    { id: 'story', title: t('Scroll story', 'Приказна при скрол'), note: t('A pinned section steps through the process', 'Закачен дел што оди низ процесот') },
    { id: 'gallery', title: t('Horizontal gallery', 'Хоризонтална галерија'), note: t('Vertical scroll moves the listings sideways', 'Скролот надолу ги движи огласите настрана') },
    { id: 'compare', title: t('Before / after', 'Пред / после'), note: t('Drag to compare render and result', 'Влечи за да споредиш') },
    { id: 'calculator', title: t('Income calculator', 'Калкулатор на приход'), note: t('Results roll to the new value', 'Резултатите се тркалаат до новата вредност') },
    { id: 'map', title: t('Area map', 'Мапа на локации'), note: t('Listings rearrange with View Transitions', 'Огласите се преуредуваат со View Transitions') },
    { id: 'ticker', title: t('Scroll-speed ticker', 'Лента по брзината на скролот'), note: t('Faster scroll, faster text; scroll up, it turns back', 'Побрз скрол, побрз текст; нагоре, се враќа') },
    { id: 'services', title: t('Drag carousel', 'Вртелешка со влечење'), note: t('Momentum, snapping and friction at the ends', 'Замав, застанување и триење на краевите') },
    { id: 'cta', title: t('Magnetic call to action', 'Магнетен повик'), note: t('Letters and the button follow the pointer', 'Буквите и копчето го следат покажувачот') },
  ]
}

/** Small label naming the idea a section demonstrates. */
function Tag({ n, children, light }: { n: number; children: string; light?: boolean }) {
  return (
    <p className={`mono flex items-center gap-2.5 text-[12px] font-bold uppercase ${light ? 'text-white' : 'text-ink'}`}>
      <span className={`size-2.5 ${light ? 'bg-white' : 'bg-cardinal'}`} aria-hidden />[{String(n).padStart(2, '0')}] {children}
    </p>
  )
}

function Hero() {
  const { t } = useLang()
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const block = useRef<HTMLDivElement>(null)
  const scaleBox = useRef<HTMLDivElement>(null)

  // The photo leans towards the mouse and the red block away from it (two layers, a spring each).
  useEffect(() => {
    const el = section.current
    if (!el || !fine || reduce) return
    let x = 0
    let y = 0
    const write = () => {
      if (photo.current) photo.current.style.transform = `translate3d(${x * 14}px, ${y * 14}px, 0)`
      if (block.current) block.current.style.transform = `translate3d(${x * -22}px, ${y * -22}px, 0)`
    }
    const sx = createSpring((v) => ((x = v), write()), { stiffness: 90, damping: 16 })
    const sy = createSpring((v) => ((y = v), write()), { stiffness: 90, damping: 16 })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      sx.set((e.clientX - r.left) / r.width - 0.5)
      sy.set((e.clientY - r.top) / r.height - 0.5)
    }
    const leave = () => (sx.set(0), sy.set(0))
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      sx.stop()
      sy.stop()
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [fine, reduce])

  // While the hero scrolls away, the photo settles from a slight zoom.
  useScrollFrame(section, 'pass', (p) => {
    if (reduce || !scaleBox.current) return
    scaleBox.current.style.transform = `scale(${1.1 - Math.min(p, 0.6) * 0.16})`
  })

  return (
    <section ref={section} id="hero" className="relative overflow-hidden bg-white pt-36 pb-20 md:pt-44 md:pb-28">
      <div className="container-rem grid-12 items-center gap-y-14">
        <div className="col-span-12 lg:col-span-7">
          <Tag n={1}>{t('Prototype · motion and interactions', 'Прототип · анимации и интеракции')}</Tag>
          <KineticHeading
            as="h1"
            className="display mt-8 text-[clamp(44px,9vw,128px)]"
            lines={[t('Real estate.', 'Недвижности.'), { text: t('In motion.', 'Во движење.'), className: 'outline-text-ink' }]}
          />
          <p className="mt-8 max-w-xl border-l-4 border-cardinal pl-5 text-[18px] leading-relaxed font-medium md:text-[19px]">
            {t(
              'Every movement on this page is an idea for the real site. Scroll slowly, move the mouse, drag things around.',
              'Секое движење на оваа страница е идеја за вистинскиот сајт. Скролајте полека, движете го глушецот, влечете ги работите.',
            )}
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Magnetic>
              <Button href="#gallery" arrow>
                {t('See the listings', 'Види ги огласите')}
              </Button>
            </Magnetic>
            <Magnetic>
              <Button href="#calculator" variant="outline">
                {t('Try the calculator', 'Пробај го калкулаторот')}
              </Button>
            </Magnetic>
          </div>
        </div>
        <div className="relative col-span-12 lg:col-span-5">
          <div ref={block} className="absolute -top-5 -right-5 hidden h-3/4 w-1/2 bg-cardinal will-change-transform md:block" aria-hidden />
          <div ref={photo} className="relative overflow-hidden border-2 border-ink bg-ink will-change-transform">
            <div ref={scaleBox} className="will-change-transform" style={{ transform: reduce ? undefined : 'scale(1.1)' }}>
              <img src="/images/hero.jpg" alt={t('Contemporary villa at dusk', 'Современа вила во самрак')} className="aspect-[4/5] w-full object-cover" />
            </div>
            <span className="mono absolute top-0 left-0 hidden border-r-2 border-b-2 border-ink bg-white px-3 py-1.5 text-[11px] font-bold uppercase pointer-fine:block">
              {t('Move the mouse', 'Движи го глушецот')}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function FeatureIndex() {
  const { t } = useLang()
  const features = useFeatures()
  return (
    <section className="border-y-2 border-ink bg-white">
      <div className="container-rem py-10">
        <p className="mono mb-6 text-[12px] font-bold uppercase text-graphite">{t('On this page', 'На оваа страница')}</p>
        <ol className="grid gap-[2px] border-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-5">
          {features.map((f, i) => (
            <li key={f.id} className="bg-white">
              <a href={`#${f.id}`} className="group flex h-full min-h-28 flex-col p-4 transition-colors duration-200 hover:bg-ink hover:text-white">
                <span className="flex items-center justify-between">
                  <span className="mono text-[11px] font-bold text-cardinal">[{String(i + 1).padStart(2, '0')}]</span>
                  <ArrowDownRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </span>
                <span className="mt-3 text-[15px] leading-tight font-extrabold uppercase">{f.title}</span>
                <span className="mt-1 text-[13px] leading-snug text-graphite group-hover:text-white/70">{f.note}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default function Prototype() {
  const { t } = useLang()
  const { properties, propertyCount } = usePage<Props>().props
  const { areas, services } = useSite()

  return (
    <>
      <ScrollProgressBar />
      <Cursor />
      <Hero />
      <FeatureIndex />

      <section id="numbers" className="scroll-mt-24 bg-porcelain py-20 md:py-28">
        <div className="container-rem">
          <Tag n={2}>{t('Counting numbers', 'Броеви што бројат')}</Tag>
          <div className="mt-10 grid grid-cols-2 gap-[2px] border-2 border-ink bg-ink lg:grid-cols-4">
            <CountStat value={propertyCount} label={t('Listings online', 'Активни огласи')} />
            <CountStat value={services.length} label={t('Services', 'Услуги')} />
            <CountStat value={areas.length} label={t('Areas', 'Локации')} />
            <CountStat value={50} prefix="€" label={t('Fixed monthly fee, long-term rentals', 'Фиксен месечен надомест, долгорочен закуп')} />
          </div>
        </div>
      </section>

      <section id="story" className="scroll-mt-24 border-t-2 border-ink bg-white pt-20 md:pt-28">
        <div className="container-rem">
          <Tag n={3}>{t('Scroll story', 'Приказна при скрол')}</Tag>
          <KineticHeading className="display mt-6 max-w-4xl text-[clamp(36px,6vw,80px)]" lines={[t('How we look after', 'Како се грижиме'), t('your property', 'за вашиот имот')]} />
          <div className="mt-12 pb-20 lg:mt-0 lg:pb-0">
            <StickyStory />
          </div>
        </div>
      </section>

      <section id="gallery" className="scroll-mt-20 border-y-2 border-ink bg-porcelain">
        <HorizontalGallery properties={properties} />
      </section>

      <section id="compare" className="scroll-mt-24 bg-white py-20 md:py-28">
        <div className="container-rem grid-12 items-end gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <Tag n={5}>{t('Before / after', 'Пред / после')}</Tag>
            <KineticHeading className="display mt-6 text-[clamp(36px,5vw,64px)]" lines={[t('From render', 'Од визуелизација'), t('to reality', 'до реалност')]} />
            <p className="mt-6 text-[16px] leading-relaxed text-graphite">
              {t('Drag the handle, or focus it and use the arrow keys.', 'Повлечете ја рачката, или фокусирајте ја и користете ги стрелките.')}
            </p>
          </div>
          <div className="col-span-12 lg:col-span-8">
            <CompareSlider />
          </div>
        </div>
      </section>

      <section id="calculator" className="scroll-mt-24 border-y-2 border-ink bg-porcelain py-20 md:py-28">
        <div className="container-rem">
          <Tag n={6}>{t('Income calculator', 'Калкулатор на приход')}</Tag>
          <KineticHeading className="display mt-6 mb-12 max-w-4xl text-[clamp(36px,6vw,80px)]" lines={[t('What could', 'Колку може'), t('your property earn?', 'да заработи вашиот имот?')]} />
          <IncomeCalculator />
        </div>
      </section>

      <section id="map" className="scroll-mt-24 bg-white py-20 md:py-28">
        <div className="container-rem">
          <Tag n={7}>{t('Area map', 'Мапа на локации')}</Tag>
          <KineticHeading className="display mt-6 mb-12 max-w-4xl text-[clamp(36px,6vw,80px)]" lines={[t('Pick an area,', 'Изберете локација,'), t('watch them move', 'гледајте како се движат')]} />
          <AreaExplorer properties={properties} />
        </div>
      </section>

      <section id="ticker" className="scroll-mt-24 border-y-2 border-ink bg-ink py-16 text-white md:py-24">
        <div className="container-rem mb-10">
          <Tag n={8} light>
            {t('Scroll-speed ticker', 'Лента по брзината на скролот')}
          </Tag>
        </div>
        <VelocityTicker
          items={[t('Sales', 'Продажба'), t('Rentals', 'Издавање'), t('Management', 'Менаџирање'), t('Furnishing', 'Опремување'), t('3D Visualization', '3D визуелизација'), t('Cleaning', 'Чистење')]}
        />
        <p className="container-rem mono mt-10 text-[12px] text-white/60">{t('Scroll faster and it speeds up; scroll up and it runs back.', 'Скролај побрзо и забрзува; скролај нагоре и се враќа.')}</p>
      </section>

      <section id="services" className="scroll-mt-24 bg-white py-20 md:py-28">
        <div className="container-rem">
          <Tag n={9}>{t('Drag carousel', 'Вртелешка со влечење')}</Tag>
          <KineticHeading className="display mt-6 mb-12 max-w-4xl text-[clamp(36px,6vw,80px)]" lines={[t('Everything a property', 'Сè што му треба'), t('needs', 'на еден имот')]} />
          <ServicesCarousel />
        </div>
      </section>

      <section id="cta" className="scroll-mt-20 border-t-2 border-ink bg-cardinal py-24 text-white md:py-36">
        <div className="container-rem">
          <Tag n={10} light>
            {t('Magnetic call to action', 'Магнетен повик')}
          </Tag>
          <h2 className="display mt-8 text-[clamp(44px,9vw,136px)] leading-[1.02]">
            <WaveText text={t("Let's make it real.", 'Да го направиме вистинско.')} />
          </h2>
          <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Magnetic strength={0.45}>
              <Button to="/contact" variant="light" arrow className="h-15 px-8 text-[14px]">
                {t('Request a proposal', 'Побарај понуда')}
              </Button>
            </Magnetic>
            <a href="#hero" className="mono link-u inline-flex min-h-11 items-center gap-1.5 text-[12px] font-bold uppercase">
              {t('Back to the top', 'Назад на врвот')} <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
