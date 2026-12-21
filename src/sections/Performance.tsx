import { Screen, Kicker } from '../ui/Section'
import { PERFORMANCE } from '../data/specs'
import { formatNumber } from '../lib/math'

export function Performance() {
  return (
    <Screen id="performance" label="Performance">
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[52%] bg-gradient-to-r from-ink/75 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60svh] bg-gradient-to-t from-ink/85 to-transparent md:hidden" />
      <div className="relative flex flex-1 flex-col justify-end px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:justify-center md:px-16 md:pb-0">
        <Kicker>Performance</Kicker>
        <h2 className="mt-2 font-display text-4xl font-bold uppercase leading-none text-paper sm:text-5xl md:text-6xl">
          Fast, high
          <br className="hidden md:block" /> and far
        </h2>
        <p className="hud-text mt-3 text-[11px] text-burn">Afterburner · supersonic dash</p>
        <ul className="mt-5 grid max-w-xl grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3 md:mt-8 md:grid-cols-2 md:gap-y-6">
          {PERFORMANCE.map((s) => (
            <li key={s.id} className="border-l border-hud/40 pl-3">
              <p className="hud-text text-[10px] text-fog">{s.label}</p>
              <p className="font-display text-2xl font-bold leading-tight text-paper sm:text-3xl md:text-4xl">
                {s.prefix}
                {formatNumber(s.value, s.decimals ?? 0)}
                {s.unit && <span className="ml-1 text-base font-semibold text-fog sm:text-lg">{s.unit}</span>}
              </p>
              <p className="mt-0.5 hidden text-xs leading-snug text-fog sm:block">{s.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </Screen>
  )
}
