import { lazy, Suspense, useEffect, useRef } from 'react'
import { Screen, Kicker } from '../ui/Section'
import { ARMORY_ORDER, WEAPONS, type WeaponId } from '../data/weapons'
import { LOADOUTS, LOADOUT_ORDER } from '../data/loadouts'
import { SOURCES } from '../data/sources'
import { useStore } from '../lib/store'

const WeaponViewer = lazy(() => import('../ui/WeaponViewer'))

const ROLE_COLOUR: Record<string, string> = {
  'Air-to-air': 'text-hud',
  'Air-to-ground': 'text-burn',
  Fuel: 'text-print',
  Sensor: 'text-print',
}

export function Armory() {
  const loadout = useStore((s) => s.loadout)
  const set = useStore((s) => s.set)
  const webgl = useStore((s) => s.webgl)

  return (
    <Screen id="armory" label="Armory">
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] bg-gradient-to-l from-ink/80 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58svh] bg-gradient-to-t from-ink/90 via-ink/60 to-transparent md:hidden" />

      <div className="relative flex flex-1 flex-col justify-end pb-[max(1rem,env(safe-area-inset-bottom))] md:ml-auto md:w-[min(460px,42vw)] md:justify-center md:pr-12 md:pb-0">
        <div className="px-4 md:px-0">
          <Kicker className="!text-burn">Armory</Kicker>
          <h2 className="mt-2 font-display text-4xl font-bold uppercase leading-none text-paper sm:text-5xl">Load it up</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-fog">
            Pick a loadout and watch the stores go on. Tap any weapon for its numbers.
          </p>

          <div role="radiogroup" aria-label="Loadout" className="mt-4 grid grid-cols-3 gap-1.5">
            {LOADOUT_ORDER.map((id) => {
              const l = LOADOUTS[id]
              const on = id === loadout
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set({ loadout: id })}
                  className={`min-h-11 border px-2 py-2 text-left transition-colors ${
                    on ? 'border-burn bg-burn/15 text-paper' : 'border-white/15 bg-ink/50 text-fog hover:border-white/40 hover:text-paper'
                  }`}
                >
                  <span className="block font-display text-sm font-semibold uppercase leading-tight tracking-wide sm:text-base">{l.name}</span>
                  <span className="hidden font-mono text-[10px] leading-tight text-fog sm:block">{l.summary}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-1.5 font-mono text-[10px] text-fog sm:hidden">{LOADOUTS[loadout].summary}</p>
        </div>

        {/* weapon list: a swipeable row on phones, a column on desktop */}
        <ul className="no-scrollbar mt-3 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 md:mt-5 md:grid md:grid-cols-2 md:overflow-visible md:px-0">
          {ARMORY_ORDER.map((id) => {
            const w = WEAPONS[id]
            return (
              <li key={id} className="shrink-0 snap-start md:snap-align-none">
                <button
                  type="button"
                  onClick={() => set({ detail: id })}
                  className="group panel flex h-full min-h-16 w-40 flex-col justify-between p-3 text-left transition-colors hover:border-hud/60 md:w-full"
                >
                  <span className={`hud-text text-[9px] ${ROLE_COLOUR[w.role]}`}>{w.role}</span>
                  <span className="mt-1 font-display text-lg font-semibold leading-tight text-paper">{w.name}</span>
                  <span className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-fog">
                    {w.nickname}
                    <span aria-hidden="true" className="text-hud transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <WeaponDialog webgl={webgl} />
    </Screen>
  )
}

function WeaponDialog({ webgl }: { webgl: boolean }) {
  const detail = useStore((s) => s.detail)
  const set = useStore((s) => s.set)
  const dialog = useRef<HTMLDialogElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (detail && !d.open) {
      d.showModal()
      closeBtn.current?.focus()
    }
    if (!detail && d.open) d.close()
  }, [detail])

  const w = detail ? WEAPONS[detail as WeaponId] : null

  return (
    <dialog
      ref={dialog}
      onClose={() => set({ detail: null })}
      onClick={(e) => {
        if (e.target === dialog.current) set({ detail: null })
      }}
      aria-labelledby="weapon-title"
      className="m-auto max-h-[calc(100svh-2rem)] w-[calc(100vw-2rem)] max-w-3xl overflow-hidden border border-hud/30 bg-panel p-0 text-paper backdrop:bg-ink/80 backdrop:backdrop-blur-sm"
    >
      {w && (
        <div className="flex max-h-[calc(100svh-2rem)] flex-col md:flex-row">
          <div className="relative h-[34svh] shrink-0 bg-gradient-to-b from-[#0d1a26] to-ink md:h-auto md:min-h-[420px] md:w-1/2">
            {webgl ? (
              <Suspense fallback={<p className="hud-text absolute inset-0 grid place-items-center text-[11px] text-fog">Loading model…</p>}>
                <WeaponViewer id={w.id} />
              </Suspense>
            ) : null}
            <span className="hud-text pointer-events-none absolute bottom-2 left-3 text-[10px] text-fog">Drag to turn</span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
              <p className={`hud-text text-[10px] ${ROLE_COLOUR[w.role]}`}>{w.role}</p>
              <h3 id="weapon-title" className="mt-1 font-display text-3xl font-bold uppercase leading-none sm:text-4xl">
                {w.name}
              </h3>
              <p className="mt-1 font-mono text-xs text-fog">{w.nickname}</p>
              <p className="mt-3 text-sm leading-relaxed text-fog">{w.blurb}</p>
              <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {w.specs.map((s) => (
                  <div key={s.label} className="flex justify-between gap-4 py-2 text-sm">
                    <dt className="text-fog">{s.label}</dt>
                    <dd className="text-right font-mono text-paper">{s.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[11px] text-fog">
                Source:{' '}
                <a className="underline decoration-hud/50 underline-offset-2 hover:text-paper" href={SOURCES[w.source].url} target="_blank" rel="noreferrer">
                  {SOURCES[w.source].label}
                </a>
              </p>
            </div>
            {/* action stays pinned below the scrolling content */}
            <div className="border-t border-white/10 p-3 sm:p-4">
              <button
                type="button"
                ref={closeBtn}
                onClick={() => set({ detail: null })}
                className="hud-text h-11 w-full border border-hud/40 text-[11px] text-hud hover:bg-hud/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
