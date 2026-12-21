import * as THREE from 'three'

/**
 * A fuselage cross-section: a superellipse centred at (x, y) at station z.
 * a = half width, bt/bb = height above/below the centre, n = squareness (2 = ellipse).
 * shear moves points forward in z in proportion to their height (raked intake lips).
 */
export interface Section {
  z: number
  a: number
  bt: number
  bb: number
  y?: number
  x?: number
  n?: number
  shear?: number
}

export type SectionTuple = [z: number, a: number, bt: number, bb: number, y?: number, n?: number, x?: number]

export const sections = (rows: SectionTuple[], x = 0): Section[] =>
  rows.map(([z, a, bt, bb, y = 0, n = 2, sx]) => ({ z, a, bt, bb, y, n, x: sx ?? x }))

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const t2 = t * t
  const t3 = t2 * t
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
}

const KEYS = ['z', 'a', 'bt', 'bb', 'y', 'x', 'n', 'shear'] as const

/** Smoothly subdivide coarse sections along the length. */
const refine = (rows: Section[], steps: number): Section[] => {
  const full = rows.map((r) => ({ y: 0, x: 0, n: 2, shear: 0, ...r }))
  const out: Section[] = []
  for (let i = 0; i < full.length - 1; i++) {
    const p0 = full[Math.max(0, i - 1)]
    const p1 = full[i]
    const p2 = full[i + 1]
    const p3 = full[Math.min(full.length - 1, i + 2)]
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const sec = {} as Required<Section>
      for (const k of KEYS) sec[k] = catmull(p0[k], p1[k], p2[k], p3[k], t)
      // shear only applies at the exact section it was set on
      sec.shear = s === 0 ? p1.shear : 0
      sec.a = Math.max(0.002, sec.a)
      sec.bt = Math.max(0.002, sec.bt)
      sec.bb = Math.max(0.002, sec.bb)
      sec.n = Math.max(1.6, sec.n)
      out.push(sec)
    }
  }
  out.push(full[full.length - 1])
  return out
}

const superPoint = (s: Section, t: number, target: THREE.Vector3) => {
  const c = Math.cos(t)
  const si = Math.sin(t)
  const e = 2 / (s.n ?? 2)
  const px = (s.x ?? 0) + s.a * Math.sign(c) * Math.pow(Math.abs(c), e)
  const h = si >= 0 ? s.bt : s.bb
  const dy = h * Math.sign(si) * Math.pow(Math.abs(si), e)
  const py = (s.y ?? 0) + dy
  const pz = s.z + (s.shear ?? 0) * dy
  return target.set(px, py, pz)
}

export interface LoftResult {
  geometry: THREE.BufferGeometry
  /** station rings and longitudinal lines, for the blueprint overlay */
  lines: THREE.BufferGeometry
}

/**
 * Loft a closed tube through the sections. Rings start at the bottom centre so the
 * texture seam sits underneath.
 */
