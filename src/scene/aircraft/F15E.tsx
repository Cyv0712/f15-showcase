import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getMaterials } from '../materials'
import {
  AILERON,
  FIN_BASE_Y,
  FIN_X,
  FLAP,
  RUDDER_Z,
  STAB_PIVOT_Z,
  STAB_Y,
  WING_Y,
  getAirframe,
  type Part,
} from './airframe'
import { sim } from '../../lib/sim'
import { damp } from '../../lib/math'

const M = () => getMaterials()

/** A mesh plus its blueprint outline. */
function Piece({ part, material }: { part: Part; material: THREE.Material }) {
  const mats = M()
  return (
    <group>
      <mesh geometry={part.geometry} material={material} castShadow receiveShadow />
      <lineSegments geometry={part.lines} material={mats.lines} />
    </group>
  )
}

/** Group placed on a hinge line [x,z] a→b, with local +X running along it. Children deflect about local X. */
function Hinge({
  a,
  b,
  y,
  children,
  innerRef,
}: {
  a: readonly [number, number]
  b: readonly [number, number]
  y: number
  children: ReactNode
  innerRef: React.RefObject<THREE.Group | null>
}) {
  const angle = Math.atan2(-(b[1] - a[1]), b[0] - a[0])
  return (
    <group position={[a[0], y, a[1]]} rotation={[0, angle, 0]}>
      <group ref={innerRef}>{children}</group>
    </group>
  )
}

function Wing({ side, flapRef, aileronRef }: { side: 1 | -1; flapRef: React.RefObject<THREE.Group | null>; aileronRef: React.RefObject<THREE.Group | null> }) {
  const af = getAirframe()
  const mats = M()
  return (
    <group scale={[side, 1, 1]}>
      <group position={[0, WING_Y, 0]}>
        <Piece part={af.wing} material={mats.paint} />
      </group>
      <Hinge a={FLAP.a} b={FLAP.b} y={WING_Y - 0.01} innerRef={flapRef}>
        <Piece part={af.flap} material={mats.paint} />
      </Hinge>
      <Hinge a={AILERON.a} b={AILERON.b} y={WING_Y - 0.02} innerRef={aileronRef}>
        <Piece part={af.aileron} material={mats.paint} />
      </Hinge>
      {/* pylon + missile rails */}
      <group position={[3.7, 0, 0]}>
        <Piece part={af.wingPylon} material={mats.paintDark} />
        <mesh position={[0.25, -0.06, -1.55]} material={mats.paintDark}>
          <boxGeometry args={[0.36, 0.08, 2.3]} />
        </mesh>
        <mesh position={[-0.25, -0.06, -1.55]} material={mats.paintDark}>
          <boxGeometry args={[0.36, 0.08, 2.3]} />
        </mesh>
      </group>
      {/* nav light: red on the left wing, green on the right */}
      <mesh position={[6.42, WING_Y, -3.1]} material={side === 1 ? mats.light : mats.lightGreen}>
        <sphereGeometry args={[0.05, 8, 8]} />
      </mesh>
    </group>
  )
}

function Tail({ side, rudderRef, stabRef }: { side: 1 | -1; rudderRef: React.RefObject<THREE.Group | null>; stabRef: React.RefObject<THREE.Group | null> }) {
  const af = getAirframe()
  const mats = M()
  return (
    <group scale={[side, 1, 1]}>
      <group position={[FIN_X, FIN_BASE_Y, 0]}>
        <Piece part={af.fin} material={mats.paint} />
        <group position={[0, 0, RUDDER_Z]}>
          <group ref={rudderRef}>
            <Piece part={af.rudder} material={mats.paint} />
          </group>
        </group>
        <mesh position={[0, 2.78, -6.7]} material={mats.light}>
          <sphereGeometry args={[0.05, 8, 8]} />
        </mesh>
      </group>
      <group position={[0, STAB_Y, STAB_PIVOT_Z]}>
        <group ref={stabRef}>
          <Piece part={af.stab} material={mats.paint} />
        </group>
      </group>
    </group>
  )
}

