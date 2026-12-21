import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Screen, Kicker } from '../ui/Section'
import { DIMENSIONS } from '../data/specs'
import { useStore } from '../lib/store'

export function Hero() {
  const booted = useStore((s) => s.booted)
  const reducedMotion = useStore((s) => s.reducedMotion)
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!booted || !content.current) return
    const ctx = gsap.context(() => {
      gsap.from('[data-reveal]', {
        y: reducedMotion ? 0 : 40,
        autoAlpha: 0,
        duration: reducedMotion ? 0.3 : 1.1,
        stagger: 0.09,
        ease: 'power3.out',
        delay: reducedMotion ? 0 : 1.2,
      })
    }, content)
    return () => ctx.revert()
  }, [booted, reducedMotion])

  return (
    <Screen id="hero" label="F-15E Strike Eagle">
      {/* readability scrim behind the text only */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[68svh] bg-gradient-to-t from-ink/90 via-ink/50 to-transparent md:h-[55svh] md:from-ink/80 md:via-ink/30" />
      <div ref={content} className="relative flex flex-1 flex-col justify-end px-4 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-10 md:px-16 md:pb-16">
        <Kicker className="mb-3" >
          <span data-reveal className="inline-block">U.S. Air Force · Multirole strike fighter</span>
        </Kicker>
        <h1 className="font-display font-extrabold uppercase leading-[0.82] text-paper">
          <span data-reveal className="block text-[28vw] tracking-tight sm:text-[18vw] md:text-[13rem]">
            F-15E
          </span>
          <span data-reveal className="mt-2 block text-2xl tracking-[0.32em] text-paper/90 sm:text-3xl md:text-4xl">
            Strike Eagle
          </span>
        </h1>
        <p data-reveal className="mt-5 max-w-md text-base leading-relaxed text-fog sm:text-lg">
          Two seats, two engines, and room for a heavy load of missiles and bombs. Scroll to take it apart.
        </p>
        <dl data-reveal className="mt-7 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-3 border-t border-white/10 pt-4 sm:grid-cols-4">
          {DIMENSIONS.map((d) => (
            <div key={d.label}>
              <dt className="hud-text text-[10px] text-fog">{d.label}</dt>
              <dd className="font-display text-xl font-semibold text-paper sm:text-2xl">
                {d.value}
                <span className="ml-1 block font-mono text-[11px] font-normal text-fog sm:inline">{d.metric}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="pointer-events-none absolute right-4 bottom-8 hidden flex-col items-center gap-2 sm:right-10 md:flex">
        <span className="hud-text text-[10px] text-fog [writing-mode:vertical-rl]">Scroll</span>
        <span className="h-14 w-px bg-gradient-to-b from-hud to-transparent" />
      </div>
    </Screen>
  )
}
