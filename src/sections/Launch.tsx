import { Screen, Kicker } from '../ui/Section'
import { Steps } from '../ui/Steps'

const STEPS = [
  { title: 'Target sorted', body: 'The radar tracks a target far beyond visual range. The WSO assigns an AIM-120 and the jet steers into the launch zone.' },
  { title: 'Fox Three', body: 'The missile slides off its rail and its rocket motor lights. "Fox Three" is the radio call for an active-radar missile launch.' },
  { title: 'On its own', body: 'Datalink updates steer it mid-course. Close in, it switches on its own radar, so the crew can turn away.' },
]

export function Launch() {
  return (
    <Screen id="launch" label="Missile launch">
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[45%] bg-gradient-to-r from-ink/70 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62svh] bg-gradient-to-t from-ink/90 via-ink/70 to-transparent md:hidden" />
      <div className="relative flex flex-1 flex-col justify-end px-4 pt-24 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:justify-center md:px-16 md:pb-0">
        <Kicker className="!text-alert">Launch sequence</Kicker>
        <h2 className="mt-2 font-display text-4xl font-bold uppercase leading-none text-paper sm:text-5xl md:text-6xl">
          Beyond visual range
        </h2>
        <Steps steps={STEPS} />
      </div>
    </Screen>
  )
}
