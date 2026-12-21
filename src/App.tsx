import { lazy, Suspense, useEffect } from 'react'
import { useScrollDriver } from './lib/useScrollDriver'
import { useStore } from './lib/store'
import { stopScroll } from './lib/scroll'
import { Boot } from './ui/Boot'
import { TopBar } from './ui/TopBar'
import { Hud } from './ui/Hud'
import { Fallback } from './ui/Fallback'
import { Hero } from './sections/Hero'
import { Anatomy } from './sections/Anatomy'
import { Performance } from './sections/Performance'
import { Armory } from './sections/Armory'
import { Launch } from './sections/Launch'
import { Countermeasures } from './sections/Countermeasures'
import { History } from './sections/History'
import { Footer } from './sections/Footer'

const Experience = lazy(() => import('./scene/Experience'))

export default function App() {
  useScrollDriver()
  const webgl = useStore((s) => s.webgl)
  const detail = useStore((s) => s.detail)
  const set = useStore((s) => s.set)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => set({ reducedMotion: mq.matches })
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [set])

  // freeze page scroll while the weapon sheet is open
  useEffect(() => {
    if (detail) {
      stopScroll(true)
      return () => stopScroll(false)
    }
  }, [detail])

  return (
    <>
      {webgl ? (
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      ) : (
        <Fallback />
      )}
      <Boot />
      <TopBar />
      <Hud />
      <main className="relative z-10">
        <Hero />
        <Anatomy />
        <Performance />
        <Armory />
        <Launch />
        <Countermeasures />
        <History />
        <Footer />
      </main>
    </>
  )
}
