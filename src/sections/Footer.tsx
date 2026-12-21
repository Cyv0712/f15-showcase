import { SOURCES } from '../data/sources'
import { scrollToSection } from '../lib/scroll'
import { SoundToggle } from '../ui/TopBar'

export function Footer() {
  return (
    <footer id="footer" data-section="footer" aria-label="Sources and credits" className="relative flex min-h-svh flex-col justify-end">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70svh] bg-gradient-to-t from-ink via-ink/85 to-transparent" />
      <div className="relative px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 md:px-16">
        <p className="hud-text text-[11px] text-hud">Mission complete</p>
        <p className="mt-2 max-w-3xl font-display text-4xl font-bold uppercase leading-none text-paper sm:text-6xl">
          The Strike Eagle
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="hud-text h-11 border border-hud/40 px-4 text-[11px] text-hud hover:bg-hud/10"
          >
            Fly it again
          </button>
          <SoundToggle />
        </div>

        <div className="mt-10 grid gap-6 border-t border-white/10 pt-6 text-xs leading-relaxed text-fog md:grid-cols-2">
          <div>
            <h2 className="hud-text text-[10px] text-paper">Sources</h2>
            <ul className="mt-2 space-y-1">
              {Object.values(SOURCES).map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="break-words underline decoration-white/20 underline-offset-2 hover:text-paper">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="hud-text text-[10px] text-paper">About this page</h2>
            <p className="mt-2">
              An unofficial, educational showcase. It is not affiliated with or endorsed by the U.S. Air Force or the aircraft's
              manufacturers. The weapons and stores are simplified models built in code from published dimensions; loadouts are
              illustrative.
            </p>
            <p className="mt-3">
              Jet model:{' '}
              <a
                href="https://sketchfab.com/3d-models/f-15e-strike-eagle-fighter-jet-free-fff7d75490474e9b964d90cc031c8d01"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-white/20 underline-offset-2 hover:text-paper"
              >
                “F-15E Strike Eagle - Fighter Jet - Free”
              </a>{' '}
              by{' '}
              <a href="https://sketchfab.com/bohmerang" target="_blank" rel="noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-paper">
                bohmerang
              </a>
              , licensed under{' '}
              <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-paper">
                CC BY-NC-SA 4.0
              </a>
              . Compressed for the web; the compressed file is shared under the same licence.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
