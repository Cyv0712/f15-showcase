import { Canvas } from '@react-three/fiber'
import { Bounds, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { WeaponModel } from '../scene/weapons/Weapons'
import type { WeaponId } from '../data/weapons'
import { useStore } from '../lib/store'

/** Small turntable for one store. Loaded only when a weapon card is opened. */
export default function WeaponViewer({ id }: { id: WeaponId }) {
  const reducedMotion = useStore((s) => s.reducedMotion)
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 2]}
      camera={{ fov: 32, position: [4, 1.6, 3.4], near: 0.05, far: 200 }}
      gl={{ antialias: true }}
      aria-label={`3D model of the ${id}`}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 6, 3]} intensity={2.4} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#9ec4ff" position={[-5, 1, 2]} scale={[4, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#ffd7a8" position={[5, -1, -2]} scale={[4, 4, 1]} target={[0, 0, 0]} />
      </Environment>
      {/* fit the camera to whichever store is shown, whatever the panel's shape */}
      <Bounds fit clip observe margin={1.15}>
        <WeaponModel id={id} />
      </Bounds>
      <OrbitControls
        makeDefault
        autoRotate={!reducedMotion}
        autoRotateSpeed={1.6}
        enablePan={false}
        enableZoom={false}
        enableDamping
        minPolarAngle={0.5}
        maxPolarAngle={Math.PI - 0.5}
      />
    </Canvas>
  )
}
