import { SECTION_IDS, type SectionId } from '../data/sections'
import { clamp } from './math'

interface Measured {
  id: SectionId
  top: number
  height: number
}

let measured: Measured[] = []
let locks = 0

export const measureSections = () => {
  measured = SECTION_IDS.map((id) => {
    const el = document.querySelector<HTMLElement>(`[data-section="${id}"]`)
    if (!el) return { id, top: Number.MAX_SAFE_INTEGER, height: 1 }
    const r = el.getBoundingClientRect()
    return { id, top: r.top + window.scrollY, height: r.height }
  })
}

export interface ScrollPosition {
  /** continuous scene position: the section index, eased toward the next while it scrolls into view */
  u: number
  index: number
}

/**
 * Map a scroll offset to scene position. The page snaps one section at a time, so the scene
 * rests on a section's shot and only blends to the next one over the last screen before it.
 * A section taller than the screen holds its shot while it is read.
 */
export const scrollToPosition = (y: number, out: ScrollPosition) => {
  const vh = window.innerHeight
  let index = 0
  for (let i = 0; i < measured.length; i++) if (measured[i].top <= y + 0.5) index = i
  const next = measured[index + 1]
  out.index = index
  out.u = next ? index + clamp((y - (next.top - vh)) / vh) : index
  return out
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Scroll so a section's top is at the top of the screen. */
export const scrollToSection = (id: SectionId) => {
  const m = measured.find((s) => s.id === id)
  if (!m) return
  window.scrollTo({ top: m.top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

export const initScroll = () => {
  measureSections()
  const ro = new ResizeObserver(measureSections)
  ro.observe(document.body)
  window.addEventListener('resize', measureSections)
  document.fonts?.ready.then(measureSections)

  return () => {
    ro.disconnect()
    window.removeEventListener('resize', measureSections)
  }
}

/**
 * Lock or unlock page scrolling. Locks are counted so the boot screen and the weapon
 * sheet can't release each other's lock.
 */
export const stopScroll = (stop: boolean) => {
  locks = Math.max(0, locks + (stop ? 1 : -1))
  document.documentElement.style.overflow = locks > 0 ? 'hidden' : ''
}
