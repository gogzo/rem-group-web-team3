/**
 * Small, reusable motion effects for the prototype page. Each one degrades to a static element with
 * reduced motion, and the pointer effects only run with a mouse or trackpad (not on touch screens).
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { clamp, createSpring, useCountUp, useFinePointer, useInView, useReducedMotion } from './motion'

/** Thin red bar under the header that fills as you scroll the page. */
export function ScrollProgressBar() {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const draw = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? clamp(window.scrollY / max) : 0})`
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  // Starting scale inline, not Tailwind's scale-x-0: in v4 that sets the separate `scale` property, which multiplies with
  // the transform written on scroll and would keep the bar at zero.
  return <div ref={bar} className="pointer-events-none fixed inset-x-0 top-20 z-40 h-1 origin-left bg-cardinal" style={{ transform: 'scaleX(0)' }} aria-hidden />
}

/**
 * A ring that follows the mouse with a little lag (spring) and grows into a label over anything with
 * data-cursor="…" (e.g. "View" over a listing). The system cursor stays visible; this only adds to it.
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!fine || reduce) return
    let x = -100
    let y = -100
    const write = () => {
      if (ring.current) ring.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    const sx = createSpring((v) => ((x = v), write()), { stiffness: 380, damping: 32 })
    const sy = createSpring((v) => ((y = v), write()), { stiffness: 380, damping: 32 })
    let first = true
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (first) {
        sx.jump(e.clientX)
        sy.jump(e.clientY)
        first = false
      }
      sx.set(e.clientX)
      sy.set(e.clientY)
      setVisible(true)
      const target = (e.target as Element | null)?.closest?.('[data-cursor]')
      setLabel(target ? target.getAttribute('data-cursor') : null)
    }
    const leave = () => setVisible(false)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      sx.stop()
      sy.stop()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [fine, reduce])
  if (!fine || reduce) return null
  return (
    <div ref={ring} className="pointer-events-none fixed top-0 left-0 z-[60]" aria-hidden>
      <div
        className={`-translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full border-2 transition-[width,height,background-color,border-color,opacity] duration-200 ease-out ${
          label ? 'size-20 border-cardinal bg-cardinal' : 'size-9 border-ink bg-transparent'
        } ${visible ? 'opacity-100' : 'opacity-0'}`}
      >
        <span className={`mono text-[11px] font-bold uppercase text-white transition-opacity duration-150 ${label ? 'opacity-100' : 'opacity-0'}`}>{label}</span>
      </div>
    </div>
  )
}

/**
 * Heading whose words rise into place one after another when it comes into view (each word slides up out
 * of its own mask). One-letter words stay with the next word so none is left alone on a line.
 */
export type KineticLine = string | { text: string; className?: string }

export function KineticHeading({ lines, className = '', as: Tag = 'h2', delay = 0 }: { lines: KineticLine[]; className?: string; as?: 'h1' | 'h2'; delay?: number }) {
  const [ref, inView] = useInView<HTMLHeadingElement>('0px 0px -8% 0px')
  let i = 0
  return (
    <Tag ref={ref} className={`kinetic ${className}`} data-in={inView || undefined}>
      {lines.map((line, li) => {
        const { text, className: wordClass = '' } = typeof line === 'string' ? { text: line } : line
        return (
          <span key={li} className="block">
            {text
              .replace(/(^|\s)([иаИАaA])\s+/g, '$1$2 ')
              .split(' ')
              .map((word, wi, all) => (
                <span key={wi}>
                  <span className="kinetic-mask">
                    <span className={wordClass} style={{ transitionDelay: `${delay + i++ * 55}ms` }}>
                      {word}
                    </span>
                  </span>
                  {wi < all.length - 1 ? ' ' : null}
                </span>
              ))}
          </span>
        )
      })}
    </Tag>
  )
}

/** Pulls its child a little towards the mouse when it is near, and springs back when it leaves. */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const wrap = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = wrap.current
    if (!el || !fine || reduce) return
    let x = 0
    let y = 0
    const write = () => (el.style.transform = `translate3d(${x}px, ${y}px, 0)`)
    const sx = createSpring((v) => ((x = v), write()), { stiffness: 220, damping: 18 })
    const sy = createSpring((v) => ((y = v), write()), { stiffness: 220, damping: 18 })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      sx.set((e.clientX - (r.left + r.width / 2)) * strength)
      sy.set((e.clientY - (r.top + r.height / 2)) * strength)
    }
    const leave = () => {
      sx.set(0)
      sy.set(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      sx.stop()
      sy.stop()
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [fine, reduce, strength])
  return (
    <span ref={wrap} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  )
}

/** Tilts in 3D towards the mouse, with a soft highlight where the pointer is. */
export function TiltCard({ children, className = '', max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const card = useRef<HTMLDivElement>(null)
  const glare = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = card.current
    if (!el || !fine || reduce) return
    let rx = 0
    let ry = 0
    const write = () => (el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`)
    const sx = createSpring((v) => ((rx = v), write()), { stiffness: 200, damping: 20 })
    const sy = createSpring((v) => ((ry = v), write()), { stiffness: 200, damping: 20 })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      sx.set((0.5 - py) * max * 2)
      sy.set((px - 0.5) * max * 2)
      if (glare.current) {
        glare.current.style.opacity = '1'
        glare.current.style.background = `radial-gradient(420px circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.22), transparent 45%)`
      }
    }
    const leave = () => {
      sx.set(0)
      sy.set(0)
      if (glare.current) glare.current.style.opacity = '0'
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      sx.stop()
      sy.stop()
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [fine, reduce, max])
  return (
    <div ref={card} className={`relative will-change-transform [transform-style:preserve-3d] ${className}`}>
      {children}
      <div ref={glare} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" aria-hidden />
    </div>
  )
}

