import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sim } from '../../lib/sim'
import { hash } from '../../lib/math'
import { NOISE } from './shaders'

const RANGE = 280

/**
 * Billboarded cloud puffs. Positions wrap along Z on the GPU as `travel` grows,
 * so the jet appears to fly through them with no per-frame CPU work.
 */
export function Clouds({ count }: { count: number }) {
  const { geometry, material } = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1)
    const g = new THREE.InstancedBufferGeometry()
    g.index = base.index
    g.setAttribute('position', base.getAttribute('position'))
    g.setAttribute('uv', base.getAttribute('uv'))
    const offsets = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const deck = hash(i * 3.1) < 0.62
      let x = (hash(i * 7.7) - 0.5) * 340
      let y = deck ? -70 + hash(i * 1.9) * 40 : -22 + hash(i * 5.3) * 50
      if (!deck && Math.abs(x) < 20 && Math.abs(y) < 10) {
        x += Math.sign(x || 1) * 24
        y -= 12
      }
      offsets.set([x, y, (hash(i * 2.3) - 0.5) * RANGE * 2], i * 3)
      scales[i] = deck ? 55 + hash(i * 9.1) * 70 : 14 + hash(i * 4.4) * 30
      seeds[i] = hash(i * 13.3) * 10
    }
    g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3))
    g.setAttribute('aScale', new THREE.InstancedBufferAttribute(scales, 1))
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1))
    g.instanceCount = count

    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTravel: { value: 0 },
        uRange: { value: RANGE },
        uOpacity: { value: 1 },
        uAlt: { value: 0 },
        uDusk: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uTravel;
        uniform float uRange;
        attribute vec3 aOffset;
        attribute float aScale;
        attribute float aSeed;
        varying vec2 vUv;
        varying float vSeed;
        varying float vFade;
        void main() {
          vec3 c = aOffset;
          c.z = mod(aOffset.z - uTravel + uRange, 2.0 * uRange) - uRange;
          vec4 wc = modelMatrix * vec4(c, 1.0);
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec3 p = wc.xyz + (right * position.x + up * position.y * 0.62) * aScale;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float d = -mv.z;
          vFade = smoothstep(6.0, 40.0, d) * (1.0 - smoothstep(uRange * 0.7, uRange, abs(c.z)));
          vUv = uv;
          vSeed = aSeed;
        }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        uniform float uOpacity;
        uniform float uAlt;
        uniform float uDusk;
        varying vec2 vUv;
        varying float vSeed;
        varying float vFade;
        void main() {
          vec2 q = vUv * 2.0 - 1.0;
          float n = fbm(vUv * 3.2 + vSeed * 7.0);
          float n2 = fbm(vUv * 7.0 - vSeed * 3.0);
          float r = length(q * vec2(1.0, 1.25)) + (n - 0.5) * 0.75 + (n2 - 0.5) * 0.25;
          float a = smoothstep(1.0, 0.25, r);
          // never reach the quad's edges, so no billboard shows a hard border
          a *= smoothstep(1.0, 0.72, max(abs(q.x), abs(q.y)));
          vec3 lit = vec3(1.0);
          vec3 shade = mix(vec3(0.55, 0.62, 0.72), vec3(0.42, 0.5, 0.62), uAlt);
          vec3 col = mix(shade, lit, clamp(vUv.y * 0.9 + n * 0.45, 0.0, 1.0));
          col = mix(col, col * vec3(0.1, 0.12, 0.2), uDusk);
          float alpha = a * vFade * uOpacity * 0.82;
          if (alpha < 0.003) discard;
          gl_FragColor = vec4(col, alpha);
        }`,
    })
    return { geometry: g, material: m }
  }, [count])

  useFrame(() => {
    material.uniforms.uTravel.value = sim.travel
    material.uniforms.uOpacity.value = sim.params.clouds * (1 - sim.params.blueprint)
    material.uniforms.uAlt.value = sim.params.altitude
    material.uniforms.uDusk.value = sim.params.dusk
  })

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={1} />
}