export const loft = (
  rows: Section[],
  { radial = 40, steps = 6, capStart = true, capEnd = true, ringEvery = 3 } = {},
): LoftResult => {
  const secs = refine(rows, steps)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const p = new THREE.Vector3()
  const M = radial

  for (let i = 0; i < secs.length; i++) {
    const s = secs[i]
    for (let j = 0; j < M; j++) {
      const t = -Math.PI / 2 + (j / M) * Math.PI * 2
      superPoint(s, t, p)
      positions.push(p.x, p.y, p.z)
      // uv in metres-ish so the panel texture tiles evenly
      const perim = Math.PI * (s.a + (s.bt + s.bb) / 2)
      uvs.push((j / M) * perim, s.z)
    }
  }
  const descending = secs[0].z > secs[secs.length - 1].z
  for (let i = 0; i < secs.length - 1; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * M + j
      const b = i * M + ((j + 1) % M)
      const c = (i + 1) * M + j
      const d = (i + 1) * M + ((j + 1) % M)
      // outward-facing winding depends on which way the sections run along z
      if (descending) indices.push(a, c, b, b, c, d)
      else indices.push(a, b, c, b, d, c)
    }
  }
  const addCap = (ringIndex: number, flip: boolean) => {
    const s = secs[ringIndex]
    const centre = positions.length / 3
    positions.push(s.x ?? 0, s.y ?? 0, s.z)
    uvs.push(0, s.z)
    for (let j = 0; j < M; j++) {
      const a = ringIndex * M + j
      const b = ringIndex * M + ((j + 1) % M)
      if (flip) indices.push(centre, b, a)
      else indices.push(centre, a, b)
    }
  }
  if (capStart) addCap(0, !descending)
  if (capEnd) addCap(secs.length - 1, descending)

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  // blueprint lines
  const lp: number[] = []
  for (let i = 0; i < secs.length; i += ringEvery) {
    for (let j = 0; j < M; j++) {
      const a = i * M + j
      const b = i * M + ((j + 1) % M)
      lp.push(positions[a * 3], positions[a * 3 + 1], positions[a * 3 + 2])
      lp.push(positions[b * 3], positions[b * 3 + 1], positions[b * 3 + 2])
    }
  }
  for (const j of [0, M / 4, M / 2, (3 * M) / 4].map(Math.round)) {
    for (let i = 0; i < secs.length - 1; i++) {
      const a = i * M + (j % M)
      const b = (i + 1) * M + (j % M)
      lp.push(positions[a * 3], positions[a * 3 + 1], positions[a * 3 + 2])
      lp.push(positions[b * 3], positions[b * 3 + 1], positions[b * 3 + 2])
    }
  }
  const lines = new THREE.BufferGeometry()
  lines.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3))
  return { geometry, lines }
}

/**
 * Extrude a flat outline into a thin bevelled slab.
 * axis 'y': points are (x, z) in plan view, thickness along y (wings, stabilators).
 * axis 'x': points are (z, y) in side view, thickness along x (fins, pylons).
 * taper: optional thickness multiplier as a function of the first coordinate.
 */
export const slab = (
  points: [number, number][],
  thickness: number,
  axis: 'x' | 'y',
  { bevel = 0.035, taper }: { bevel?: number; taper?: (u: number) => number } = {},
) => {
  const shape = new THREE.Shape()
  // axis y: shape (x, -z) then map (a, b, c) -> (a, c, -b)  [det +1]
  // axis x: shape (z, y) then map (a, b, c) -> (-c, b, a)  [det +1]
  points.forEach(([u, v], i) => {
    const sx = axis === 'y' ? u : u
    const sy = axis === 'y' ? -v : v
    if (i === 0) shape.moveTo(sx, sy)
    else shape.lineTo(sx, sy)
  })
  shape.closePath()
  const bevelThickness = Math.min(thickness * 0.4, bevel)
  const depth = Math.max(0.002, thickness - bevelThickness * 2)
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize: bevel * 0.8,
    bevelSegments: 2,
    curveSegments: 4,
  })
  g.translate(0, 0, -depth / 2)
  const m = new THREE.Matrix4()
  if (axis === 'y') m.set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1)
  else m.set(0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)
  g.applyMatrix4(m)
  if (taper) {
    const pos = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      if (axis === 'y') pos.setY(i, pos.getY(i) * taper(pos.getX(i)))
      else pos.setX(i, pos.getX(i) * taper(pos.getY(i)))
    }
    pos.needsUpdate = true
  }
  g.computeVertexNormals()
  return g
}

export const edges = (g: THREE.BufferGeometry, angle = 28) => new THREE.EdgesGeometry(g, angle)

/** Lathe a profile of (radius, z) points around the Z axis. List points tail (-z) to nose (+z). */
export const latheZ = (profile: [number, number][], segments = 28) => {
  const g = new THREE.LatheGeometry(
    profile.map(([r, z]) => new THREE.Vector2(Math.max(0, r), z)),
    segments,
  )
  // LatheGeometry builds along +Y; rotating +90deg about X maps +Y to +Z (a proper rotation, winding kept).
  g.rotateX(Math.PI / 2)
  g.computeVertexNormals()
  return g
}
