import { create } from 'zustand'
import type { SectionId } from '../data/sections'
import type { LoadoutId } from '../data/loadouts'
import type { WeaponId } from '../data/weapons'

export type Quality = 'high' | 'low'

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const isSmallScreen = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches

export const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

interface State {
  section: SectionId
  launched: boolean
  loadout: LoadoutId
  detail: WeaponId | null
  sound: boolean
  quality: Quality
  reducedMotion: boolean
  booted: boolean
  webgl: boolean
  set: (partial: Partial<Omit<State, 'set'>>) => void
}

/** React-visible state only. Per-frame values live in `sim`. */
export const useStore = create<State>((set) => ({
  section: 'hero',
  launched: false,
  loadout: 'superiority',
  detail: null,
  sound: false,
  quality: isSmallScreen() ? 'low' : 'high',
  reducedMotion: prefersReduced(),
  booted: false,
  webgl: typeof document !== 'undefined' ? hasWebGL() : true,
  set: (partial) => set(partial),
}))