function Nozzle({ x, groupRef }: { x: number; groupRef: React.RefObject<THREE.Group | null> }) {
  const af = getAirframe()
  const mats = M()
  return (
    <group position={[x, 0, 0]}>
      <group ref={groupRef}>
        <Piece part={af.nozzle} material={mats.metalHot} />
      </group>
      {/* flame holder */}
      <mesh position={[0, 0, -8.9]} rotation={[Math.PI / 2, 0, 0]} material={mats.dark}>
        <cylinderGeometry args={[0.44, 0.44, 0.05, 20]} />
      </mesh>
      <mesh position={[0, 0, -8.94]} material={mats.metal}>
        <torusGeometry args={[0.24, 0.03, 6, 20]} />
      </mesh>
    </group>
  )
}

function Canopy() {
  const af = getAirframe()
  const mats = M()
  const cz = 4.45
  const rx = 0.5
  const ry = 0.52
  const rz = 1.95
  const bow = (z: number) => {
    const f = Math.sqrt(Math.max(0, 1 - ((z - cz) / rz) ** 2))
    return (
      <mesh key={z} position={[0, 0.66, z]} scale={[rx * f, ry * f, 1]} material={mats.paintDark}>
        <torusGeometry args={[1.0, 0.06, 6, 28, Math.PI]} />
      </mesh>
    )
  }
  return (
    <group>
      <group position={[0, 0.66, cz]} scale={[rx, ry, rz]}>
        <mesh geometry={af.canopy.geometry} material={mats.glass} renderOrder={2} />
        <lineSegments geometry={af.canopy.lines} material={mats.lines} />
      </group>
      {bow(5.72)}
      {bow(4.05)}
      {/* crew: pilot and WSO */}
      {[5.0, 3.72].map((z) => (
        <group key={z} position={[0, 0.9, z]}>
          <mesh material={mats.helmet}>
            <sphereGeometry args={[0.13, 16, 12]} />
          </mesh>
          <mesh position={[0, -0.05, -0.28]} material={mats.dark}>
            <boxGeometry args={[0.36, 0.5, 0.12]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Gear({ refs }: { refs: { nose: React.RefObject<THREE.Group | null>; left: React.RefObject<THREE.Group | null>; right: React.RefObject<THREE.Group | null> } }) {
  const mats = M()
  const leg = (len: number, wheelR: number, wheelW: number, twin = false) => (
    <>
      <mesh position={[0, -len / 2, 0]} material={mats.gear}>
        <cylinderGeometry args={[0.06, 0.07, len, 10]} />
      </mesh>
      {(twin ? [-0.16, 0.16] : [0]).map((dx) => (
        <mesh key={dx} position={[dx, -len, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.tyre}>
          <cylinderGeometry args={[wheelR, wheelR, wheelW, 20]} />
        </mesh>
      ))}
    </>
  )
  return (
    <>
      <group position={[0, -0.5, 5.9]} ref={refs.nose}>
        {leg(1.7, 0.3, 0.16, false)}
      </group>
      <group position={[1.2, -0.62, -1.3]} ref={refs.left}>
        {leg(1.53, 0.42, 0.26)}
      </group>
      <group position={[-1.2, -0.62, -1.3]} ref={refs.right}>
        {leg(1.53, 0.42, 0.26)}
      </group>
    </>
  )
}

/**
 * The code-built F-15E. Moving parts read the shared sim state every frame:
 * control surfaces follow sim.input, nozzles open in afterburner, gear and speed brake
 * follow their scene params.
 */
export function F15E({ children }: { children?: ReactNode }) {
  const af = getAirframe()
  const mats = M()

  const flapL = useRef<THREE.Group>(null)
  const flapR = useRef<THREE.Group>(null)
  const ailL = useRef<THREE.Group>(null)
  const ailR = useRef<THREE.Group>(null)
  const rudL = useRef<THREE.Group>(null)
  const rudR = useRef<THREE.Group>(null)
  const stabL = useRef<THREE.Group>(null)
  const stabR = useRef<THREE.Group>(null)
  const nozL = useRef<THREE.Group>(null)
  const nozR = useRef<THREE.Group>(null)
  const brake = useRef<THREE.Group>(null)
  const gearNose = useRef<THREE.Group>(null)
  const gearL = useRef<THREE.Group>(null)
  const gearR = useRef<THREE.Group>(null)
  const gearRoot = useRef<THREE.Group>(null)
  const flapState = useRef(0)

  useFrame((_, dt) => {
    const p = sim.params
    const { pitch, roll, yaw } = sim.input
    // differential stabilators help roll, ailerons do most of it
    if (stabL.current) stabL.current.rotation.x = pitch * 0.32 - roll * 0.12
    if (stabR.current) stabR.current.rotation.x = pitch * 0.32 + roll * 0.12
    if (ailL.current) ailL.current.rotation.x = -roll * 0.38
    if (ailR.current) ailR.current.rotation.x = roll * 0.38
    flapState.current = damp(flapState.current, p.gear > 0.5 ? 0.35 : 0, 3, dt)
    if (flapL.current) flapL.current.rotation.x = flapState.current
    if (flapR.current) flapR.current.rotation.x = flapState.current
    if (rudL.current) rudL.current.rotation.y = yaw * 0.35
    if (rudR.current) rudR.current.rotation.y = -yaw * 0.35
    if (brake.current) brake.current.rotation.x = p.brake * 0.75

    const open = 0.93 + p.afterburner * 0.13
    nozL.current?.scale.set(open, open, 1)
    nozR.current?.scale.set(open, open, 1)
    mats.metalHot.emissiveIntensity = p.afterburner * 0.45

    const g = p.gear
    if (gearRoot.current) gearRoot.current.visible = g > 0.01
    const up = (1 - g) * (Math.PI / 2)
    if (gearNose.current) gearNose.current.rotation.x = -up
    if (gearL.current) gearL.current.rotation.z = -up
    if (gearR.current) gearR.current.rotation.z = up

    mats.lines.opacity = p.blueprint * 0.55
    mats.lines.visible = p.blueprint > 0.01
  })

  return (
    <group>
      <Piece part={af.radome} material={mats.radome} />
      <Piece part={af.fuselage} material={mats.paint} />
      <Piece part={af.deck} material={mats.paint} />
      <Piece part={af.spine} material={mats.paint} />
      <Piece part={af.nacelleL} material={mats.paint} />
      <Piece part={af.nacelleR} material={mats.paint} />
      <Piece part={af.boomL} material={mats.paint} />
      <Piece part={af.boomR} material={mats.paint} />
      <Piece part={af.cftL} material={mats.paint} />
      <Piece part={af.cftR} material={mats.paint} />

      {/* intake mouths */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[1.14 * s, -0.15, 3.8]} material={mats.dark}>
            <boxGeometry args={[0.8, 1.06, 0.06]} />
          </mesh>
          {/* inner duct walls so the opening reads as a deep mouth */}
          <mesh position={[1.14 * s, -0.15, 4.06]} material={mats.paintDark}>
            <boxGeometry args={[0.74, 1.0, 0.5]} />
          </mesh>
        </group>
      ))}

      {/* speed brake on the spine, hinged at its front edge */}
      <group position={[0, 0.9, 1.6]}>
        <group ref={brake}>
          <mesh position={[0, 0.02, -1.05]} scale={[0.44, 0.06, 1.1]} material={mats.paint}>
            <sphereGeometry args={[1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        </group>
      </group>

      <Wing side={1} flapRef={flapL} aileronRef={ailL} />
      <Wing side={-1} flapRef={flapR} aileronRef={ailR} />
      <Tail side={1} rudderRef={rudL} stabRef={stabL} />
      <Tail side={-1} rudderRef={rudR} stabRef={stabR} />
      <Nozzle x={0.66} groupRef={nozL} />
      <Nozzle x={-0.66} groupRef={nozR} />
      <Canopy />

      {/* centreline and targeting-pod pylons */}
      <Piece part={af.centrePylon} material={mats.paintDark} />
      <group position={[1.1, 0, 0]}>
        <Piece part={af.podPylon} material={mats.paintDark} />
      </group>

      <group ref={gearRoot}>
        <Gear refs={{ nose: gearNose, left: gearL, right: gearR }} />
      </group>

      {children}
    </group>
  )
}
