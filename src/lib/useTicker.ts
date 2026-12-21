import { useEffect, useRef } from 'react'

/**
 * Run a callback every animation frame for DOM work that must track the 3D scene
 * (HUD numbers, callout lines, counters) without React re-renders.
 */
export function useTicker(cb: (now: number) => void, active = true) {
  const ref = useRef(cb)
  ref.current = cb
  useEffect(() => {
    if (!active) return
    let raf = 0
    const loop = (now: number) => {
      ref.current(now)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active])
}
