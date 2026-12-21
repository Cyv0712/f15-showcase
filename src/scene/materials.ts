import * as THREE from 'three'

/** Shared uniform: 0 = painted jet, 1 = glowing blueprint. One value drives every material. */
export const blueprintUniform = { value: 0 }

/**
 * Patch a standard/physical material so it can fade into a dark-navy blueprint look
 * with a cyan fresnel rim. The rim is over 1.0 so bloom picks it up.
 */
export const withBlueprint = <T extends THREE.MeshStandardMaterial>(m: T, key: string): T => {
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uBlueprint = blueprintUniform
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uBlueprint;')
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        if (uBlueprint > 0.001) {
          vec3 vd = normalize(vViewPosition);
          float fr = pow(1.0 - abs(dot(normalize(normal), vd)), 2.4);
          vec3 bp = mix(vec3(0.015, 0.05, 0.1), vec3(0.35, 0.86, 1.0) * 1.7, fr);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, bp, uBlueprint);
          gl_FragColor.a = mix(gl_FragColor.a, max(gl_FragColor.a, 0.9), uBlueprint);
        }`,
      )
  }
  m.customProgramCacheKey = () => `bp-${key}`
  return m
}

/** Procedural panel lines, rivets and grime so the paint isn't flat. Tiles every 4 m. */
const makePanelTexture = () => {
  const size = 512
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, size, size)
  // subtle mottling
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const r = 6 + Math.random() * 30
    g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${0.015 + Math.random() * 0.02})`
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  // panels
  g.strokeStyle = 'rgba(0,0,0,0.32)'
  g.lineWidth = 1.6
  const cols = [0, 70, 150, 205, 290, 360, 430, 512]
  for (let i = 0; i < cols.length - 1; i++) {
    let y = 0
    while (y < size) {
      const h = 50 + Math.random() * 110
      g.strokeRect(cols[i] + 0.5, y + 0.5, cols[i + 1] - cols[i], h)
      // rivet rows
      g.fillStyle = 'rgba(0,0,0,0.18)'
      for (let x = cols[i] + 4; x < cols[i + 1]; x += 7) g.fillRect(x, y + 3, 1.4, 1.4)
      y += h
    }
  }
  // a few access hatches
  g.strokeStyle = 'rgba(0,0,0,0.26)'
  for (let i = 0; i < 10; i++) {
    const w = 18 + Math.random() * 30
    g.strokeRect(Math.random() * (size - w), Math.random() * (size - w), w, w * (0.6 + Math.random() * 0.6))
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(0.25, 0.25)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const created: { panel?: THREE.Texture; set?: ReturnType<typeof build> } = {}

const build = () => {
  const panel = (created.panel ??= makePanelTexture())
  return {
    // FS 36118 "Gunship Gray"-ish
    paint: withBlueprint(new THREE.MeshStandardMaterial({ color: '#626a71', roughness: 0.58, metalness: 0.32, map: panel }), 'paint'),
    paintDark: withBlueprint(new THREE.MeshStandardMaterial({ color: '#40464c', roughness: 0.6, metalness: 0.3, map: panel }), 'paintDark'),
    radome: withBlueprint(new THREE.MeshStandardMaterial({ color: '#5d646a', roughness: 0.42, metalness: 0.2 }), 'radome'),
    metal: withBlueprint(new THREE.MeshStandardMaterial({ color: '#3a3631', roughness: 0.36, metalness: 0.92 }), 'metal'),
    metalHot: withBlueprint(
      new THREE.MeshStandardMaterial({
        color: '#2b2724',
        roughness: 0.5,
        metalness: 0.85,
        emissive: '#ff5a12',
        emissiveIntensity: 0,
        flatShading: true,
        side: THREE.DoubleSide,
      }),
      'metalHot',
    ),
    dark: withBlueprint(new THREE.MeshStandardMaterial({ color: '#07090b', roughness: 0.9, metalness: 0.1 }), 'dark'),
    glass: withBlueprint(
      new THREE.MeshPhysicalMaterial({
        color: '#16212d',
        roughness: 0.04,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        transparent: true,
        opacity: 0.58,
        envMapIntensity: 2.2,
      }),
      'glass',
    ),
    goldGlass: withBlueprint(
      new THREE.MeshPhysicalMaterial({ color: '#4a3a12', roughness: 0.05, metalness: 0.8, clearcoat: 1, envMapIntensity: 2 }),
      'goldGlass',
    ),
    gear: withBlueprint(new THREE.MeshStandardMaterial({ color: '#c9ccca', roughness: 0.45, metalness: 0.5 }), 'gear'),
    tyre: withBlueprint(new THREE.MeshStandardMaterial({ color: '#121212', roughness: 0.95, metalness: 0 }), 'tyre'),
    helmet: withBlueprint(new THREE.MeshStandardMaterial({ color: '#59604d', roughness: 0.7, metalness: 0.05 }), 'helmet'),
    light: new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.3, 0.3), toneMapped: false }),
    lightGreen: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 3, 0.6), toneMapped: false }),
    // stores
    missile: withBlueprint(new THREE.MeshStandardMaterial({ color: '#d6dad5', roughness: 0.48, metalness: 0.12 }), 'missile'),
    olive: withBlueprint(new THREE.MeshStandardMaterial({ color: '#5d6247', roughness: 0.66, metalness: 0.2 }), 'olive'),
    tank: withBlueprint(new THREE.MeshStandardMaterial({ color: '#6a7177', roughness: 0.5, metalness: 0.3 }), 'tank'),
    bandYellow: withBlueprint(new THREE.MeshStandardMaterial({ color: '#d7ad1f', roughness: 0.5 }), 'bandYellow'),
    bandBrown: withBlueprint(new THREE.MeshStandardMaterial({ color: '#6b4a2b', roughness: 0.6 }), 'bandBrown'),
    seeker: withBlueprint(
      new THREE.MeshPhysicalMaterial({ color: '#1d1b16', roughness: 0.05, metalness: 0.6, clearcoat: 1, envMapIntensity: 2 }),
      'seeker',
    ),
    // blueprint overlay lines
    lines: new THREE.LineBasicMaterial({
      color: new THREE.Color(0.45, 1.3, 1.8),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    }),
  }
}

export type Materials = ReturnType<typeof build>

/** Materials are module singletons: the jet, the weapon viewer and the launch share them. */
export const getMaterials = (): Materials => (created.set ??= build())
