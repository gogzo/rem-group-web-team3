import { useEffect, useRef, type ReactNode, type ButtonHTMLAttributes, type ElementType } from 'react'
import {
  ArrowUpRight,
  Box,
  Building2,
  CalendarDays,
  CarFront,
  KeyRound,
  ShieldCheck,
  Sofa,
  Sparkles,
  type LucideProps,
} from 'lucide-react'
import logoUrl from '../assets/logo.svg'
import logoLightUrl from '../assets/logo-light.svg'
import { Link } from '../lib/links'

const ICONS: Record<string, ElementType<LucideProps>> = {
  Box,
  Building2,
  CalendarDays,
  CarFront,
  KeyRound,
  ShieldCheck,
  Sofa,
  Sparkles,
}

export function Icon({ name, ...p }: { name: string } & LucideProps) {
  const C = ICONS[name] ?? Box
  return <C strokeWidth={1.75} {...p} />
}

/**
 * DESIGN CHANGE (user request): new logo files (assets/logo.svg = black letters, logo-light.svg = white letters,
 * viewBox cropped to the artwork). `light` = the white-letter file, for dark backgrounds.
 * Rendered as <img>: each file's own <style> (.cls-1/.cls-2) stays inside the image instead of applying to the page.
 * Size it with a height and the matching width (artwork ratio 147.43 / 43.32 ≈ 3.403); object-contain
 * guarantees it is never stretched.
 */
export function Logo({ className = '', light }: { className?: string; light?: boolean }) {
  return <img src={light ? logoLightUrl : logoUrl} alt="REM Real Estate" draggable={false} className={`inline-block object-contain ${className}`} />
}

type Variant = 'primary' | 'dark' | 'outline' | 'outline-light' | 'light' | 'ghost'
const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-cardinal text-white border-ink shadow-[4px_4px_0_var(--color-ink)] hover:shadow-[7px_7px_0_var(--color-ink)] hover:bg-cardinal',
  dark: 'bg-ink text-white border-ink shadow-[4px_4px_0_var(--color-cardinal)] hover:shadow-[7px_7px_0_var(--color-cardinal)]',
  outline:
    'bg-white text-ink border-ink shadow-[4px_4px_0_var(--color-ink)] hover:bg-ink hover:text-white hover:shadow-[7px_7px_0_var(--color-cardinal)]',
  'outline-light':
    'bg-transparent text-white border-white shadow-[4px_4px_0_#fff] hover:bg-white hover:text-ink hover:shadow-[7px_7px_0_#fff]',
  light: 'bg-white text-ink border-ink shadow-[4px_4px_0_var(--color-ink)] hover:bg-ink hover:text-white hover:shadow-[7px_7px_0_#fff]',
  ghost: 'text-ink border-transparent hover:text-cardinal px-0',
}

// FIX (overflow): labels never wrapped, so on 320-390px phones a long Macedonian label ("ПРЕПУШТЕТЕ НИ ГО ИМОТОТ",
// "УСЛУГИ ЗА СОПСТВЕНИЦИ") ran past the screen edge. Below sm a label may wrap inside the button (min height instead
// of a fixed one); from sm up it stays on one line as designed.
const base =
  'group/btn inline-flex items-center justify-center gap-3 border-2 px-6 min-h-13 max-w-full py-3 text-center text-[13px] leading-tight font-extrabold uppercase tracking-[0.08em] transition-[transform,box-shadow,background-color,color] duration-200 ease-[cubic-bezier(0.7,0,0.2,1)] cursor-pointer sm:h-13 sm:py-0 sm:whitespace-nowrap hover:-translate-x-[3px] hover:-translate-y-[3px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50'

