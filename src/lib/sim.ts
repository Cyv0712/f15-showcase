import type { SectionId } from '../data/sections'

export type V3 = [number, number, number]

/** Everything the camera director blends between shots. */
export interface SceneParams {
  camPos: V3
  camTarget: V3
  fov: number
  jetPos: V3
  /** pitch (x, + is nose down), yaw (y), roll (z, + rolls the belly toward +X) */
  jetRot: V3
  afterburner: number
  /** airflow speed, roughly 0 (still) to 6 (supersonic dash) */
  speed: number
  clouds: number
  blueprint: number
  /** 0 = low altitude blue, 1 = edge-of-space dark */
  altitude: number
  gear: number
  brake: number
  vapor: number
  vortex: number
  /** armory: 0 = no stores, 1 = all stores loaded */
  reveal: number
  /** launch sequence progress */
  launch: number
  /** 0..1: how much of the flare salvo is drawn (fades in and out as the section comes and goes) */
  flares: number
  /** 0..1: how much of the fired missile's smoke trail is still drawn */
  trail: number
  /** 0 = daylight, 1 = dusk: dark sky and soft light so bright effects stand out */
  dusk: number
  /** desktop: slide the jet sideways on screen to make room for text (-1..1, + = right) */
  shiftX: number
  /** portrait phones: slide the jet up to make room for a bottom panel (0..1, + = up) */
  shiftY: number
}

export const NUMERIC_KEYS = [
  'fov',
  'afterburner',
  'speed',
  'clouds',
  'blueprint',
  'altitude',
  'gear',
  'brake',
  'vapor',
  'vortex',
  'reveal',
  'launch',
  'flares',
  'trail',
  'dusk',
  'shiftX',
  'shiftY',
] as const satisfies readonly (keyof SceneParams)[]
export const VECTOR_KEYS = ['camPos', 'camTarget', 'jetPos', 'jetRot'] as const satisfies readonly (keyof SceneParams)[]

export const defaultParams = (): SceneParams => ({
  camPos: [10, 2, 22],
  camTarget: [0, 0.4, 0],
  fov: 40,
  jetPos: [0, 0, 0],
  jetRot: [0, 0, 0],
  afterburner: 0.6,
  speed: 1,
  clouds: 1,
  blueprint: 0,
  altitude: 0,
  gear: 0,
  brake: 0,
  vapor: 0,
  vortex: 0,
  reveal: 0,
  launch: 0,
  flares: 0,
  trail: 1,
  dusk: 0,
  shiftX: 0,
  shiftY: 0,
})

export const copyParams = (src: SceneParams, dst: SceneParams) => {
  for (const k of VECTOR_KEYS) {
    dst[k][0] = src[k][0]
    dst[k][1] = src[k][1]
    dst[k][2] = src[k][2]
  }
  for (const k of NUMERIC_KEYS) dst[k] = src[k]
}

export interface ScreenAnchor {
  x: number
  y: number
  visible: boolean
}

/**
 * Mutable state shared between the 3D scene and DOM overlays.
 * Written every frame by the Director, read by components in their own frame loops.
 * Deliberately not React state: nothing here should cause a re-render.
 */
export const sim = {
  params: defaultParams(),
  time: 0,
  /** metres of air that have streamed past (drives clouds/streaks) */
  travel: 0,
  u: 0,
  section: 'hero' as SectionId,
  scrollVelocity: 0,
  /** smoothed control inputs for the moving surfaces, roughly -1..1 */
  input: { pitch: 0, roll: 0, yaw: 0 },
  hud: { mach: 0.9, altitude: 22000, heading: 90, pitchDeg: 0, rollDeg: 0, g: 1 },
  anchors: {} as Record<string, ScreenAnchor>,
  pointer: { x: 0, y: 0 },
  /** seconds since the intro fly-in started (-1 = not started) */
  introStart: -1,
}
