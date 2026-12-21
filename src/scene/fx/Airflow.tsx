import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sim } from '../../lib/sim'
import { hash } from '../../lib/math'
import { NOISE } from './shaders'

/**
 * Thin streaks of air rushing past at speed. Each one is a camera-facing quad
 * stretched along Z, wrapped on the GPU.
 */
export function SpeedStreaks({ count }: { count: number }) {
  const RANGE = 60
  const { geometry, material } = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1)
    const g = new THREE.InstancedBufferGeometry()
    g.index = base.index
    g.setAttribute('position', base.getAttribute('position'))
    g.setAttribute('uv', base.getAttribute('uv'))
    const offsets = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = hash(i * 1.3) * Math.PI * 2
      const r = 5 + hash(i * 2.7) * 22
      offsets.set([Math.cos(a) * r, Math.sin(a) * r * 0.7, (hash(i * 3.9) - 0.5) * RANGE * 2], i * 3)
    }
    g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3))
    g.instanceCount = count
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTravel: { value: 0 }, uRange: { value: RANGE }, uIntensity: { value: 0 }, uLen: { value: 4 } },
      vertexShader: /* glsl */ `
        uniform float uTravel;
        uniform float uRange;
        uniform float uLen;
        attribute vec3 aOffset;
        varying vec2 vUv;
        varying float vFade;
        void main() {
          vec3 c = aOffset;
          c.z = mod(aOffset.z - uTravel * 1.4 + uRange, 2.0 * uRange) - uRange;
          vec3 wc = (modelMatrix * vec4(c, 1.0)).xyz;
          vec3 dir = normalize((modelMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
          vec3 side = normalize(cross(dir, cameraPosition - wc));
          vec3 p = wc + side * position.x * 0.035 + dir * position.y * uLen;
          vFade = 1.0 - smoothstep(uRange * 0.6, uRange, abs(c.z));
          vUv = uv;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        varying vec2 vUv;
        varying float vFade;
        void main() {
          float a = smoothstep(0.0, 0.5, vUv.y) * (1.0 - smoothstep(0.5, 1.0, vUv.y));
          a *= 1.0 - abs(vUv.x * 2.0 - 1.0);
          gl_FragColor = vec4(vec3(0.75, 0.88, 1.0), a * vFade * uIntensity * 0.55);
        }`,
    })
    return { geometry: g, material: m }
  }, [count])

  useFrame(() => {
    const s = sim.params.speed
    material.uniforms.uTravel.value = sim.travel
    material.uniforms.uIntensity.value = Math.max(0, (s - 1.5) / 4.5) * (1 - sim.params.blueprint)
    material.uniforms.uLen.value = 2 + s * 2.2
  })

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={3} />
}

/** Condensation ribbons trailing from both wingtips. Lives inside the jet's group. */
export function Vortices() {
  const { geometry, material } = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 1, 60)
    g.translate(0, 0.5, 0) // y from 0 (tip) to 1 (far end)
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 }, uIntensity: { value: 0 }, uLen: { value: 34 } },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uLen;
        varying vec2 vUv;
        void main() {
          float t = position.y;
          vec3 c = vec3(0.0, 0.0, -t * uLen);
          c.x += sin(t * 9.0 - uTime * 3.0) * 0.06 * t;
          c.y += cos(t * 7.0 - uTime * 2.5) * 0.08 * t + t * 0.4;
          vec3 wc = (modelMatrix * vec4(c, 1.0)).xyz;
          vec3 dir = normalize((modelMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
          vec3 side = normalize(cross(dir, cameraPosition - wc));
          float w = 0.07 + t * 0.55;
          gl_Position = projectionMatrix * viewMatrix * vec4(wc + side * position.x * w, 1.0);
          vUv = vec2(position.x + 0.5, t);
        }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        uniform float uTime;
        uniform float uIntensity;
        varying vec2 vUv;
        void main() {
          float t = vUv.y;
          float edge = 1.0 - abs(vUv.x * 2.0 - 1.0);
          float n = fbm(vec2(vUv.x * 3.0, t * 14.0 - uTime * 6.0));
          float a = pow(1.0 - t, 1.6) * smoothstep(0.0, 0.03, t) * pow(edge, 1.2) * (0.5 + n);
          gl_FragColor = vec4(vec3(0.95, 0.97, 1.0), a * uIntensity * 0.7);
        }`,
    })
    return { geometry: g, material: m }
  }, [])

  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt
    material.uniforms.uIntensity.value = sim.params.vortex * (1 - sim.params.blueprint)
  })

  return (
    <group>
      {[6.45, -6.45].map((x) => (
        <mesh key={x} position={[x, 0.2, -4.5]} geometry={geometry} material={material} frustumCulled={false} renderOrder={4} />
      ))}
    </group>
  )
}

/** Prandtl–Glauert style vapor cone wrapping the airframe at transonic speed. */
export function VaporCone() {
  const { geometry, material } = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.9, 6.2, 7.5, 64, 16, true)
    g.rotateX(Math.PI / 2) // narrow end (+Y) now faces the nose (+Z)
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 }, uIntensity: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        uniform float uTime;
        uniform float uIntensity;
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.3);
          float n = fbm(vec2(vUv.x * 18.0, vUv.y * 4.0 + uTime * 1.5));
          float along = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
          float a = rim * along * (0.35 + n * 0.9) * uIntensity * 0.75;
          gl_FragColor = vec4(vec3(0.96, 0.98, 1.0), a);
        }`,
    })
    return { geometry: g, material: m }
  }, [])

  useFrame((_, dt) => {
    material.uniforms.uTime.value += dt
    material.uniforms.uIntensity.value = sim.params.vapor
  })

  return <mesh position={[0, 0.2, 0.4]} geometry={geometry} material={material} renderOrder={6} />
}

/** Drafting grid under the jet in blueprint mode. */
export function BlueprintGrid() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uOpacity: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec3 vW;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vW = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          varying vec3 vW;
          float grid(vec2 p, float s) {
            vec2 q = p / s;
            vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
            return 1.0 - min(min(g.x, g.y), 1.0);
          }
          void main() {
            float d = length(vW.xz);
            float a = (grid(vW.xz, 1.0) * 0.28 + grid(vW.xz, 5.0) * 0.75) * (1.0 - smoothstep(8.0, 46.0, d));
            gl_FragColor = vec4(vec3(0.35, 0.85, 1.0) * 1.3, a * uOpacity);
          }`,
      }),
    [],
  )
  useFrame(() => {
    material.uniforms.uOpacity.value = sim.params.blueprint
  })
  return (
    <mesh position={[0, -2.42, 0]} rotation={[-Math.PI / 2, 0, 0]} material={material} renderOrder={0}>
      <planeGeometry args={[140, 140]} />
    </mesh>
  )
}
