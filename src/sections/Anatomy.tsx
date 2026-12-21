import { useRef } from 'react'
import { Screen, Kicker } from '../ui/Section'
import { FEATURES } from '../data/specs'
import { useStore } from '../lib/store'
import { useTicker } from '../lib/useTicker'
import { sim } from '../lib/sim'

/**
 * Blueprint overview. Every system is listed on the card, and a numbered marker sits on the
 * live, projected point of the 3D model where that system is.
 */
export function Anatomy() {
  const section = useStore((s) => s.section)
  const active = section === 'anatomy'
  const markers = useRef<(HTMLSpanElement | null)[]>([])

  useTicker(() => {
    FEATURES.forEach((f, i) => {
      const el = markers.current[i]
      if (!el) return
      const a = sim.anchors[f.id]
      if (!a || !a.visible) {
        el.style.opacity = '0'
        return
      }
      el.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, -50%)`
      el.style.opacity = '1'
    })
  }, active)

  return (
    <Screen id="anatomy" label="Airframe overview">
      {active && (
        <div className="pointer-events-none fixed inset-0 z-10" aria-hidden="true">
          {FEATURES.map((f, i) => (
            <span
              key={f.id}
              ref={(el) => void (markers.current[i] = el)}
              style={{ opacity: 0 }}
              className="absolute top-0 left-0 grid h-7 w-7 place-items-center rounded-full border border-print bg-ink/70 font-mono text-[11px] text-print shadow-[0_0_12px_rgb(89_216_255/0.5)]"
            >
              {f.index}
            </span>
          ))}
        </div>
      )}

      <div className="relative z-20 flex flex-1 flex-col justify-end px-4 pt-24 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:justify-center md:px-16 md:pb-0">
        <div className="panel corner-frame w-full max-w-md p-5 sm:p-6 md:max-w-2xl" style={{ borderColor: 'rgb(89 216 255 / 0.3)' }}>
          <Kicker className="!text-print">Airframe</Kicker>
          <h2 className="glow-print mt-2 font-display text-4xl font-bold uppercase leading-none text-paper sm:text-5xl">Built to carry</h2>
          <p className="mt-3 hidden text-sm leading-relaxed text-fog sm:block sm:text-base">
            The Strike Eagle took the F-15 air-superiority fighter and added a second seat, a ground-attack radar, conformal fuel tanks and a much stronger structure. Five of its systems are marked on the blueprint.
          </p>
          <ol className="mt-3 grid gap-x-8 gap-y-2.5 border-t border-print/20 pt-3 sm:mt-4 sm:gap-y-3 sm:pt-4 md:grid-cols-2 md:gap-y-4">
            {FEATURES.map((f) => (
              <li key={f.id} className="flex gap-3">
                <span className="pt-0.5 font-mono text-xs text-print">{f.index}</span>
                <div>
                  <p className="hud-text text-[10px] text-print/80">{f.kicker}</p>
                  <h3 className="font-display text-lg font-semibold uppercase leading-tight text-paper">{f.title}</h3>
                  <p className="mt-1 hidden text-xs leading-snug text-fog md:block">{f.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Screen>
  )
}
