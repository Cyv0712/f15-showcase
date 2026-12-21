import { useRef } from 'react'
import { SECTION_IDS, type SectionId } from '../data/sections'
import { scrollToSection } from '../lib/scroll'
import { useStore } from '../lib/store'
import { useTicker } from '../lib/useTicker'
import { sim } from '../lib/sim'
import { engineSound } from '../audio/engine'

const NAV: { id: SectionId; label: string }[] = [
  { id: 'anatomy', label: 'Airframe' },
  { id: 'performance', label: 'Performance' },
  { id: 'armory', label: 'Armory' },
  { id: 'launch', label: 'Launch' },
  { id: 'flares', label: 'Flares' },
  { id: 'history', label: 'History' },
]

export function SoundToggle() {
  const sound = useStore((s) => s.sound)
  const set = useStore((s) => s.set)
  const toggle = () => {
    if (sound) engineSound.stop()
    else void engineSound.start()
    set({ sound: !sound })
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={sound}
      aria-label={sound ? 'Turn engine sound off' : 'Turn engine sound on'}
      className="hud-text flex h-11 min-w-11 items-center justify-center gap-2 border border-hud/30 bg-ink/60 px-3 text-[11px] text-hud backdrop-blur transition-colors hover:bg-hud/10"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        {sound ? (
          <>
            <path d="M16.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 6a8.5 8.5 0 0 1 0 12" />
          </>
        ) : (
          <path d="M17 9l5 6M22 9l-5 6" />
        )}
      </svg>
      <span className="hidden sm:inline">{sound ? 'Sound on' : 'Sound'}</span>
    </button>
  )
}

export function TopBar() {
  const section = useStore((s) => s.section)
  const bar = useRef<HTMLDivElement>(null)

  useTicker(() => {
    if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, sim.u / (SECTION_IDS.length - 1))})`
  })

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-ink/80 via-ink/40 to-transparent pb-4">
      <div className="flex items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-8">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="pointer-events-auto flex h-11 items-center gap-2 font-display text-lg font-bold tracking-[0.2em] text-paper"
          aria-label="Back to top"
        >
          <svg width="22" height="22" viewBox="0 0 64 64" aria-hidden="true">
            <path d="M32 6l4 16 18 14v5l-18-6-1 13 7 6v3l-10-3-10 3v-3l7-6-1-13-18 6v-5l18-14z" fill="currentColor" className="text-hud" />
          </svg>
          F-15E
        </button>
        <nav aria-label="Sections" className="pointer-events-auto hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => scrollToSection(n.id)}
              aria-current={section === n.id ? 'true' : undefined}
              className={`hud-text h-11 px-3 text-[11px] transition-colors ${section === n.id ? 'text-hud glow-hud' : 'text-fog hover:text-paper'}`}
            >
              {n.label}
            </button>
          ))}
        </nav>
        <div className="pointer-events-auto">
          <SoundToggle />
        </div>
      </div>
      <div className="mx-4 mt-2 h-px bg-white/10 sm:mx-8">
        <div ref={bar} className="h-px origin-left bg-hud" style={{ transform: 'scaleX(0)' }} />
      </div>
    </header>
  )
}
