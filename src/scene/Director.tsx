import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { sampleShots } from '../lib/keyframes'
import { clamp, damp, easeOutCubic } from '../lib/math'
import { defaultParams, sim, VECTOR_KEYS, NUMERIC_KEYS } from '../lib/sim'
import { useStore } from '../lib/store'
import { FEATURES } from '../data/specs'
import { blueprintUniform } from './materials'

/**
 * Turns scroll position into everything on screen: camera, jet pose, effect levels,
 * control-surface inputs and HUD readouts. Runs first each frame.
 */
export function Director({ jet }: { jet: React.RefObject<THREE.Group | null> }) {
  const { camera, size } = useThree()
  const reducedMotion = useStore((s) => s.reducedMotion)
  const booted = useStore((s) => s.booted)
  const target = useMemo(() => defaultParams(), [])
  const lookAt = useMemo(() => new THREE.Vector3(), [])
  const camPos = useMemo(() => new THREE.Vector3(), [])
  const anchor = useMemo(() => new THREE.Vector3(), [])
  const prevRot = useRef<[number, number, number]>([0, 0, 0])
  const first = useRef(true)

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    sim.time = state.clock.elapsedTime
    // the page snaps by section; with reduced motion the scene cuts to the nearest one instead of gliding
    const u = reducedMotion ? Math.round(sim.u) : sim.u
    sampleShots(u, target)

    // ease the live params toward the sampled shot (instant when motion is reduced)
    const p = sim.params
    const instant = reducedMotion || first.current
    first.current = false
    for (const k of VECTOR_KEYS) {
      const lambda = k === 'jetRot' ? 3.2 : 4.2
      for (let i = 0; i < 3; i++) p[k][i] = instant ? target[k][i] : damp(p[k][i], target[k][i], lambda, dt)
    }
    for (const k of NUMERIC_KEYS) p[k] = instant ? target[k] : damp(p[k], target[k], 4, dt)

    // intro fly-in once the boot screen clears
    if (booted && sim.introStart < 0) sim.introStart = sim.time
    const intro = reducedMotion ? 1 : sim.introStart < 0 ? 0 : easeOutCubic((sim.time - sim.introStart) / 3.4)
    const away = 1 - intro

    sim.travel += reducedMotion ? 0 : (p.speed * 42 + away * 120) * dt

    // jet pose with a little life in it
    const g = jet.current
    const bob = reducedMotion ? 0 : 1
    const t = sim.time
    const rx = p.jetRot[0] + Math.sin(t * 0.9) * 0.012 * bob
    const ry = p.jetRot[1] + Math.sin(t * 0.37) * 0.01 * bob
    const rz = p.jetRot[2] + Math.sin(t * 0.6) * 0.025 * bob - away * 0.9
    if (g) {
      g.position.set(
        p.jetPos[0] + Math.sin(t * 0.5) * 0.08 * bob,
        p.jetPos[1] + Math.sin(t * 0.8) * 0.14 * bob - away * 5,
        p.jetPos[2] - away * away * 160,
      )
      g.rotation.set(rx, ry, rz, 'YXZ')
      g.updateMatrixWorld()
    }

    // control inputs follow how fast the pose is changing
    const rate = (i: number, v: number) => clamp(((v - prevRot.current[i]) / dt) * 1.8, -1, 1)
    const idle = reducedMotion ? 0 : Math.sin(t * 1.3) * 0.08
    sim.input.pitch = damp(sim.input.pitch, rate(0, rx) + idle * 0.5, 6, dt)
    sim.input.roll = damp(sim.input.roll, rate(2, rz) + idle, 6, dt)
    sim.input.yaw = damp(sim.input.yaw, rate(1, ry), 6, dt)
    prevRot.current = [rx, ry, rz]

    // camera: pull back on portrait screens so the 19 m jet fits
    const aspect = size.width / Math.max(1, size.height)
    const pull = aspect < 1 ? 1 + (1 - aspect) * 1.25 : 1
    lookAt.set(p.camTarget[0], p.camTarget[1], p.camTarget[2])
    camPos.set(p.camPos[0], p.camPos[1], p.camPos[2]).sub(lookAt).multiplyScalar(pull).add(lookAt)
    if (!reducedMotion) {
      camPos.x += sim.pointer.x * 0.6
      camPos.y -= sim.pointer.y * 0.35
    }
    camera.position.copy(camPos)
    camera.lookAt(lookAt)
    const cam = camera as THREE.PerspectiveCamera
    const fov = aspect < 1 ? p.fov * 1.08 : p.fov
    const shiftX = aspect >= 1 ? p.shiftX : 0
    const shiftY = aspect < 1 ? p.shiftY : 0
    if (Math.abs(cam.fov - fov) > 0.01 || shiftX !== 0 || shiftY !== 0 || cam.view) {
      cam.fov = fov
      if (shiftX !== 0 || shiftY !== 0) {
        const w = size.width
        const h = size.height
        cam.setViewOffset(w, h, (-shiftX * w) / 2, (shiftY * h) / 2, w, h)
      } else if (cam.view) {
        cam.clearViewOffset()
      }
      cam.updateProjectionMatrix()
    }

    blueprintUniform.value = p.blueprint

    // HUD readouts
    const hud = sim.hud
    hud.mach = clamp(0.72 + p.speed * 0.297, 0, 2.5)
    hud.altitude = 16000 + p.altitude * 42000 - rx * 2200
    hud.heading = (((90 + (ry * 180) / Math.PI + t * 0.6) % 360) + 360) % 360
    hud.pitchDeg = (-rx * 180) / Math.PI
    hud.rollDeg = (rz * 180) / Math.PI
    hud.g = 1 + Math.abs(sim.input.pitch) * 3 + p.vapor * 2.5 + p.vortex * 2

    // project feature anchors to screen for the DOM callouts
    if (g) {
      for (const f of FEATURES) {
        anchor.set(f.anchor[0], f.anchor[1], f.anchor[2])
        g.localToWorld(anchor)
        anchor.project(camera)
        const a = (sim.anchors[f.id] ??= { x: 0, y: 0, visible: false })
        a.x = (anchor.x * 0.5 + 0.5) * size.width
        a.y = (-anchor.y * 0.5 + 0.5) * size.height
        a.visible = anchor.z < 1 && Math.abs(anchor.x) < 1.1 && Math.abs(anchor.y) < 1.1
      }
    }
  })

  return null
}
