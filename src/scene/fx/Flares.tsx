import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sim } from '../../lib/sim'
import { clamp, hash } from '../../lib/math'
import {
  FLARE_COUNT,
  FLARE_HOLD,
  FLARE_LIFE,
  flareFireTime,
  flareRank,
  flareSide,
} from '../../data/flares'
import { NOISE } from './shaders'

const TRAIL = 14 // smoke puffs behind each flare
const TRAIL_STEP = 0.05 // seconds between puffs
const AIR_DRIFT = 16 // how fast everything falls aft of the jet, m/s (stylised)
const DRAG = 1.6 // how quickly the ejection velocity bleeds off
const FALL = 0.8 // stylised sink, m/s²
const DISPENSER = [0.28, -0.78, -5.4] as const // under the aft fuselage, one each side

interface Flare {
  te: number
  side: number
  vx: number
  vy: number
  vz: number
  seed: number
}

/** Fixed per-flare launch parameters, so the same scroll position always shows the same sky. */
const FLARES: Flare[] = Array.from({ length: FLARE_COUNT }, (_, i) => {
  const side = flareSide(i)
  const rank = flareRank(i)
  const r = (k: number) => hash(i * 7.13 + k * 1.7)
  return {
    te: flareFireTime(i),
    side,
    vx: side * (1.4 + rank * 1.6 + r(1) * 1.6),
    vy: -(2.4 + r(2) * 3.4 + (2 - rank) * 0.5),
    vz: -(0.5 + r(3) * 1.5),
    seed: r(4) * 100,
  }
})

/** Flare position in the jet's frame, a seconds after it was ejected. */
const flarePos = (f: Flare, a: number, out: THREE.Vector3) => {
  const e = (1 - Math.exp(-DRAG * a)) / DRAG
  return out.set(
    DISPENSER[0] * f.side + f.vx * e + Math.sin(a * 2.3 + f.seed) * 0.12 * a,
    DISPENSER[1] + f.vy * e - 0.5 * FALL * a * a + Math.sin(a * 1.9 + f.seed * 1.3) * 0.1 * a,
    DISPENSER[2] + f.vz * e - AIR_DRIFT * a,
  )
}

/** 0 → 1 as the flare ignites, holds, then dies away over the last stretch of its life. */
const burn = (a: number) => clamp(a / 0.12) * (1 - clamp((a - (FLARE_LIFE - 0.9)) / 0.9))

const VERT = /* glsl */ `
  attribute vec3 aPos;
  attribute float aSize;
  attribute float aAlpha;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec3 wc = (modelMatrix * vec4(aPos, 1.0)).xyz;
    // a sprite that drifts close to the lens would swamp the frame: cap its apparent size and fade it out
    float dist = length((viewMatrix * vec4(wc, 1.0)).xyz);
    float s = min(aSize, dist * 0.1);
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    gl_Position = projectionMatrix * viewMatrix * vec4(wc + (right * position.x + up * position.y) * s, 1.0);
    vUv = uv;
    vAlpha = aAlpha * smoothstep(1.5, 6.0, dist);
    vSeed = float(gl_InstanceID) * 0.37;
  }`

/** A pool of camera-facing quads whose position, size and alpha are written every frame. */
const makeSprites = (count: number, material: THREE.ShaderMaterial) => {
  const base = new THREE.PlaneGeometry(1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = base.index
  geometry.setAttribute('position', base.getAttribute('position'))
  geometry.setAttribute('uv', base.getAttribute('uv'))
  const pos = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3)
  const size = new THREE.InstancedBufferAttribute(new Float32Array(count), 1)
  const alpha = new THREE.InstancedBufferAttribute(new Float32Array(count), 1)
  for (const a of [pos, size, alpha]) a.setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('aPos', pos)
  geometry.setAttribute('aSize', size)
  geometry.setAttribute('aAlpha', alpha)
  geometry.instanceCount = count
  return { geometry, material, pos, size, alpha }
}

