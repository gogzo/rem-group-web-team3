/**
 * Motion helpers for the prototype page (pages/Prototype.tsx).
 *
 * Rules they follow:
 * - only transform and opacity are animated (no layout work per frame);
 * - per-frame values are written straight to the DOM, never through React state;
 * - every effect checks prefers-reduced-motion and falls back to the final, static state;
 * - pointer effects (tilt, magnet, cursor) only run with a fine pointer that can hover (not on touch).
 */
import { useEffect, useRef, useState, type RefObject } from 'react'

/** Strong ease-out for things entering, strong ease-in-out for things moving on screen. */
export const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'
export const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)'

function useMedia(query: string, initial = false) {
  const [match, setMatch] = useState(() => (typeof window === 'undefined' ? initial : window.matchMedia(query).matches))
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')
export const useWide = () => useMedia('(min-width: 1024px)')

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

/** True once the element has come into view (stays true). */
export function useInView<T extends Element>(rootMargin = '0px 0px -12% 0px'): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    if (!('IntersectionObserver' in window)) return setInView(true)
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [inView, rootMargin])
  return [ref, inView]
}

/**
 * Calls `onFrame(progress)` on every animation frame in which the page scrolled or resized.
 * - 'pin': for a tall section with a sticky child. 0 when the section's top reaches `offset`, 1 when its
 *   bottom reaches the bottom of the viewport.
 * - 'pass': 0 when the element's top enters at the bottom of the viewport, 1 when its bottom leaves at the top.
 */
export function useScrollFrame(ref: RefObject<HTMLElement | null>, mode: 'pin' | 'pass', onFrame: (p: number) => void, offset = 80) {
  const cb = useRef(onFrame)
  cb.current = onFrame
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = mode === 'pin' ? (offset - r.top) / Math.max(1, r.height - (vh - offset)) : (vh - r.top) / (vh + r.height)
      cb.current(clamp(p))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ref, mode, offset])
}

/**
 * A small spring (semi-implicit Euler). It keeps its velocity when the target changes mid-flight, so
 * pointer-driven effects stay smooth and interruptible. `onUpdate` receives the value on every frame.
 */
export function createSpring(onUpdate: (v: number) => void, { stiffness = 170, damping = 22, mass = 1 } = {}) {
  let value = 0
  let velocity = 0
  let target = 0
  let raf = 0
  let last = 0
  const step = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016)
    last = now
    const force = -stiffness * (value - target) - damping * velocity
    velocity += (force / mass) * dt
    value += velocity * dt
    onUpdate(value)
    if (Math.abs(velocity) < 0.01 && Math.abs(value - target) < 0.01) {
      value = target
      onUpdate(value)
      raf = 0
      return
    }
    raf = requestAnimationFrame(step)
  }
  return {
    set(next: number) {
      target = next
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(step)
      }
    },
    jump(next: number) {
      target = value = next
      velocity = 0
      onUpdate(value)
    },
    stop() {
      cancelAnimationFrame(raf)
      raf = 0
    },
  }
}

/** Counts from 0 up to `target` once `start` is true (ease-out); shows the final number at once with reduced motion. */
export function useCountUp(target: number, start: boolean, duration = 1400) {
  const reduce = useReducedMotion()
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!start) return
    if (reduce) return setValue(target)
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = clamp((now - t0) / duration)
      setValue(Math.round(target * (1 - Math.pow(1 - k, 4))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, start, duration, reduce])
  return value
}

/**
 * Animates a displayed number towards `target` whenever it changes (for the calculator), so a new result
 * rolls into place instead of jumping. Instant with reduced motion.
 */
export function useTweenedNumber(target: number, duration = 450) {
  const reduce = useReducedMotion()
  const [value, setValue] = useState(target)
  const from = useRef(target)
  useEffect(() => {
    if (reduce) {
      from.current = target
      return setValue(target)
    }
    const start = from.current
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = clamp((now - t0) / duration)
      const v = start + (target - start) * (1 - Math.pow(1 - k, 3))
      from.current = v
      setValue(v)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, reduce])
  return value
}
