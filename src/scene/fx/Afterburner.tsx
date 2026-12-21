import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sim } from '../../lib/sim'

// nozzle exits on the jet model
const EXIT_Z = -8.2
const NOZZLE_X = 0.663

/** Flame cone with shock diamonds. Shared by the jet's engines and the missile motor. */
export const makeFlameMaterial = (hue: 'engine' | 'rocket') =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uIntensity: { value: 0 }, uRocket: { value: hue === 'rocket' ? 1 : 0 } },
    vertexShader: /* glsl */ `
      varying float vT;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vT = -position.z;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      uniform float uRocket;
      varying float vT;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float t = clamp(vT, 0.0, 1.0);
        float core = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
        float diamonds = pow(0.5 + 0.5 * cos(t * 30.0 - uTime * 2.0), 8.0) * (1.0 - smoothstep(0.05, 0.6, t)) * (1.0 - uRocket);
        float fade = pow(1.0 - t, 1.7);
        vec3 hot = vec3(1.0, 0.86, 0.6);
        vec3 mid = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.7, 0.3), uRocket);
        vec3 tip = mix(vec3(0.35, 0.45, 1.0), vec3(1.0, 0.3, 0.05), uRocket);
        vec3 col = mix(tip, mix(mid, hot, core * fade), smoothstep(0.0, 0.35, fade));
        float flick = 0.82 + 0.18 * sin(uTime * 47.0 + t * 13.0) * sin(uTime * 23.0);
        float a = (fade * core * 0.85 + diamonds * core * 1.3) * uIntensity * flick;
        gl_FragColor = vec4(col * 2.6, a);
      }`,
  })

/** Unit flame: wide at z = 0, narrowing to z = -1. */
export const flameGeometry = (() => {
  let g: THREE.BufferGeometry | null = null
  return () => {
    if (!g) {
      g = new THREE.CylinderGeometry(0.12, 1, 1, 28, 12, true)
      g.rotateX(-Math.PI / 2) // +Y (narrow end) now points to -Z
      g.translate(0, 0, -0.5)
    }
    return g
  }
})()

export function Afterburner({ reducedMotion }: { reducedMotion: boolean }) {
  const material = useMemo(() => makeFlameMaterial('engine'), [])
  const glow = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.6, 0.5), toneMapped: false, transparent: true }),
    [],
  )
  const flames = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)

  useFrame((_, dt) => {
    const ab = sim.params.afterburner
    material.uniforms.uTime.value += reducedMotion ? 0 : dt
    material.uniforms.uIntensity.value = ab
    glow.opacity = Math.min(1, ab * 1.4)
    const f = flames.current
    if (f) {
      const flicker = reducedMotion ? 1 : 1 + Math.sin(sim.time * 31) * 0.03
      const len = (1.1 + ab * 3.6) * flicker
      f.children.forEach((c) => c.scale.set(0.36 + ab * 0.05, 0.36 + ab * 0.05, len))
      f.visible = ab > 0.02
    }
    if (light.current) light.current.intensity = ab * ab * 7
  })

  return (
    <group>
      <group ref={flames}>
        {[NOZZLE_X, -NOZZLE_X].map((x) => (
          <mesh key={x} position={[x, 0, EXIT_Z]} geometry={flameGeometry()} material={material} renderOrder={5} />
        ))}
      </group>
      {[NOZZLE_X, -NOZZLE_X].map((x) => (
        <mesh key={x} position={[x, 0, EXIT_Z + 0.5]} rotation={[0, Math.PI, 0]} material={glow}>
          <circleGeometry args={[0.34, 24]} />
        </mesh>
      ))}
      <pointLight ref={light} position={[0, -0.2, EXIT_Z - 3.2]} color="#ff8a3d" distance={9} decay={2} />
    </group>
  )
}