/**
 * Endless ticker that speeds up with how fast you scroll, runs backwards when you scroll up and leans into
 * the motion (skew). Only animates while on screen; a still row with reduced motion.
 */
export function VelocityTicker({ items, className = '' }: { items: string[]; className?: string }) {
  const reduce = useReducedMotion()
  const [ref, inView] = useInView<HTMLDivElement>('200px 0px 200px 0px')
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = track.current
    if (!el || reduce || !inView) return
    let x = 0
    let raf = 0
    let last = performance.now()
    let lastY = window.scrollY
    let velocity = 0
    let direction = 1
    let skew = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const dy = window.scrollY - lastY
      lastY = window.scrollY
      if (dy !== 0) direction = dy > 0 ? 1 : -1
      velocity += (Math.abs(dy) / Math.max(dt, 0.001) - velocity) * 0.12
      const speed = (60 + Math.min(velocity, 3000) * 0.35) * direction
      x -= speed * dt
      const half = el.scrollWidth / 2
      if (half > 0) x = ((x % half) - half) % half
      skew += (clamp(dy * 0.35, -10, 10) - skew) * 0.15
      el.style.transform = `translate3d(${x}px,0,0) skewX(${-skew}deg)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduce, inView])
  const row = [...items, ...items]
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div ref={track} className="flex w-max will-change-transform">
        {row.map((s, i) => (
          <span key={i} className="flex items-center gap-8 pr-8 text-[clamp(28px,6vw,72px)] font-extrabold tracking-[-0.04em] whitespace-nowrap uppercase" aria-hidden={i >= items.length || undefined}>
            {s}
            <span className="size-3 rotate-45 bg-cardinal md:size-4" aria-hidden />
          </span>
        ))}
      </div>
    </div>
  )
}

/** A number that counts up once it is on screen. */
export function CountStat({ value, label, prefix = '', suffix = '' }: { value: number; label: string; prefix?: string; suffix?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>()
  const n = useCountUp(value, inView)
  return (
    <div ref={ref} className="bg-white p-6 md:p-8">
      <p className="text-[clamp(44px,7vw,88px)] leading-none font-extrabold tracking-[-0.05em] tabular-nums">
        {prefix}
        {n}
        <span className="text-cardinal">{suffix}</span>
      </p>
      <p className="mono mt-3 text-[11px] font-bold uppercase text-graphite">{label}</p>
    </div>
  )
}

/** Letters near the mouse lift, like a wave following the pointer. Plain text on touch and with reduced motion. */
export function WaveText({ text, className = '', style }: { text: string; className?: string; style?: CSSProperties }) {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el || !fine || reduce) return
    const letters = [...el.querySelectorAll<HTMLSpanElement>('[data-l]')]
    const move = (e: PointerEvent) => {
      for (const l of letters) {
        const r = l.getBoundingClientRect()
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
        const k = clamp(1 - d / 160)
        l.style.transform = `translate3d(0, ${-k * 0.12}em, 0)`
        l.style.color = k > 0.55 ? 'var(--color-cardinal)' : ''
      }
    }
    const leave = () => letters.forEach((l) => ((l.style.transform = ''), (l.style.color = '')))
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [fine, reduce])
  return (
    <span ref={box} className={className} style={style} aria-label={text}>
      {text.split(' ').map((word, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {[...word].map((ch, ci) => (
            <span key={ci} data-l className="inline-block transition-[transform,color] duration-200 ease-out">
              {ch}
            </span>
          ))}
          {' '}
        </span>
      ))}
    </span>
  )
}
