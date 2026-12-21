import * as THREE from 'three'
import type { ReactNode } from 'react'
import { latheZ, slab } from '../aircraft/geometry'
import { getMaterials } from '../materials'
import type { WeaponId } from '../../data/weapons'

/**
 * Store models. Each points nose-first along +Z with its origin at the attach point:
 * the top-centre of the body, so it hangs below wherever it is placed.
 * Proportions follow the published length/diameter where a source gives one.
 */

const cache = new Map<string, THREE.BufferGeometry>()
const memo = (key: string, make: () => THREE.BufferGeometry) => {
  let g = cache.get(key)
  if (!g) {
    g = make()
    cache.set(key, g)
  }
  return g
}

/** Trapezoid fin in the fin's own plane: root along z at radius r0, span outward. */
const finGeo = (key: string, rootZ0: number, rootZ1: number, tipZ0: number, tipZ1: number, span: number, t = 0.012) =>
  memo(key, () =>
    slab(
      [
        [rootZ0, 0],
        [tipZ0, span],
        [tipZ1, span],
        [rootZ1, 0],
      ],
      t,
      'x',
      { bevel: 0.004 },
    ),
  )

/** Four fins in an X around the body. */
function Fins({ geo, r, material, offset = Math.PI / 4 }: { geo: THREE.BufferGeometry; r: number; material: THREE.Material; offset?: number }) {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, 0, offset + (i * Math.PI) / 2]}>
          <mesh geometry={geo} material={material} position={[0, r * 0.9, 0]} castShadow />
        </group>
      ))}
    </>
  )
}

function Band({ r, z, w, material }: { r: number; z: number; w: number; material: THREE.Material }) {
  return (
    <mesh position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={material}>
      <cylinderGeometry args={[r * 1.012, r * 1.012, w, 24, 1, true]} />
    </mesh>
  )
}

/** Shift so the attach point (top of the body) is the origin. */
function Hang({ r, children }: { r: number; children: ReactNode }) {
  return <group position={[0, -r, 0]}>{children}</group>
}

export function AIM120() {
  const m = getMaterials()
  const r = 0.089
  const L = 3.65
  const body = memo('aim120', () =>
    latheZ([
      [0, -L / 2],
      [0.08, -L / 2],
      [r, -L / 2 + 0.05],
      [r, 1.3],
      [0.078, 1.55],
      [0.05, 1.73],
      [0.014, L / 2 - 0.005],
      [0, L / 2],
    ]),
  )
  const wing = finGeo('aim120w', 0.55, 0.05, 0.42, 0.18, 0.13)
  const tail = finGeo('aim120t', -1.42, -1.82, -1.62, -1.82, 0.16)
  return (
    <Hang r={r}>
      <mesh geometry={body} material={m.missile} castShadow />
      <Fins geo={wing} r={r} material={m.missile} />
      <Fins geo={tail} r={r} material={m.missile} />
      <Band r={r} z={1.05} w={0.05} material={m.bandYellow} />
      <Band r={r} z={-0.55} w={0.05} material={m.bandBrown} />
    </Hang>
  )
}

export function AIM9X() {
  const m = getMaterials()
  const r = 0.0635
  const L = 3.02
  const body = memo('aim9', () =>
    latheZ([
      [0, -L / 2],
      [0.055, -L / 2],
      [r, -L / 2 + 0.04],
      [r, L / 2 - 0.08],
      [0.058, L / 2 - 0.05],
    ]),
  )
  const tail = finGeo('aim9t', -1.22, -1.5, -1.38, -1.5, 0.09)
  const strake = finGeo('aim9s', 0.55, 0.1, 0.5, 0.15, 0.018, 0.008)
  return (
    <Hang r={r}>
      <mesh geometry={body} material={m.missile} castShadow />
      <mesh position={[0, 0, L / 2 - 0.05]} material={m.seeker}>
        <sphereGeometry args={[0.058, 16, 12]} />
      </mesh>
      <Fins geo={tail} r={r} material={m.missile} />
      <Fins geo={strake} r={r} material={m.missile} />
      <Band r={r} z={0.9} w={0.04} material={m.bandYellow} />
      <Band r={r} z={-0.45} w={0.04} material={m.bandBrown} />
    </Hang>
  )
}

export function GBU31() {
  const m = getMaterials()
  const r = 0.23
  const body = memo('gbu31', () =>
    latheZ([
      [0, -1.95],
      [0.15, -1.95],
      [0.16, -1.45],
      [0.21, -1.2],
      [r, -0.8],
      [r, 0.55],
      [0.215, 1.05],
      [0.17, 1.5],
      [0.09, 1.85],
      [0, 1.95],
    ]),
  )
  const tail = finGeo('gbu31t', -1.35, -1.93, -1.75, -1.95, 0.3, 0.02)
  const strake = finGeo('gbu31s', 0.4, -0.6, 0.25, -0.55, 0.07, 0.012)
  return (
    <Hang r={r}>
      <mesh geometry={body} material={m.olive} castShadow />
      <Fins geo={tail} r={0.16} material={m.olive} />
      <Fins geo={strake} r={r} material={m.olive} offset={Math.PI / 2} />
      <Band r={0.17} z={1.48} w={0.06} material={m.bandYellow} />
      {/* suspension lugs */}
      <mesh position={[0, r, 0]} material={m.metal}>
        <boxGeometry args={[0.05, 0.05, 0.8]} />
      </mesh>
    </Hang>
  )
}

