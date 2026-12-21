import { useMemo, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { getMaterials, withBlueprint } from '../materials'
import { sim } from '../../lib/sim'

/**
 * "F-15E Strike Eagle - Fighter Jet - Free" by bohmerang on Sketchfab, CC BY-NC-SA 4.0.
 * Re-encoded for the web (meshopt geometry, 2048px WebP textures). Credit is in the footer.
 */
export const MODEL_URL = `${import.meta.env.BASE_URL}models/f15e.glb`

// The file is in decimetres with the nose along +X. These put it in the scene frame used by
// every station, anchor and effect: metres, nose +Z, left wing +X, nose tip at z = 9.7.
const MODEL_ROTATION_Y = -Math.PI / 2
const MODEL_SCALE = 0.1
const MODEL_OFFSET_Z = -4.5

/** Clone the cached scene, give its materials the blueprint fade and its meshes outline lines. */
function prepare(source: THREE.Object3D) {
  const root = source.clone(true)
  const lines = getMaterials().lines
  const patched = new Map<THREE.Material, THREE.Material>()
  const gearDown: THREE.Object3D[] = []
  const gearUp: THREE.Object3D[] = []

  root.traverse((o) => {
    const name = o.name
    if (name.includes('landingOn')) gearDown.push(o)
    else if (name.includes('landingOff')) gearUp.push(o)

    if (!(o instanceof THREE.Mesh)) return
    const src = o.material as THREE.MeshStandardMaterial
    let mat = patched.get(src)
    if (!mat) {
      mat = withBlueprint(src.clone(), `glb-${src.name}`)
      patched.set(src, mat)
    }
    o.material = mat
    const opaque = !src.transparent
    o.castShadow = opaque
    o.receiveShadow = opaque
    if (opaque) {
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 32), lines)
      edges.raycast = () => {}
      o.add(edges)
    }
  })
  return { root, gearDown, gearUp }
}

/** The centreline pylon. The model has wing and CFT pylons but nothing under the belly. */
function CentrePylon() {
  const m = getMaterials()
  return (
    <mesh position={[0, -0.74, -0.8]} material={m.paintDark} castShadow>
      <boxGeometry args={[0.13, 0.25, 1.8]} />
    </mesh>
  )
}

/**
 * The F-15E. Gear and blueprint lines follow the shared scene params each frame.
 * Children (stores, afterburner, airflow, launch) share its frame.
 */
export function F15E({ children }: { children?: ReactNode }) {
  const { scene } = useGLTF(MODEL_URL, false, true)
  const model = useMemo(() => prepare(scene), [scene])
  const mats = getMaterials()

  useFrame(() => {
    const p = sim.params
    const down = p.gear > 0.5
    for (const o of model.gearDown) o.visible = down
    for (const o of model.gearUp) o.visible = !down
    mats.lines.opacity = p.blueprint * 0.4
    mats.lines.visible = p.blueprint > 0.01
  })

  return (
    <group>
      <group rotation-y={MODEL_ROTATION_Y} scale={MODEL_SCALE} position-z={MODEL_OFFSET_Z}>
        <primitive object={model.root} />
      </group>
      <CentrePylon />
      {children}
    </group>
  )
}

useGLTF.preload(MODEL_URL, false, true)
