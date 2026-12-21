import { Screen, Kicker } from '../ui/Section'
import { Steps } from '../ui/Steps'

const STEPS = [
  { title: 'Missile warning', body: 'Sensors flag a heat-seeking missile coming in. The crew rolls the jet hard and reaches for the countermeasures.' },
  { title: 'Flares away', body: 'Magnesium flares burn far hotter than the engines, so to an infrared seeker they look like a better target than the jet.' },
  { title: 'Decoys in pairs', body: 'Flares go out in pairs, one from each side, so there is always a fresh decoy burning. The seeker chases the brightest heat it can see.' },
]

export function Countermeasures() {
  return (
    <Screen id="flares" label="Countermeasures">
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[45%] bg-gradient-to-r from-ink/70 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62svh] bg-gradient-to-t from-ink/90 via-ink/70 to-transparent md:hidden" />
      <div className="relative flex flex-1 flex-col justify-end px-4 pt-24 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:justify-center md:px-16 md:pb-0">
        <Kicker className="!text-alert">Countermeasures</Kicker>
        <h2 className="mt-2 font-display text-4xl font-bold uppercase leading-none text-paper sm:text-5xl md:text-6xl">
          Burn bright, break away
        </h2>
        <Steps steps={STEPS} />
      </div>
    </Screen>
  )
}
