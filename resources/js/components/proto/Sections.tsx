/**
 * The interactive sections of the prototype page. Each one has a plain fallback: with reduced motion (and,
 * where the effect needs room, on narrow screens) the content is shown as a normal list or row.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { flushSync } from 'react-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, MoveHorizontal } from 'lucide-react'
import { priceLabel, type PropertySummary } from '../../data'
import { useLang } from '../../lib/i18n'
import { Link } from '../../lib/links'
import { useServices, useSite } from '../../lib/site'
import { SaveButton, dealLabel } from '../PropertyCard'
import { Icon } from '../ui'
import { TiltCard } from './Effects'
import { EASE_IN_OUT, clamp, createSpring, useInView, useReducedMotion, useScrollFrame, useTweenedNumber, useWide } from './motion'

const eur = (n: number) => '€' + Math.round(n).toLocaleString('de-DE')

/* ------------------------------------------------------------------------------------------------ */
/* 1. A story told while scrolling: the section stays pinned and steps through four stages.          */
/* ------------------------------------------------------------------------------------------------ */

function useStorySteps() {
  const { t } = useLang()
  return [
    {
      title: t('Consultation', 'Разговор и проценка'),
      text: t('We visit the property, listen to your goals and tell you honestly what it can earn.', 'Го посетуваме имотот, ги слушаме вашите цели и искрено ви кажуваме колку може да заработи.'),
      image: '/images/living.jpg',
    },
    {
      title: t('Preparation', 'Подготовка и опремување'),
      text: t('Furnishing, photos and small repairs, so the property is ready for its first guest or tenant.', 'Опремување, фотографии и ситни поправки, за имотот да е подготвен за првиот гостин или закупец.'),
      image: '/images/kitchen.jpg',
    },
    {
      title: t('Guests and tenants', 'Гости и закупци'),
      text: t('Listings, screening, check-ins and cleaning between stays, handled by one team.', 'Огласи, проверка, пријавувања и чистење меѓу престоите, со еден тим.'),
      image: '/images/bedroom.jpg',
    },
    {
      title: t('Reports and care', 'Извештаи и грижа'),
      text: t('Monthly reports with photos, and one person you can always call.', 'Месечни извештаи со фотографии и една личност која секогаш можете да ја повикате.'),
      image: '/images/terrace.jpg',
    },
  ]
}

