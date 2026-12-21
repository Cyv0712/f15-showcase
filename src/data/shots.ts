import type { SceneParams } from '../lib/sim'
import type { SectionId } from './sections'

export type Shot = { sec: SectionId } & Partial<SceneParams>

/**
 * One camera and scene setup per section: the state the page rests in while that section is on screen.
 * Values not given carry over from the previous section's shot.
 * Axes: nose points +Z, left wing +X, up +Y. 1 unit = 1 metre.
 */
export const SHOTS: Shot[] = [
  // HERO: three-quarter front, afterburners lit
  {
    sec: 'hero',
    camPos: [9, 1.4, 16.5], camTarget: [-1, 0.5, 0], fov: 38,
    jetPos: [0, 0, 0], jetRot: [0, 0, -0.06],
    afterburner: 1, speed: 1.6, clouds: 1, blueprint: 0, altitude: 0,
    gear: 0, brake: 0, vapor: 0, vortex: 0.25, reveal: 0, launch: 0, flares: 0, trail: 1, dusk: 0, shiftX: 0.12, shiftY: 0.34,
  },

  // ANATOMY: the whole jet as a blueprint, with every system marked
  {
    sec: 'anatomy',
    camPos: [22, 12, 18], camTarget: [0, -0.3, -0.5], fov: 36, jetRot: [0, 0, 0],
    blueprint: 1, clouds: 0, speed: 0.15, afterburner: 0, gear: 1, vortex: 0, brake: 0, shiftX: 0.42, shiftY: 0.5,
  },

  // PERFORMANCE: chase cam at the supersonic dash, vapor cone forming
  {
    sec: 'performance',
    camPos: [11, 1.5, -16], camTarget: [0, 0.4, 1], fov: 50,
    blueprint: 0, clouds: 1, gear: 0, speed: 6, afterburner: 1, altitude: 0, vapor: 1, vortex: 0.6, jetRot: [0, 0, 0], shiftX: 0.14, shiftY: 0.22,
  },

  // ARMORY: banked to show the belly, every store loaded
  {
    sec: 'armory',
    camPos: [14, -2.5, 8], camTarget: [0.4, -0.6, 0], fov: 40,
    jetRot: [0, 0, 0.45], altitude: 0.2, clouds: 0.7, speed: 0.6, afterburner: 0.15, vapor: 0, vortex: 0, reveal: 1, shiftX: -0.22, shiftY: 0.24,
  },

  // LAUNCH: an AIM-120 just off the left wing rail, motor lit, smoke streaming back
  {
    sec: 'launch',
    camPos: [12, 3, -9], camTarget: [3, -0.4, 6], fov: 40,
    jetRot: [0, 0, 0], altitude: 0.35, clouds: 1, speed: 1.6, afterburner: 0.3, launch: 0.12, shiftX: 0.16, shiftY: 0.36,
  },

  // FLARES: dusk, a salvo burning off the tail
  {
    sec: 'flares',
    camPos: [12, -3, -33], camTarget: [0, -1, -11], fov: 44,
    jetRot: [0, 0, -0.45], afterburner: 0.8, launch: 1, flares: 1, trail: 0, dusk: 0.92, shiftX: 0.26, shiftY: 0.36,
  },

  // HISTORY: calm cruise, jet off to one side behind the timeline
  {
    sec: 'history',
    camPos: [-30, 3, 10], camTarget: [0, 3.2, -6], fov: 40,
    jetRot: [0, 0, -0.1], altitude: 0.1, clouds: 1, speed: 1.2, afterburner: 0.2, flares: 0, dusk: 0, shiftX: 0.5, shiftY: 0.1,
  },

  // FOOTER: head-on
  { sec: 'footer', camPos: [0, 0.9, 25], camTarget: [0, 0.6, 0], fov: 36, jetRot: [0, 0, 0], afterburner: 0.5, reveal: 1, shiftX: 0, shiftY: 0.8 },
]
