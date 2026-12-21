import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useStore } from '../lib/store'
import { stopScroll } from '../lib/scroll'

const LINES = ['PWR ........ ON', 'INS ........ ALIGN', 'APG-82 ..... STBY', 'F100 L/R ... IDLE', 'STORES ..... SAFE', 'HUD ........ GO']

/**
 * Start-up screen: a HUD that draws itself on while the scene compiles.
 * Skippable, and short when motion is reduced.
 */
export function Boot() {
  const booted = useStore((s) => s.booted)
  const reducedMotion = useStore((s) => s.reducedMotion)
  const set = useStore((s) => s.set)
  const root = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)
  const tl = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    stopScroll(true)
    let released = false
    const release = () => {
      if (released) return
      released = true
      stopScroll(false)
    }
    const finish = () => {
      release()
      set({ booted: true })
      gsap.to(el, { autoAlpha: 0, duration: reducedMotion ? 0.2 : 0.8, ease: 'power2.inOut', onComplete: () => setGone(true) })
    }
    if (reducedMotion) {
      const t = window.setTimeout(finish, 500)
      return () => {
        window.clearTimeout(t)
        release()
      }
    }
    const ctx = gsap.context(() => {
      const t = gsap.timeline({ onComplete: finish })
      tl.current = t
      t.fromTo('[data-draw]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: 0.06, ease: 'power2.out' })
        .fromTo('[data-line]', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.18, stagger: 0.16 }, 0.2)
        .fromTo('[data-title]', { autoAlpha: 0, letterSpacing: '0.6em' }, { autoAlpha: 1, letterSpacing: '0.25em', duration: 0.9, ease: 'power3.out' }, 0.7)
        .to('[data-bar]', { scaleX: 1, duration: 1.6, ease: 'power1.inOut' }, 0.2)
        .to({}, { duration: 0.35 })
    }, el)
    return () => {
      ctx.revert()
      release()
    }
  }, [reducedMotion, set])

  if (gone) return null

  return (
    <div
      ref={root}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink"
      role="status"
      aria-live="polite"
      aria-label={booted ? 'Ready' : 'Starting up'}
    >
      <div className="flex w-full max-w-md flex-col items-center px-6 text-hud">
        <svg viewBox="-120 -120 240 240" className="glow-hud h-44 w-44 sm:h-56 sm:w-56" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle data-draw r="100" pathLength={1} strokeDasharray="1 1" opacity="0.5" />
          <circle data-draw r="70" pathLength={1} strokeDasharray="1 1" />
          <path data-draw d="M-100 0h60M40 0h60M0 -100v60M0 40v60" pathLength={1} strokeDasharray="1 1" />
          <path data-draw d="M-26 0h14l6 8 6-8 6 8 6-8h14" pathLength={1} strokeDasharray="1 1" strokeWidth="2" />
          <path data-draw d="M-60 -40h30M30 -40h30M-60 40h30M30 40h30" pathLength={1} strokeDasharray="1 1" opacity="0.7" />
        </svg>
        <p data-title className="mt-6 font-display text-2xl font-bold tracking-[0.25em] text-paper sm:text-3xl">
          F-15E STRIKE EAGLE
        </p>
        <ul className="hud-text mt-5 w-56 space-y-1 text-[11px] text-hud/80">
          {LINES.map((l) => (
            <li key={l} data-line className="whitespace-pre">
              {l}
            </li>
          ))}
        </ul>
        <div className="mt-6 h-px w-56 bg-hud/20">
          <div data-bar className="h-px origin-left scale-x-0 bg-hud" />
        </div>
        <button
          type="button"
          onClick={() => tl.current?.progress(1)}
          className="hud-text mt-6 h-11 px-4 text-[11px] text-fog hover:text-paper"
        >
          Skip intro
        </button>
      </div>
    </div>
  )
}
