import { useEffect } from 'react'
import { SECTION_IDS } from '../data/sections'
import { initScroll, scrollToPosition, type ScrollPosition } from './scroll'
import { sim } from './sim'
import { useStore } from './store'

/**
 * Runs independently of WebGL: maps scroll to scene position, writes it into `sim`
 * every frame, and pushes the few discrete states React needs into the store.
 */
export function useScrollDriver() {
  useEffect(() => {
    const dispose = initScroll()
    const pos: ScrollPosition = { u: 0, index: 0 }
    let raf = 0

    const loop = () => {
      scrollToPosition(window.scrollY, pos)
      sim.u = pos.u
      const section = SECTION_IDS[pos.index]
      sim.section = section

      const st = useStore.getState()
      const launched = section === 'launch'
      if (st.section !== section || st.launched !== launched) st.set({ section, launched })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onPointer = (e: PointerEvent) => {
      sim.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      sim.pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      dispose()
    }
  }, [])
}