export function Button({
  variant = 'primary',
  to,
  href,
  arrow,
  className = '',
  children,
  ...rest
}: {
  variant?: Variant
  to?: string
  href?: string
  arrow?: boolean
  className?: string
  children: ReactNode
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = `${base} ${VARIANTS[variant]} ${className}`
  const inner = (
    <>
      <span>{children}</span>
      {arrow && (
        <ArrowUpRight
          size={18}
          strokeWidth={2.25}
          className="shrink-0 transition-transform duration-300 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 group-hover/btn:rotate-45"
        />
      )}
    </>
  )
  if (to)
    return (
      <Link to={to} className={cls}>
        {inner}
      </Link>
    )
  if (href)
    return (
      <a href={href} className={cls} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
        {inner}
      </a>
    )
  return (
    <button className={cls} {...rest}>
      {inner}
    </button>
  )
}

export function Eyebrow({ children, light, className = '' }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <div
      className={`mono flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.12em] ${light ? 'text-white' : 'text-ink'} ${className}`}
    >
      <span className="size-3 shrink-0 bg-cardinal" />
      <span className={`border-b-2 pb-0.5 ${light ? 'border-white/40' : 'border-ink'}`}>{children}</span>
    </div>
  )
}

export function SampleTag({ className = '', label = 'Sample' }: { className?: string; label?: string }) {
  return (
    <span
      className={`mono inline-flex items-center border-2 border-current px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] ${className}`}
    >
      {label}
    </span>
  )
}

export function Reveal({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  as?: ElementType
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const show = () => el.classList.add('is-in')
    if (!('IntersectionObserver' in window)) return show()
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          show()
          io.disconnect()
        }
      },
      { threshold: 0 },
    )
    io.observe(el)
    // Safety net: never leave content hidden if the observer doesn't fire
    const t = setTimeout(show, 1500)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}

export function PageHero({
  eyebrow,
  title,
  text,
  children,
  dark,
}: {
  eyebrow: string
  title: ReactNode
  text?: string
  children?: ReactNode
  dark?: boolean
}) {
  return (
    <section className={`${dark ? 'bg-ink text-white' : 'bg-white'} border-b-2 border-ink pt-36 pb-16 md:pt-44 md:pb-24`}>
      <div className="container-rem grid-12 gap-y-8">
        <div className="col-span-12 lg:col-span-8">
          <Eyebrow light={dark}>{eyebrow}</Eyebrow>
          <h1 className="display mt-8 text-[42px] md:text-[80px] xl:text-[112px]">{title}</h1>
        </div>
        {text && (
          <p
            className={`col-span-12 self-end border-l-4 border-cardinal pl-5 text-[17px] leading-relaxed lg:col-span-4 ${dark ? 'text-white/75' : 'text-graphite'}`}
          >
            {text}
          </p>
        )}
        {children && <div className="col-span-12">{children}</div>}
      </div>
    </section>
  )
}

export function Dot() {
  return <span className="text-cardinal">.</span>
}

/** Small mono index label, e.g. [01/08] */
export function Index({ n, total, className = '' }: { n: number; total?: number; className?: string }) {
  const f = (x: number) => String(x).padStart(2, '0')
  return (
    <span className={`mono text-[12px] font-bold tabular-nums ${className}`}>
      [{f(n)}
      {total ? `/${f(total)}` : ''}]
    </span>
  )
}

/** Scroll-linked translateY for subtle layered parallax. */
export function useParallax<T extends HTMLElement>(factor = 0.15) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const off = (r.top + r.height / 2 - window.innerHeight / 2) * -factor
        el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
    }
  }, [factor])
  return ref
}

/** Joined, hard-edged segmented tabs with an animated active state. */
export function SegmentTabs<T extends string>({
  value,
  onChange,
  options,
  label,
  className = '',
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; count?: number }[]
  label: string
  className?: string
}) {
  return (
    <div role="tablist" aria-label={label} className={`flex flex-wrap ${className}`}>
      {options.map((o, i) => {
        const on = value === o.value
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={`relative shrink-0 cursor-pointer border-2 border-ink px-4 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.04em] transition-colors duration-200 ${
              i > 0 ? '-ml-0.5' : ''
            } ${on ? 'z-10 bg-ink text-white' : 'bg-white text-ink hover:bg-porcelain'}`}
          >
            {o.label}
            {o.count != null && <span className={`mono ml-2 text-[10px] ${on ? 'text-cardinal' : 'text-graphite'}`}>{o.count}</span>}
            {on && <span className="slide-in absolute inset-x-0 -bottom-0.5 h-1 bg-cardinal" />}
          </button>
        )
      })}
    </div>
  )
}