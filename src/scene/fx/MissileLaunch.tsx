import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sim } from '../../lib/sim'
import { hash } from '../../lib/math'
import { LAUNCH_STATION, STATIONS } from '../../data/loadouts'
import { AIM120 } from '../weapons/Weapons'
import { flameGeometry, makeFlameMaterial } from './Afterburner'
import { NOISE } from './shaders'

/** Seconds of flight the launch section scrubs through. */
export const LAUNCH_SECONDS = 6
const PUFFS = 110
const AIR_DRIFT = 22 // how fast smoke falls behind the jet, m/s (stylised)

const S = STATIONS[LAUNCH_STATION].pos

/**
 * Missile path in the jet's frame. Deterministic in T, so scrolling back and forth
 * rewinds and replays the launch exactly.
 */
export const missilePath = (T: number, out: THREE.Vector3) => {
  const t = Math.max(0, T)
  const drop = Math.min(t, 0.9)
  out.set(
    S[0] + 0.45 * Math.min(1, t / 1.2),
    S[1] - 0.089 - 0.7 * drop * drop + 0.85 * Math.max(0, t - 0.7) ** 2,
    S[2] + 0.5 * 32 * t * t,
  )
  return out
}

export function MissileLaunch() {
  const missile = useRef<THREE.Group>(null)
  const flame = useRef<THREE.Mesh>(null)
  const flameMat = useMemo(() => makeFlameMaterial('rocket'), [])
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3() }), [])

  const smoke = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1)
    const g = new THREE.InstancedBufferGeometry()
    g.index = base.index
    g.setAttribute('position', base.getAttribute('position'))
    g.setAttribute('uv', base.getAttribute('uv'))
    const pos = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS * 3), 3)
    const size = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS), 1)
    const alpha = new THREE.InstancedBufferAttribute(new Float32Array(PUFFS), 1)
    pos.setUsage(THREE.DynamicDrawUsage)
    size.setUsage(THREE.DynamicDrawUsage)
    alpha.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('aPos', pos)
    g.setAttribute('aSize', size)
    g.setAttribute('aAlpha', alpha)
    g.instanceCount = PUFFS
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {},
      vertexShader: /* glsl */ `
        attribute vec3 aPos;
        attribute float aSize;
        attribute float aAlpha;
        varying vec2 vUv;
        varying float vAlpha;
        varying float vSeed;
        void main() {
          vec3 wc = (modelMatrix * vec4(aPos, 1.0)).xyz;
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          gl_Position = projectionMatrix * viewMatrix * vec4(wc + (right * position.x + up * position.y) * aSize, 1.0);
          vUv = uv;
          vAlpha = aAlpha;
          vSeed = float(gl_InstanceID) * 0.37;
        }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        varying vec2 vUv;
        varying float vAlpha;
        varying float vSeed;
        void main() {
          float n = fbm(vUv * 3.0 + vSeed);
          float r = length(vUv * 2.0 - 1.0) + (n - 0.5) * 0.6;
          float a = smoothstep(1.0, 0.2, r) * vAlpha;
          if (a < 0.003) discard;
          gl_FragColor = vec4(mix(vec3(0.72, 0.74, 0.76), vec3(0.97), n), a);
        }`,
    })
    return { geometry: g, material: m, pos, size, alpha }
  }, [])

  useFrame((_, dt) => {
    const lp = sim.params.launch
    const active = lp > 0.001 && lp < 0.999
    const T = lp * LAUNCH_SECONDS
    const g = missile.current
    if (g) {
      g.visible = lp > 0.001 && lp < 0.999
      missilePath(T, tmp.a)
      missilePath(T + 0.02, tmp.b)
      g.position.copy(tmp.a)
      g.lookAt(tmp.b.applyMatrix4(g.parent!.matrixWorld))
    }
    flameMat.uniforms.uTime.value += dt
    flameMat.uniforms.uIntensity.value = active ? 1 : 0
    if (flame.current) flame.current.scale.set(0.09, 0.09, 1.1 + Math.sin(sim.time * 50) * 0.12)

    // smoke puffs are emitted at fixed times along the path, then drift aft with the air
    const { pos, size, alpha } = smoke
    for (let i = 0; i < PUFFS; i++) {
      const te = 0.05 + (i / PUFFS) * LAUNCH_SECONDS
      const age = T - te
      if (!active && lp < 0.5) {
        alpha.setX(i, 0)
        continue
      }
      if (age <= 0) {
        alpha.setX(i, 0)
        continue
      }
      missilePath(te, tmp.a)
      tmp.a.x += (hash(i * 3.1) - 0.5) * age * 0.8
      tmp.a.y += (hash(i * 5.7) - 0.5) * age * 0.8 + age * 0.15
      tmp.a.z -= age * AIR_DRIFT + 1.8
      pos.setXYZ(i, tmp.a.x, tmp.a.y, tmp.a.z)
      size.setX(i, 0.35 + Math.min(age, 4) * 1.6)
      alpha.setX(i, Math.max(0, 1 - age / 5) * 0.7 * Math.min(1, age * 6) * sim.params.trail)
    }
    pos.needsUpdate = true
    size.needsUpdate = true
    alpha.needsUpdate = true
  })

  return (
    <group>
      <group ref={missile} visible={false}>
        {/* AIM120 hangs from its attach point; re-centre it on its axis */}
        <group position={[0, 0.089, 0]}>
          <AIM120 />
        </group>
        <mesh ref={flame} position={[0, 0, -1.83]} geometry={flameGeometry()} material={flameMat} renderOrder={6} />
      </group>
      <mesh geometry={smoke.geometry} material={smoke.material} frustumCulled={false} renderOrder={2} />
    </group>
  )
}
