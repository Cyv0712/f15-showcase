import { Screen, Kicker } from '../ui/Section'
import { TIMELINE, VARIANTS } from '../data/timeline'

export function History() {
  return (
    <Screen id="history" label="History" className="justify-center">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/90 via-ink/70 to-ink/10 md:w-[70%] md:via-ink/70 md:to-transparent" />
      <div className="relative px-4 pt-24 pb-12 sm:px-10 md:px-16 md:py-14">
        <Kicker>Service history</Kicker>
        <h2 className="mt-2 max-w-xl font-display text-4xl font-bold uppercase leading-none text-paper sm:text-5xl md:text-6xl">
          Since 1986
        </h2>
        <ol className="mt-6 grid max-w-3xl gap-x-8 gap-y-5 md:grid-cols-2">
          {TIMELINE.map((m) => (
            <li key={m.title} className="relative border-l border-hud/40 pl-5">
              <span className="absolute top-1.5 -left-[6px] h-[11px] w-[11px] rotate-45 border border-hud bg-ink" aria-hidden="true" />
              <p className="hud-text text-[11px] text-hud">{m.date}</p>
              <h3 className="mt-0.5 font-display text-xl font-semibold uppercase leading-tight text-paper">{m.title}</h3>
              <p className="mt-1 text-[13px] leading-snug text-fog sm:text-sm">{m.body}</p>
            </li>
          ))}
        </ol>

        <h3 className="hud-text mt-8 text-[11px] text-fog">The Eagle family</h3>
        <ul className="mt-3 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-4">
          {VARIANTS.map((v) => (
            <li
              key={v.name}
              className={`border p-3 ${'current' in v && v.current ? 'border-hud bg-hud/10' : 'border-white/15 bg-ink/40'}`}
            >
              <p className="font-display text-xl font-bold text-paper">{v.name}</p>
              <p className="mt-1 text-xs leading-snug text-fog">{v.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </Screen>
  )
}
