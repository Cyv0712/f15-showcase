import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LAUNCH_STATION, LOADOUTS, STATIONS, type LoadItem } from '../../data/loadouts'
import { useStore } from '../../lib/store'
import { sim } from '../../lib/sim'
import { clamp, damp, easeOutBack } from '../../lib/math'
import { WeaponModel } from '../weapons/Weapons'

/**
 * One store on its station. It flies up from below and settles onto the station when
 * its turn in the reveal comes, or straight away when the loadout changes mid-section.
 */
function Store({ item, order, count }: { item: LoadItem; order: number; count: number }) {
  const ref = useRef<THREE.Group>(null)
  const attach = useRef(0)
  const station = STATIONS[item.station]
  const side = Math.sign(station.pos[0]) || 1

  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const p = sim.params
    // sequential: store i loads during its slice of the reveal
    const target = clamp(p.reveal * (count + 1.5) - order)
    attach.current = damp(attach.current, target, 7, dt)
    const a = attach.current
    const e = easeOutBack(a)
    const hidden = item.station === LAUNCH_STATION && p.launch > 0.001
    g.visible = a > 0.004 && !hidden
    g.position.set(
      station.pos[0] + side * (1 - e) * 1.2,
      station.pos[1] - (1 - e) * 5,
      station.pos[2] - (1 - e) * 1.5,
    )
    g.rotation.z = side * (1 - e) * 0.6
  })

  return (
    <group ref={ref} visible={false}>
      <WeaponModel id={item.weapon} />
    </group>
  )
}

export function Stores() {
  const loadoutId = useStore((s) => s.loadout)
  const loadout = LOADOUTS[loadoutId]
  // the targeting pod is part of the jet model, so only the loadout's stores are added here
  return (
    <group>
      {loadout.items.map((item, i) => (
        // key includes the loadout so a change re-mounts and re-animates every store
        <Store key={`${loadoutId}-${item.station}-${item.weapon}`} item={item} order={i} count={loadout.items.length} />
      ))}
    </group>
  )
}
