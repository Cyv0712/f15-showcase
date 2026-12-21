import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sim } from '../../lib/sim'
import { NOISE } from './shaders'

export const SUN_DIR = new THREE.Vector3(0.45, 0.42, 0.78).normalize()

/** Gradient sky that darkens toward space with altitude and turns to drafting-board navy in blueprint mode. */
export function Sky() {
  const mesh = useRef<THREE.Mesh>(null)
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uAlt: { value: 0 },
          uBlueprint: { value: 0 },
          uDusk: { value: 0 },
          uSun: { value: SUN_DIR },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          ${NOISE}
          uniform float uAlt;
          uniform float uBlueprint;
          uniform float uDusk;
          uniform vec3 uSun;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 zen = mix(toLinear(vec3(0.07, 0.25, 0.58)), toLinear(vec3(0.005, 0.015, 0.06)), uAlt);
            vec3 hor = mix(toLinear(vec3(0.52, 0.68, 0.84)), toLinear(vec3(0.18, 0.34, 0.58)), uAlt);
            vec3 gnd = mix(toLinear(vec3(0.62, 0.70, 0.80)), toLinear(vec3(0.42, 0.52, 0.66)), uAlt);
            // dusk: deep navy overhead with a thin warm glow on the horizon
            zen = mix(zen, toLinear(vec3(0.006, 0.012, 0.045)), uDusk);
            hor = mix(hor, toLinear(vec3(0.17, 0.11, 0.16)), uDusk);
            gnd = mix(gnd, toLinear(vec3(0.02, 0.03, 0.07)), uDusk);
            vec3 col = h > 0.0 ? mix(hor, zen, pow(h, 0.5)) : mix(hor, gnd, smoothstep(0.0, 0.35, -h));
            float s = max(dot(d, uSun), 0.0);
            col += vec3(1.0, 0.86, 0.62) * (pow(s, 900.0) * 30.0 + pow(s, 12.0) * 0.35) * (1.0 - uDusk);
            // blueprint: dark navy with a faint vignette
            vec3 bp = mix(vec3(0.004, 0.012, 0.028), vec3(0.012, 0.035, 0.07), smoothstep(-0.6, 0.6, h));
            col = mix(col, bp, uBlueprint);
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [],
  )

  useFrame(({ camera }) => {
    mesh.current?.position.copy(camera.position)
    material.uniforms.uAlt.value = sim.params.altitude
    material.uniforms.uBlueprint.value = sim.params.blueprint
    material.uniforms.uDusk.value = sim.params.dusk
  })

  return (
    <mesh ref={mesh} material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[1500, 48, 24]} />
    </mesh>
  )
}
