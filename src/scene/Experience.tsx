import { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { Director } from './Director'
import { F15E } from './aircraft/F15EModel'
import { Stores } from './aircraft/Stores'
import { Sky, SUN_DIR } from './fx/Sky'
import { Clouds } from './fx/Clouds'
import { Afterburner } from './fx/Afterburner'
import { BlueprintGrid, SpeedStreaks, VaporCone, Vortices } from './fx/Airflow'
import { MissileLaunch } from './fx/MissileLaunch'
import { Flares } from './fx/Flares'
import { useStore } from '../lib/store'
import { sim } from '../lib/sim'

function Lights({ shadows }: { shadows: boolean }) {
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const scene = useThree((s) => s.scene)
  useFrame(() => {
    const bp = sim.params.blueprint
    const dusk = sim.params.dusk
    if (sun.current) sun.current.intensity = 3.2 * (1 - bp * 0.7) * (1 - dusk * 0.85)
    if (hemi.current) hemi.current.intensity = 1.1 * (1 - bp * 0.5) * (1 - dusk * 0.7)
    // the jet's reflections come from the environment map, so dim that too
    scene.environmentIntensity = 1 - dusk * 0.65
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#cfe3ff', '#6d7684', 1.1]} />
      <directionalLight
        ref={sun}
        position={SUN_DIR.clone().multiplyScalar(40).toArray()}
        intensity={3.2}
        color="#fff3e0"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
    </>
  )
}

function Post({ high }: { high: boolean }) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom luminanceThreshold={0.95} luminanceSmoothing={0.2} mipmapBlur intensity={0.85} radius={0.7} />
      <Vignette eskil={false} offset={0.22} darkness={0.55} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      {high ? <SMAA /> : <></>}
    </EffectComposer>
  )
}

export default function Experience() {
  const quality = useStore((s) => s.quality)
  const reducedMotion = useStore((s) => s.reducedMotion)
  const set = useStore((s) => s.set)
  const jet = useRef<THREE.Group>(null)
  const high = quality === 'high'

  return (
    <Canvas
      className="!fixed inset-0 !h-svh !w-full"
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
      dpr={high ? [1, 2] : [1, 1.5]}
      shadows={high}
      camera={{ fov: 40, near: 0.1, far: 4000, position: [10, 2, 22] }}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => set({ quality: 'low' })} flipflops={2} />
      <Director jet={jet} />
      <Lights shadows={high} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#bcd7ff" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[30, 30, 1]} />
        <Lightformer form="rect" intensity={5} color="#fff1dc" position={SUN_DIR.clone().multiplyScalar(10).toArray()} scale={[8, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#c9d4de" position={[0, -8, 0]} rotation-x={-Math.PI / 2} scale={[30, 30, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#9ec4ff" position={[-10, 2, -6]} scale={6} target={[0, 0, 0]} />
      </Environment>

      <Sky />
      <Clouds count={high ? 110 : 55} />
      <SpeedStreaks count={high ? 220 : 90} />
      <BlueprintGrid />

      <group ref={jet}>
        {/* the jet and everything attached to it appear together once the model has loaded */}
        <Suspense fallback={null}>
          <F15E>
            <Stores />
            <Afterburner reducedMotion={reducedMotion} />
            <Vortices />
            <VaporCone />
            <MissileLaunch />
            <Flares />
          </F15E>
        </Suspense>
      </group>

      <Post high={high} />
    </Canvas>
  )
}
