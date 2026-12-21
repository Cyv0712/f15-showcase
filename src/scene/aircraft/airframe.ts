import * as THREE from 'three'
import { edges, latheZ, loft, sections, slab, type Section } from './geometry'

/**
 * F-15E airframe geometry, built once.
 * Proportions follow the published dimensions: length 19.45 m, span 13.05 m, height 5.64 m.
 * Nose = +Z, left wing = +X, up = +Y, origin near the centre of the fuselage.
 */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

// ---------- fuselage ----------
//            z      a     bt    bb    y     n
const RADOME = sections([
  [9.72, 0.025, 0.025, 0.025, 0.03, 2],
  [9.45, 0.2, 0.2, 0.2, 0.04, 2],
  [9.0, 0.34, 0.34, 0.34, 0.05, 2],
  [8.4, 0.46, 0.47, 0.46, 0.07, 2],
  [7.95, 0.52, 0.54, 0.52, 0.08, 2.1],
])

const FUSELAGE = sections([
  [7.98, 0.52, 0.54, 0.52, 0.08, 2.1],
  [7.3, 0.6, 0.62, 0.6, 0.09, 2.4],
  [6.4, 0.66, 0.66, 0.66, 0.1, 2.8],
  [5.4, 0.7, 0.66, 0.7, 0.1, 3.0],
  [4.4, 0.72, 0.64, 0.74, 0.08, 3.2],
  [3.2, 0.74, 0.62, 0.78, 0.05, 3.4],
  [2.0, 0.74, 0.6, 0.8, 0.02, 3.6],
  [0.0, 0.72, 0.58, 0.8, 0, 3.6],
  [-2.5, 0.66, 0.55, 0.76, 0, 3.4],
  [-5.0, 0.55, 0.5, 0.66, 0, 3],
  [-7.0, 0.42, 0.42, 0.52, 0, 2.6],
  [-8.4, 0.26, 0.3, 0.34, 0, 2.4],
  [-9.0, 0.14, 0.14, 0.18, 0.02, 2.2],
  [-9.15, 0.02, 0.02, 0.02, 0.02, 2],
])

/** Intake + engine nacelle for one side (x sign applied). */
const nacelle = (side: number): Section[] => {
  const rows: [number, number, number, number, number, number, number][] = [
    // z     a     bt    bb    y      n    x
    [4.5, 0.44, 0.56, 0.62, -0.12, 6, 1.13],
    [3.6, 0.46, 0.6, 0.66, -0.1, 6, 1.15],
    [1.5, 0.48, 0.6, 0.72, -0.08, 5, 1.16],
    [-1.0, 0.5, 0.58, 0.74, -0.06, 4.5, 1.12],
    [-3.5, 0.52, 0.56, 0.68, -0.04, 3.5, 1.0],
    [-5.6, 0.52, 0.52, 0.56, -0.02, 2.6, 0.82],
    [-7.4, 0.5, 0.5, 0.5, 0, 2.2, 0.7],
    [-8.55, 0.47, 0.47, 0.47, 0, 2, 0.66],
  ]
  const s = rows.map(([z, a, bt, bb, y, n, x]) => ({ z, a, bt, bb, y, n, x: x * side }) as Section)
  // rake the intake lip: the top sits further forward than the bottom
  s[0].shear = 0.5
  return s
}

/** Flat upper deck between the intakes; it also hides the wing roots. */
const DECK = sections([
  [3.9, 0.7, 0.1, 0.1, 0.36, 4],
  [2.8, 1.45, 0.12, 0.12, 0.38, 5],
  [0.0, 1.62, 0.12, 0.12, 0.4, 6],
  [-3.5, 1.62, 0.1, 0.1, 0.4, 6],
  [-6.5, 1.45, 0.08, 0.08, 0.36, 5],
  [-8.0, 1.0, 0.05, 0.05, 0.33, 4],
])

const SPINE = sections([
  [2.9, 0.4, 0.38, 0.1, 0.62, 2.2],
  [1.5, 0.42, 0.32, 0.1, 0.62, 2.4],
  [0.0, 0.42, 0.24, 0.1, 0.6, 2.6],
  [-3.0, 0.36, 0.15, 0.1, 0.55, 2.6],
  [-6.0, 0.25, 0.1, 0.1, 0.5, 2.4],
  [-7.6, 0.05, 0.03, 0.05, 0.45, 2],
])

/** Tail boom carrying the fin and stabilator. */
const boom = (side: number) =>
  sections(
    [
      [-2.8, 0.05, 0.05, 0.05, 0.0, 2],
      [-3.8, 0.24, 0.32, 0.34, 0.02, 3],
      [-6.0, 0.26, 0.34, 0.34, 0.02, 3],
      [-8.0, 0.22, 0.3, 0.3, 0.02, 3],
      [-8.9, 0.1, 0.14, 0.14, 0.02, 2.5],
      [-9.05, 0.02, 0.02, 0.02, 0.02, 2],
    ],
    1.64 * side,
  )

/** Conformal fuel tank hugging the outside of the intake. */
const cft = (side: number) =>
  sections(
    [
      [3.0, 0.05, 0.05, 0.05, -0.3, 2],
      [2.3, 0.3, 0.5, 0.42, -0.3, 3],
      [0.5, 0.34, 0.55, 0.5, -0.3, 3.4],
      [-2.5, 0.34, 0.55, 0.5, -0.3, 3.4],
      [-4.0, 0.28, 0.45, 0.4, -0.28, 3],
      [-4.8, 0.05, 0.05, 0.05, -0.25, 2],
    ],
    1.8 * side,
  )

// ---------- flying surfaces (left side; the right is mirrored) ----------