export function GBU12() {
  const m = getMaterials()
  const r = 0.137
  const body = memo('gbu12', () =>
    latheZ([
      [0, -1.6],
      [0.1, -1.6],
      [0.11, -1.2],
      [r, -0.85],
      [r, 0.25],
      [0.12, 0.6],
      [0.075, 0.95],
      [0.06, 1.0],
      [0.06, 1.5],
      [0.05, 1.6],
    ]),
  )
  const canard = finGeo('gbu12c', 1.42, 1.1, 1.3, 1.2, 0.09, 0.01)
  const wing = finGeo('gbu12w', -0.95, -1.6, -1.35, -1.62, 0.34, 0.015)
  return (
    <Hang r={r}>
      <mesh geometry={body} material={m.olive} castShadow />
      <mesh position={[0, 0, 1.62]} material={m.seeker}>
        <sphereGeometry args={[0.06, 16, 10]} />
      </mesh>
      <Fins geo={canard} r={0.06} material={m.olive} />
      <Fins geo={wing} r={0.1} material={m.olive} />
      <Band r={r} z={0.15} w={0.06} material={m.bandYellow} />
    </Hang>
  )
}

/** One GBU-39 body, square-ish section, folded wing on top. */
function SDB() {
  const m = getMaterials()
  const nose = memo('sdbnose', () => new THREE.ConeGeometry(0.1, 0.35, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2))
  const tail = finGeo('sdbt', -0.62, -0.86, -0.78, -0.86, 0.09, 0.008)
  return (
    <group position={[0, -0.095, 0]}>
      <mesh material={m.olive} castShadow>
        <boxGeometry args={[0.14, 0.14, 1.4]} />
      </mesh>
      <mesh geometry={nose} position={[0, 0, 0.87]} material={m.olive} />
      <mesh position={[0, 0.08, 0]} material={m.paintDark}>
        <boxGeometry args={[0.13, 0.02, 1.0]} />
      </mesh>
      <Fins geo={tail} r={0.07} material={m.olive} />
    </group>
  )
}

/** BRU-61 rack carrying four GBU-39s, two abreast, two in tandem. */
export function GBU39Rack() {
  const m = getMaterials()
  return (
    <group>
      <mesh position={[0, -0.07, 0]} material={m.paintDark} castShadow>
        <boxGeometry args={[0.28, 0.14, 3.4]} />
      </mesh>
      {[-0.1, 0.1].map((x) =>
        [0.85, -0.85].map((z) => (
          <group key={`${x}${z}`} position={[x, -0.15, z]}>
            <SDB />
          </group>
        )),
      )}
    </group>
  )
}

export function FuelTank() {
  const m = getMaterials()
  const r = 0.38
  const body = memo('tank', () =>
    latheZ(
      [
        [0, -2.8],
        [0.06, -2.75],
        [0.2, -2.4],
        [0.33, -1.6],
        [r, -0.7],
        [r, 0.6],
        [0.33, 1.4],
        [0.21, 2.15],
        [0.07, 2.65],
        [0, 2.8],
      ],
      32,
    ),
  )
  return (
    <Hang r={r}>
      <mesh geometry={body} material={m.tank} castShadow />
    </Hang>
  )
}

export function SniperPod() {
  const m = getMaterials()
  const r = 0.15
  const body = memo('sniper', () =>
    latheZ([
      [0, -1.2],
      [0.08, -1.18],
      [0.13, -1.0],
      [r, -0.7],
      [r, 0.85],
      [0.145, 0.9],
    ]),
  )
  return (
    <Hang r={r}>
      <mesh geometry={body} material={m.paintDark} castShadow />
      {/* rotating sensor head */}
      <mesh position={[0, 0, 0.92]} material={m.paintDark}>
        <sphereGeometry args={[0.145, 20, 14]} />
      </mesh>
      <mesh position={[0, -0.02, 1.0]} rotation={[0.3, 0, 0]} material={m.goldGlass}>
        <cylinderGeometry args={[0.09, 0.09, 0.08, 6]} />
      </mesh>
    </Hang>
  )
}

export function WeaponModel({ id }: { id: WeaponId }) {
  switch (id) {
    case 'aim120':
      return <AIM120 />
    case 'aim9x':
      return <AIM9X />
    case 'gbu31':
      return <GBU31 />
    case 'gbu12':
      return <GBU12 />
    case 'gbu39':
      return <GBU39Rack />
    case 'tank':
      return <FuelTank />
    case 'sniper':
      return <SniperPod />
  }
}

/** Approximate length of each model, used to frame it in the viewer. */
export const WEAPON_LENGTH: Record<WeaponId, number> = {
  aim120: 3.65,
  aim9x: 3.02,
  gbu31: 3.9,
  gbu12: 3.27,
  gbu39: 3.4,
  tank: 5.6,
  sniper: 2.4,
}