const HEAD_MATERIAL = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        float r = length(vUv * 2.0 - 1.0);
        float core = exp(-r * r * 20.0);
        float halo = exp(-r * 3.4) * (1.0 - smoothstep(0.7, 1.0, r)) * 0.4;
        vec3 col = mix(vec3(1.0, 0.4, 0.09), vec3(1.0, 0.93, 0.78), core);
        float a = (core + halo) * vAlpha;
        if (a < 0.003) discard;
        // above 1.0 on purpose: the bloom pass picks these up
        gl_FragColor = vec4(col * (1.4 + 3.4 * core), a);
      }`,
  })

const SMOKE_MATERIAL = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTone: { value: 1 } },
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uTone;
      varying vec2 vUv;
      varying float vAlpha;
      varying float vSeed;
      void main() {
        float n = fbm(vUv * 3.0 + vSeed);
        float r = length(vUv * 2.0 - 1.0) + (n - 0.5) * 0.6;
        float a = smoothstep(1.0, 0.2, r) * vAlpha;
        if (a < 0.003) discard;
        gl_FragColor = vec4(mix(vec3(0.68, 0.7, 0.72), vec3(0.96), n) * uTone, a);
      }`,
  })

/**
 * The countermeasure flares. Deterministic in the section's scroll progress, so scrolling
 * back and forth rewinds and replays the salvo exactly. Lives in the jet's frame.
 */
export function Flares() {
  const light = useRef<THREE.PointLight>(null)
  const drawn = useRef(false)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const head = useMemo(() => makeSprites(FLARE_COUNT, HEAD_MATERIAL()), [])
  const smoke = useMemo(() => makeSprites(FLARE_COUNT * TRAIL, SMOKE_MATERIAL()), [])

  useFrame(() => {
    const show = sim.params.flares
    const active = show > 0.01
    // nothing to draw outside the section; clear once when leaving it
    if (!active && !drawn.current) return
    drawn.current = active
    // the salvo is held at one moment; only the shimmer moves
    const T = FLARE_HOLD
    // smoke is lit by the sky, so it darkens with the dusk
    smoke.material.uniforms.uTone.value = 1 - sim.params.dusk * 0.6

    let lx = 0
    let ly = 0
    let lz = 0
    let lw = 0

    for (let i = 0; i < FLARE_COUNT; i++) {
      const f = FLARES[i]
      const a = active ? T - f.te : -1
      const h = a > 0 && a < FLARE_LIFE ? burn(a) : 0

      if (h > 0) {
        flarePos(f, a, tmp)
        head.pos.setXYZ(i, tmp.x, tmp.y, tmp.z)
        const flick = 0.85 + 0.15 * Math.sin(sim.time * 41 + f.seed) * Math.sin(sim.time * 17 + f.seed * 2)
        head.size.setX(i, 2.0 * (0.7 + 0.3 * h) * flick)
        head.alpha.setX(i, h * flick * show)
        // the light follows the freshest, brightest flares
        const w = h * Math.exp(-a * 0.9)
        lx += tmp.x * w
        ly += tmp.y * w
        lz += tmp.z * w
        lw += w
      } else {
        head.alpha.setX(i, 0)
      }

      const fade = 1 - clamp((a - FLARE_LIFE) / 1)
      for (let k = 1; k <= TRAIL; k++) {
        const idx = i * TRAIL + (k - 1)
        const s = a - k * TRAIL_STEP
        if (s <= 0 || fade <= 0) {
          smoke.alpha.setX(idx, 0)
          continue
        }
        flarePos(f, s, tmp)
        const spread = 0.06 * k
        smoke.pos.setXYZ(
          idx,
          tmp.x + (hash(i * 13 + k * 1.3) - 0.5) * spread,
          tmp.y + (hash(i * 17 + k * 2.1) - 0.5) * spread,
          tmp.z,
        )
        smoke.size.setX(idx, 0.35 + k * TRAIL_STEP * 1.6)
        smoke.alpha.setX(idx, 0.4 * (1 - k / (TRAIL + 1)) * fade * Math.min(1, s * 8) * show)
      }
    }
    head.pos.needsUpdate = head.size.needsUpdate = head.alpha.needsUpdate = true
    smoke.pos.needsUpdate = smoke.size.needsUpdate = smoke.alpha.needsUpdate = true

    const l = light.current
    if (l) {
      if (lw > 0.001) l.position.set(lx / lw, ly / lw, lz / lw)
      l.intensity = Math.min(7, lw * 2.2) * show
    }
  })

  return (
    <group>
      <mesh geometry={smoke.geometry} material={smoke.material} frustumCulled={false} renderOrder={2} />
      <mesh geometry={head.geometry} material={head.material} frustumCulled={false} renderOrder={7} />
      <pointLight ref={light} color="#ff9a4d" intensity={0} distance={16} decay={2} position={[0, -1, -8]} />
    </group>
  )
}