export const WING_Y = 0.32
const WING_ROOT = 1.3
const WING_TIP = 6.52
const wingTaper = (x: number) => lerp(1, 0.35, clamp01((Math.abs(x) - WING_ROOT) / (WING_TIP - WING_ROOT)))

const WING: [number, number][] = [
  [1.3, 2.3],
  [6.52, -3.0],
  [6.22, -4.45],
  [5.95, -4.43],
  [5.95, -3.59],
  [1.3, -3.45],
]

/** Hinge line endpoints [x, z] and chord for each trailing-edge surface. */
export const FLAP = { a: [1.45, -3.46], b: [3.65, -3.52], chord: 0.86 } as const
export const AILERON = { a: [3.75, -3.53], b: [5.9, -3.59], chord: 0.85 } as const

const FIN: [number, number][] = [
  [-3.5, 0],
  [-4.5, 0.5],
  [-6.15, 2.75],
  [-7.15, 2.75],
  [-7.25, 2.3],
  [-7.3, 1.55],
  [-6.85, 1.55],
  [-6.95, 0.22],
  [-7.75, 0.15],
  [-7.8, 0],
]
export const FIN_X = 1.66
export const FIN_BASE_Y = 0.3
export const RUDDER_Z = -6.9
const RUDDER: [number, number][] = [
  [0.02, 0.22],
  [0.05, 1.55],
  [-0.4, 1.55],
  [-0.85, 0.17],
]

export const STAB_PIVOT_Z = -7.5
export const STAB_Y = 0.02
const STAB: [number, number][] = [
  [1.8, -6.3],
  [2.45, -6.9],
  [2.45, -6.65],
  [4.35, -8.15],
  [4.35, -8.95],
  [1.8, -9.15],
].map(([x, z]) => [x, z - STAB_PIVOT_Z] as [number, number])

const WING_PYLON: [number, number][] = [
  [-0.55, 0.27],
  [-3.35, 0.27],
  [-3.1, -0.28],
  [-0.85, -0.28],
]

const CENTRE_PYLON: [number, number][] = [
  [0.6, -0.68],
  [-2.6, -0.68],
  [-2.3, -0.93],
  [0.3, -0.93],
]

const POD_PYLON: [number, number][] = [
  [3.6, -0.7],
  [2.3, -0.7],
  [2.45, -0.88],
  [3.45, -0.88],
]

/** Hinged surface in its own local frame: hinge along +X from 0 to length, chord trailing to -Z. */
const hingedSurface = (length: number, chordIn: number, chordOut: number, thickness: number) =>
  slab(
    [
      [0.02, 0],
      [length - 0.02, 0],
      [length - 0.02, -chordOut],
      [0.02, -chordIn],
    ],
    thickness,
    'y',
    { bevel: 0.015 },
  )

const NOZZLE_PROFILE: [number, number][] = [
  [0.4, -9.6],
  [0.43, -9.35],
  [0.46, -9.05],
  [0.49, -8.75],
  [0.5, -8.45],
]

export interface Part {
  geometry: THREE.BufferGeometry
  lines: THREE.BufferGeometry
}

const part = (geometry: THREE.BufferGeometry, lines?: THREE.BufferGeometry): Part => ({
  geometry,
  lines: lines ?? edges(geometry),
})

const buildAirframe = () => {
  const L = (s: Section[], opts?: Parameters<typeof loft>[1]) => {
    const r = loft(s, opts)
    return part(r.geometry, r.lines)
  }
  const wingMain = slab(WING, 0.22, 'y', { taper: wingTaper })
  const finGeo = slab(FIN, 0.15, 'x', { taper: (y) => lerp(1, 0.45, clamp01(y / 2.75)) })
  const stabGeo = slab(STAB, 0.12, 'y', { taper: (x) => lerp(1, 0.5, clamp01((x - 1.8) / 2.6)) })

  const flapLen = Math.hypot(FLAP.b[0] - FLAP.a[0], FLAP.b[1] - FLAP.a[1])
  const ailLen = Math.hypot(AILERON.b[0] - AILERON.a[0], AILERON.b[1] - AILERON.a[1])

  const canopyGeo = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2)

  return {
    radome: L(RADOME, { capEnd: false }),
    fuselage: L(FUSELAGE),
    deck: L(DECK),
    spine: L(SPINE),
    nacelleL: L(nacelle(1), { capStart: false, radial: 36 }),
    nacelleR: L(nacelle(-1), { capStart: false, radial: 36 }),
    boomL: L(boom(1), { radial: 24 }),
    boomR: L(boom(-1), { radial: 24 }),
    cftL: L(cft(1), { radial: 32 }),
    cftR: L(cft(-1), { radial: 32 }),
    wing: part(wingMain),
    flap: part(hingedSurface(flapLen, FLAP.chord, FLAP.chord, 0.1)),
    aileron: part(hingedSurface(ailLen, AILERON.chord, AILERON.chord * 0.95, 0.07)),
    fin: part(finGeo),
    rudder: part(slab(RUDDER, 0.08, 'x', { bevel: 0.015 })),
    stab: part(stabGeo),
    wingPylon: part(slab(WING_PYLON, 0.14, 'x', { bevel: 0.03 })),
    centrePylon: part(slab(CENTRE_PYLON, 0.14, 'x', { bevel: 0.03 })),
    podPylon: part(slab(POD_PYLON, 0.12, 'x', { bevel: 0.02 })),
    nozzle: part(latheZ(NOZZLE_PROFILE, 16)),
    canopy: part(canopyGeo, edges(canopyGeo, 40)),
    flapLen,
    ailLen,
  }
}

let cache: ReturnType<typeof buildAirframe> | null = null
export const getAirframe = () => (cache ??= buildAirframe())
export type Airframe = ReturnType<typeof buildAirframe>