export function StickyStory() {
  const reduce = useReducedMotion()
  const wide = useWide()
  const steps = useStorySteps()
  const section = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLSpanElement>(null)
  const images = useRef<(HTMLDivElement | null)[]>([])
  const [active, setActive] = useState(0)
  const pinned = wide && !reduce

  useScrollFrame(section, 'pin', (p) => {
    if (!pinned) return
    const n = steps.length
    const index = Math.min(n - 1, Math.floor(p * n))
    setActive((a) => (a === index ? a : index))
    if (rail.current) rail.current.style.transform = `scaleY(${p})`
    images.current.forEach((el, i) => {
      if (!el || i === 0) return
      // Each photo wipes up over the first third of its own stage.
      const local = clamp((p * n - i) / 0.35)
      el.style.clipPath = `inset(${(1 - local) * 100}% 0 0 0)`
      const img = el.firstElementChild as HTMLElement | null
      if (img) img.style.transform = `scale(${1.12 - 0.12 * local})`
    })
  })

  if (!pinned) {
    return (
      <ol className="grid gap-10">
        {steps.map((s, i) => (
          <li key={s.title} className="grid gap-5 md:grid-cols-2 md:items-center">
            <img src={s.image} alt="" loading="lazy" className="aspect-[4/3] w-full border-2 border-ink object-cover" />
            <div>
              <p className="mono text-[12px] font-bold text-cardinal">[0{i + 1}/0{steps.length}]</p>
              <h3 className="display mt-3 text-[34px] md:text-[44px]">{s.title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-graphite">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    )
  }

  return (
    <div ref={section} style={{ height: `${steps.length * 100}vh` }} className="relative">
      <div className="sticky top-20 grid h-[calc(100vh-5rem)] grid-cols-12 items-center gap-10 py-10">
        <div className="col-span-5 flex h-full flex-col justify-center">
          {/* Rolling counter: the digits slide by one row per stage. */}
          <div className="flex items-end gap-4">
            <span className="block h-[1em] overflow-hidden text-[120px] leading-none font-extrabold tracking-[-0.06em]">
              <span className="block transition-transform duration-700" style={{ transform: `translateY(${-active}em)`, transitionTimingFunction: EASE_IN_OUT }}>
                {steps.map((_, i) => (
                  <span key={i} className="block h-[1em]">
                    0{i + 1}
                  </span>
                ))}
              </span>
            </span>
            <span className="mono mb-4 text-[13px] font-bold text-graphite">/ 0{steps.length}</span>
          </div>
          <div className="relative mt-8 min-h-[220px]">
            {steps.map((s, i) => (
              <div
                key={s.title}
                aria-hidden={i !== active}
                className="absolute inset-0 transition-[opacity,transform] duration-500"
                style={{
                  opacity: i === active ? 1 : 0,
                  transform: `translateY(${i === active ? 0 : i < active ? -28 : 28}px)`,
                  transitionTimingFunction: EASE_IN_OUT,
                }}
              >
                <h3 className="display text-[56px] xl:text-[68px]">{s.title}</h3>
                <p className="mt-5 max-w-md text-[18px] leading-relaxed text-graphite">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative col-span-6 col-start-7 h-[min(70vh,640px)]">
          <div className="absolute inset-0 overflow-hidden border-2 border-ink bg-ink shadow-[12px_12px_0_var(--color-cardinal)]">
            {steps.map((s, i) => (
              <div key={s.image} ref={(el) => void (images.current[i] = el)} className="absolute inset-0 overflow-hidden" style={i ? { clipPath: 'inset(100% 0 0 0)' } : undefined}>
                <img src={s.image} alt="" className="h-full w-full object-cover will-change-transform" style={i ? { transform: 'scale(1.12)' } : undefined} />
              </div>
            ))}
          </div>
          {/* Progress rail along the photo. */}
          <span className="absolute top-0 -left-6 h-full w-1 bg-porcelain" aria-hidden>
            <span ref={rail} className="block h-full w-full origin-top bg-cardinal" style={{ transform: 'scaleY(0)' }} />
          </span>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ */
/* 2. Horizontal gallery: scrolling down moves the row of listings sideways (pinned on wide screens). */
/* ------------------------------------------------------------------------------------------------ */

function GalleryCard({ p, index }: { p: PropertySummary; index: number }) {
  const { t, tx, lang } = useLang()
  return (
    <TiltCard className="h-full">
      <Link to={`/property/${p.id}`} data-cursor={t('View', 'Види')} className="group flex h-full flex-col border-2 border-ink bg-white">
        <div className="relative aspect-[4/5] overflow-hidden border-b-2 border-ink bg-porcelain">
          {p.images[0] && (
            <img src={p.images[0]} alt={tx(p.name)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
          )}
          <span className="mono absolute top-3 left-3 border-2 border-ink bg-white px-2 py-1 text-[11px] font-bold uppercase">{dealLabel(p.deal, t)}</span>
          <span className="absolute top-3 right-3">
            <SaveButton id={p.id} />
          </span>
          <span className="mono absolute bottom-3 left-3 border-2 border-ink bg-ink px-2 py-1 text-[11px] font-bold text-white">[{String(index + 1).padStart(2, '0')}]</span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-[20px] leading-[1.1] font-extrabold tracking-[-0.03em] uppercase">{tx(p.name)}</h3>
          <p className="mono mt-2 flex items-center gap-1.5 text-[12px] text-graphite">
            <MapPin size={13} className="shrink-0" /> <span className="truncate">{tx(p.location)}</span>
          </p>
          <p className="mt-auto flex items-center justify-between pt-5 text-[16px] font-extrabold">
            {priceLabel(p, lang)}
            <ArrowUpRight size={20} className="transition-transform duration-300 group-hover:rotate-45" />
          </p>
        </div>
      </Link>
    </TiltCard>
  )
}

export function HorizontalGallery({ properties }: { properties: PropertySummary[] }) {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const wide = useWide()
  const pinned = wide && !reduce
  const section = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const [distance, setDistance] = useState(0)

  useLayoutEffect(() => {
    if (!pinned) return
    const measure = () => setDistance(Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth))
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [pinned, properties.length])

  useScrollFrame(section, 'pin', (p) => {
    if (!pinned || !track.current) return
    track.current.style.transform = `translate3d(${-p * distance}px, 0, 0)`
    if (counter.current) counter.current.textContent = String(Math.min(properties.length, 1 + Math.floor(p * properties.length))).padStart(2, '0')
  })

  const intro = (
    <div className="flex w-[min(80vw,420px)] shrink-0 flex-col justify-center pr-6 lg:w-[420px]">
      <p className="mono text-[12px] font-bold uppercase text-cardinal">[04] {t('Horizontal gallery', 'Хоризонтална галерија')}</p>
      <h2 className="display mt-5 text-[44px] md:text-[64px]">
        {t('Scroll down,', 'Скролај надолу,')} <span className="text-cardinal">{t('move sideways', 'движи се настрана')}</span>
      </h2>
      <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-graphite">
        {t('Real listings from the database. Cards tilt towards the mouse; the heart saves a listing to your list.', 'Вистински огласи од базата. Картичките се навалуваат кон глушецот; срцето го зачувува огласот во вашата листа.')}
      </p>
      {pinned && (
        <p className="mono mt-8 text-[13px] font-bold">
          <span ref={counter}>01</span> / {String(properties.length).padStart(2, '0')}
        </p>
      )}
    </div>
  )

  if (!pinned) {
    return (
      <div className="container-rem py-20">
        {intro}
        <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:thin]">
          {properties.map((p, i) => (
            <div key={p.id} className="w-[78vw] max-w-[340px] shrink-0 snap-start">
              <GalleryCard p={p} index={i} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div ref={section} style={{ height: `calc(${distance}px + 100vh - 5rem)` }} className="relative">
      <div className="sticky top-20 flex h-[calc(100vh-5rem)] items-center overflow-hidden">
        <div ref={track} className="flex items-stretch gap-6 pr-[8vw] pl-[max(40px,calc((100vw-1280px)/2+40px))] will-change-transform">
          {intro}
          {properties.map((p, i) => (
            <div key={p.id} className="w-[340px] shrink-0 xl:w-[360px]">
              <GalleryCard p={p} index={i} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ */
/* 3. Before / after slider: drag (or use the arrow keys) to compare a 3D render with the result.     */
/* ------------------------------------------------------------------------------------------------ */

export function CompareSlider() {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(50)
  const [focused, setFocused] = useState(false)
  const touched = useRef(false)
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -25% 0px')

  // A one-time hint when it first comes into view: the handle sweeps right, left and back to the middle.
  useEffect(() => {
    if (!inView || reduce || touched.current) return
    const keys = [50, 74, 28, 50]
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      if (touched.current) return
      const k = clamp((now - t0) / 1800)
      const seg = Math.min(keys.length - 2, Math.floor(k * (keys.length - 1)))
      const local = k * (keys.length - 1) - seg
      const e = local < 0.5 ? 4 * local ** 3 : 1 - (-2 * local + 2) ** 3 / 2
      setPos(keys[seg] + (keys[seg + 1] - keys[seg]) * e)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, reduce])

  const fromPointer = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    setPos(clamp((clientX - r.left) / r.width) * 100)
  }

  return (
    <div ref={ref}>
      <div
        ref={box}
        data-cursor={t('Drag', 'Влечи')}
        className="relative aspect-[4/3] cursor-ew-resize touch-pan-y overflow-hidden border-2 border-ink bg-ink select-none md:aspect-[16/9]"
        onPointerDown={(e) => {
          touched.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          fromPointer(e.clientX)
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e.clientX)}
      >
        <img src="/images/living.jpg" alt={t('Finished living room', 'Завршена дневна соба')} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        {/* "Before": the same room drawn like a 3D render (desaturated, blueprint grid). */}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} aria-hidden>
          <img src="/images/living.jpg" alt="" className="h-full w-full object-cover [filter:grayscale(1)_contrast(1.35)_brightness(1.15)]" draggable={false} />
          <div className="absolute inset-0 bg-[#1d3b5c] mix-blend-multiply opacity-60" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.18)_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>
        <span className="mono absolute top-4 left-4 border-2 border-white bg-ink px-2.5 py-1 text-[11px] font-bold uppercase text-white">{t('3D render', '3D визуелизација')}</span>
        <span className="mono absolute top-4 right-4 border-2 border-ink bg-white px-2.5 py-1 text-[11px] font-bold uppercase">{t('Delivered', 'Реализирано')}</span>
        {/* Handle */}
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${pos}%` }} aria-hidden>
          <span className={`absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center border-2 border-ink bg-cardinal text-white ${focused ? 'outline-4 outline-offset-2 outline-white' : ''}`}>
            <MoveHorizontal size={22} />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(pos)}
          onChange={(e) => {
            touched.current = true
            setPos(+e.target.value)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-label={t('Compare render and result', 'Спореди визуелизација и резултат')}
          className="sr-only"
        />
      </div>
      <p className="mono mt-3 text-[11px] text-graphite">{t('Illustration: the "render" side is the same photo, styled.', 'Илустрација: страната „визуелизација“ е истата фотографија, обработена.')}</p>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ */
/* 4. Income calculator: results roll to the new value as you move the sliders.                      */
/* ------------------------------------------------------------------------------------------------ */

function Slider({ label, value, min, max, step, format, onChange }: { label: string; value: number; min: number; max: number; step: number; format: (v: number) => string; onChange: (v: number) => void }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4">
        <span className="mono text-[11px] font-bold uppercase text-graphite">{label}</span>
        <span className="text-[22px] font-extrabold tracking-[-0.03em] tabular-nums">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="proto-range mt-3 w-full"
        style={{ '--p': `${pct}%` } as CSSProperties}
      />
    </label>
  )
}

export function IncomeCalculator() {
  const { t } = useLang()
  const [nightly, setNightly] = useState(65)
  const [occupancy, setOccupancy] = useState(70)
  const [rent, setRent] = useState(550)
  const shortTerm = nightly * 30.4 * (occupancy / 100)
  const longTerm = Math.max(0, rent - 50)
  const shortShown = useTweenedNumber(shortTerm)
  const longShown = useTweenedNumber(longTerm)
  const max = Math.max(shortTerm, longTerm, 1)

  return (
    <div className="grid gap-10 border-2 border-ink bg-white p-6 md:p-10 lg:grid-cols-2">
      <div className="grid content-start gap-8">
        <Slider label={t('Price per night', 'Цена по ноќ')} value={nightly} min={25} max={200} step={5} format={eur} onChange={setNightly} />
        <Slider label={t('Occupancy', 'Пополнетост')} value={occupancy} min={30} max={95} step={1} format={(v) => `${v}%`} onChange={setOccupancy} />
        <Slider label={t('Long-term monthly rent', 'Месечна кирија (долгорочно)')} value={rent} min={200} max={2000} step={25} format={eur} onChange={setRent} />
      </div>
      <div className="grid content-start gap-6">
        {[
          { key: 'short', label: t('Short-term, gross per month', 'Краткорочно, бруто месечно'), value: shortShown, raw: shortTerm, note: t('REM fee: tailored proposal', 'Надомест за REM: прилагодена понуда'), tone: 'bg-cardinal' },
          { key: 'long', label: t('Long-term, after the €50 REM fee', 'Долгорочно, по €50 надомест за REM'), value: longShown, raw: longTerm, note: t('Fixed fee, published on the pricing page', 'Фиксен износ, објавен на страницата Цени'), tone: 'bg-ink' },
        ].map((r) => (
          <div key={r.key} className="border-t-2 border-ink pt-5">
            <p className="mono text-[11px] font-bold uppercase text-graphite">{r.label}</p>
            <p className="mt-2 text-[clamp(40px,6vw,64px)] leading-none font-extrabold tracking-[-0.05em] tabular-nums" aria-live="polite">
              {eur(r.value)}
            </p>
            <div className="mt-4 h-3 w-full bg-porcelain" aria-hidden>
              <div className={`h-full origin-left ${r.tone} transition-transform duration-500`} style={{ transform: `scaleX(${r.raw / max})`, transitionTimingFunction: EASE_IN_OUT }} />
            </div>
            <p className="mt-2 text-[13px] text-graphite">{r.note}</p>
          </div>
        ))}
        <p className="mono text-[11px] leading-relaxed text-graphite">
          {t('An illustration before costs and taxes, not an offer.', 'Илустративна пресметка пред трошоци и даноци, не е понуда.')}
        </p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ */
/* 5. Area map: pick an area and the listings rearrange themselves (View Transitions).                */
/* ------------------------------------------------------------------------------------------------ */

/** Schematic positions (percent of the map), not to scale. Ohrid sits in its own inset. */
const SPOTS: Record<string, { x: number; y: number; above?: boolean }> = {
  karpos: { x: 30, y: 44, above: true }, // label above the point, so it never meets Centar's label on phones
  centar: { x: 50, y: 50 },
  aerodrom: { x: 70, y: 62 },
  'skopje-suburbs': { x: 82, y: 26 },
  ohrid: { x: 14, y: 80 },
}

export function AreaExplorer({ properties }: { properties: PropertySummary[] }) {
  const { t, tx, lang } = useLang()
  const reduce = useReducedMotion()
  const { areas } = useSite()
  const [area, setArea] = useState<string | null>(null)
  const counts = properties.reduce<Record<string, number>>((m, p) => ((m[p.area] = (m[p.area] ?? 0) + 1), m), {})
  const shown = area ? properties.filter((p) => p.area === area) : properties

  // The cards keep a view-transition-name, so the browser morphs each one from its old place to its new one.
  const pick = (next: string | null) => {
    const apply = () => flushSync(() => setArea((a) => (a === next ? null : next)))
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (!reduce && doc.startViewTransition) doc.startViewTransition(apply)
    else apply()
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-5">
        <div className="relative aspect-[5/4] overflow-hidden border-2 border-ink bg-porcelain">
          <svg viewBox="0 0 500 400" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <pattern id="proto-grid" width="25" height="25" patternUnits="userSpaceOnUse">
                <path d="M25 0H0V25" fill="none" stroke="rgba(34,34,34,0.08)" />
              </pattern>
            </defs>
            <rect width="500" height="400" fill="url(#proto-grid)" />
            {/* Vardar */}
            <path d="M0 175 C 90 150, 140 205, 230 185 S 380 150, 500 190" fill="none" stroke="#9db7cc" strokeWidth="14" strokeLinecap="round" />
            {/* Vodno */}
            <path d="M190 330 L 250 255 L 315 330 Z" fill="none" stroke="#222" strokeWidth="2" strokeDasharray="5 5" />
            {/* Ohrid inset */}
            <rect x="12" y="270" width="120" height="118" fill="#fff" stroke="#222" strokeWidth="2" />
            <ellipse cx="62" cy="335" rx="30" ry="40" fill="#9db7cc" />
          </svg>
          <span className="mono absolute right-3 bottom-3 text-[10px] font-bold uppercase text-graphite">{t('Schematic, not to scale', 'Шематски, не во размер')}</span>
          <span className="mono absolute top-3 left-3 text-[10px] font-bold uppercase text-graphite">{t('Skopje', 'Скопје')}</span>
          {areas.map((a) => {
            const s = SPOTS[a.value]
            if (!s) return null
            const on = area === a.value
            const n = counts[a.value] ?? 0
            // Labels near an edge line up with that edge, so they stay inside the map on narrow screens.
            const align = s.x < 25 ? 'left-0' : s.x > 70 ? 'right-0' : 'left-1/2 -translate-x-1/2'
            return (
              <button
                key={a.value}
                type="button"
                onClick={() => pick(a.value)}
                aria-pressed={on}
                disabled={n === 0}
                className="group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center disabled:cursor-default disabled:opacity-40"
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
              >
                <span className="relative grid size-5 place-items-center">
                  {n > 0 && !reduce && <span className="proto-pulse absolute inset-0 rounded-full bg-cardinal" aria-hidden />}
                  <span className={`relative size-5 rounded-full border-2 border-ink transition-colors duration-200 ${on ? 'bg-ink' : 'bg-cardinal'}`} />
                </span>
                <span className={`mono absolute ${s.above ? 'bottom-9' : 'top-9'} ${align} border-2 border-ink px-2 py-0.5 text-[11px] font-bold whitespace-nowrap uppercase transition-colors duration-200 ${on ? 'bg-ink text-white' : 'bg-white group-hover:bg-ink group-hover:text-white'}`}>
                  {tx(a.label)} · {n}
                </span>
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => pick(null)} className={`mono min-h-11 border-2 border-ink px-3 text-[12px] font-bold uppercase transition-colors ${area ? 'bg-white hover:bg-ink hover:text-white' : 'bg-ink text-white'}`}>
            {t('All areas', 'Сите локации')} · {properties.length}
          </button>
          <p className="text-[14px] text-graphite">{t('Tap a point on the map.', 'Допрете точка на мапата.')}</p>
        </div>
      </div>
      <ul className="grid min-w-0 grid-cols-1 content-start gap-4 sm:grid-cols-2 lg:col-span-7">
        {shown.map((p) => (
          <li key={p.id} style={{ viewTransitionName: `proto-${p.id}` }}>
            <Link to={`/property/${p.id}`} data-cursor={t('View', 'Види')} className="group flex gap-4 border-2 border-ink bg-white p-3 transition-colors duration-200 hover:bg-ink hover:text-white">
              {p.images[0] && <img src={p.images[0]} alt="" loading="lazy" className="size-24 shrink-0 border-2 border-ink object-cover" />}
              <span className="min-w-0">
                <span className="block text-[16px] leading-tight font-extrabold uppercase">{tx(p.name)}</span>
                <span className="mono mt-1 block truncate text-[11px] text-graphite group-hover:text-white/70">{tx(p.location)}</span>
                <span className="mt-2 block text-[14px] font-extrabold">{priceLabel(p, lang)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------------ */
/* 6. Services carousel: drag it (with momentum and snapping), or use the buttons / arrow keys.       */
/* ------------------------------------------------------------------------------------------------ */

export function ServicesCarousel() {
  const { t, tx } = useLang()
  const services = useServices()
  const reduce = useReducedMotion()
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [last, setLast] = useState(0) // highest index the track can scroll to, measured after render
  const state = useRef({ x: 0, spring: null as ReturnType<typeof createSpring> | null })

  const step = () => {
    const first = track.current?.children[0] as HTMLElement | undefined
    return first ? first.offsetWidth + 20 : 1
  }
  const maxIndex = () => {
    const v = viewport.current?.clientWidth ?? 0
    return Math.max(0, Math.ceil(((track.current?.scrollWidth ?? 0) - v) / step()))
  }
  const write = (x: number) => {
    state.current.x = x
    if (track.current) track.current.style.transform = `translate3d(${x}px,0,0)`
  }

  useEffect(() => {
    state.current.spring = createSpring(write, { stiffness: 210, damping: 26 })
    return () => state.current.spring?.stop()
  }, [])
  useLayoutEffect(() => {
    const measure = () => setLast(maxIndex())
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [services.length])

  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(maxIndex(), i))
    setIndex(next)
    const target = -next * step()
    if (reduce) state.current.spring?.jump(target)
    else state.current.spring?.set(target)
  }

  // Dragging: the track follows the finger; past the ends it moves with friction. On release it keeps the
  // throw's momentum and settles on the nearest card. The drag only starts after the pointer has moved a few
  // pixels (so a tap still clicks the link under it), and a click right after a drag is swallowed.
  const drag = useRef<{ id: number; startX: number; startPos: number; lastX: number; lastT: number; velocity: number; active: boolean } | null>(null)
  const dragged = useRef(false)
  const onDown = (e: PointerEvent) => {
    if (drag.current) return // ignore a second finger
    dragged.current = false
    drag.current = { id: e.pointerId, startX: e.clientX, startPos: state.current.x, lastX: e.clientX, lastT: performance.now(), velocity: 0, active: false }
  }
  const onMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    if (!d.active) {
      if (Math.abs(e.clientX - d.startX) < 6) return
      d.active = true
      dragged.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      state.current.spring?.stop()
    }
    const now = performance.now()
    d.velocity = (e.clientX - d.lastX) / Math.max(1, now - d.lastT)
    d.lastX = e.clientX
    d.lastT = now
    let x = d.startPos + (e.clientX - d.startX)
    const min = -maxIndex() * step()
    if (x > 0) x *= 0.35
    if (x < min) x = min + (x - min) * 0.35
    write(x)
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d?.active) return
    state.current.spring?.jump(state.current.x)
    const projected = state.current.x + d.velocity * 220
    goTo(Math.round(-projected / step()))
  }

  return (
    <div>
      <div
        ref={viewport}
        role="region"
        aria-roledescription={t('carousel', 'вртелешка')}
        aria-label={t('Services', 'Услуги')}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') goTo(index + 1)
          if (e.key === 'ArrowLeft') goTo(index - 1)
        }}
        data-cursor={t('Drag', 'Влечи')}
        className="cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClickCapture={(e: MouseEvent) => {
          if (dragged.current) {
            e.preventDefault()
            e.stopPropagation()
            dragged.current = false
          }
        }}
      >
        <div ref={track} data-fit-group className="flex gap-5 will-change-transform">
          {services.map((s, i) => (
            <article key={s.slug} className="flex w-[78%] shrink-0 flex-col border-2 border-ink bg-white sm:w-[46%] lg:w-[31%]">
              <div className="relative aspect-[16/10] overflow-hidden border-b-2 border-ink bg-ink">
                <img src={s.image} alt="" draggable={false} className="h-full w-full object-cover opacity-90" />
                <span className="mono absolute top-3 left-3 border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-bold">[{String(i + 1).padStart(2, '0')}]</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <Icon name={s.icon} size={24} />
                <h3 data-fit className="mt-6 min-w-0 text-[22px] leading-[1.05] font-extrabold tracking-[-0.03em] uppercase">{tx(s.name)}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-graphite">{tx(s.short)}</p>
                <Link to={`/services/${s.slug}`} className="mono link-u mt-auto inline-flex min-h-11 items-center gap-1.5 pt-4 text-[12px] font-bold uppercase text-cardinal" draggable={false}>
                  {t('Learn more', 'Дознај повеќе')} <ArrowUpRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="h-1 flex-1 bg-porcelain" aria-hidden>
          <div className="h-full origin-left bg-cardinal transition-transform duration-500" style={{ transform: `scaleX(${(index + 1) / (last + 1)})`, transitionTimingFunction: EASE_IN_OUT }} />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label={t('Previous', 'Претходна')} className="grid size-12 cursor-pointer place-items-center border-2 border-ink bg-white transition-[transform,background-color,color] duration-150 hover:bg-ink hover:text-white active:scale-95 disabled:cursor-default disabled:opacity-35">
            <ArrowLeft size={18} />
          </button>
          <button type="button" onClick={() => goTo(index + 1)} disabled={index >= last} aria-label={t('Next', 'Следна')} className="grid size-12 cursor-pointer place-items-center border-2 border-ink bg-white transition-[transform,background-color,color] duration-150 hover:bg-ink hover:text-white active:scale-95 disabled:cursor-default disabled:opacity-35">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
