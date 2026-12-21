import { useRef } from 'react'
import { useStore } from '../lib/store'
import { useTicker } from '../lib/useTicker'
import { sim } from '../lib/sim'
import { formatNumber } from '../lib/math'
import { FLARE_HOLD, flaresDispensed } from '../data/flares'

const LADDER = [-20, -10, 10, 20, 30]

/**
 * Head-up display overlay. Numbers and the pitch ladder follow the 3D jet every frame.
 * Decorative: screen readers get the same figures from the section text.
 */
export function Hud() {
  const section = useStore((s) => s.section)
  const launched = useStore((s) => s.launched)
  const ladder = useRef<SVGGElement>(null)
  const heading = useRef<SVGGElement>(null)
  const mach = useRef<SVGTextElement>(null)
  const alt = useRef<SVGTextElement>(null)
  const g = useRef<SVGTextElement>(null)
  const hdg = useRef<SVGTextElement>(null)


  const level = section === 'performance' || section === 'launch' || section === 'flares' ? 1 : 0
  const visible = level > 0

  useTicker(() => {
    const h = sim.hud
    if (ladder.current) {
      ladder.current.setAttribute('transform', `rotate(${-h.rollDeg} 0 0) translate(0 ${h.pitchDeg * 6})`)
    }
    if (heading.current) heading.current.setAttribute('transform', `translate(${-(h.heading % 10) * 8} 0)`)
    if (mach.current) mach.current.textContent = h.mach.toFixed(2)
    if (alt.current) alt.current.textContent = formatNumber(Math.round(h.altitude / 10) * 10)
    if (g.current) g.current.textContent = `${h.g.toFixed(1)}G`
    if (hdg.current) hdg.current.textContent = String(Math.round(h.heading)).padStart(3, '0')

  }, visible)

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] flex items-start justify-center pt-[9svh] transition-opacity duration-700 md:items-center md:justify-end md:pt-0 md:pr-[4vw]"
      style={{ opacity: level }}
    >
      <svg
        viewBox="-400 -260 800 520"
        className="h-[34svh] w-[94vw] overflow-visible text-hud md:h-[58svh] md:w-[min(54vw,760px)]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        style={{ filter: 'drop-shadow(0 0 4px rgb(125 252 154 / 0.6))' }}
      >
        <defs>
          <clipPath id="hud-clip">
            <rect x="-170" y="-180" width="340" height="360" />
          </clipPath>
          <clipPath id="hdg-clip">
            <rect x="-120" y="-250" width="240" height="40" />
          </clipPath>
        </defs>

        {/* boresight */}
        <path d="M-26 0h14l6 8 6-8 6 8 6-8h14" />
        {/* pitch ladder */}
        <g clipPath="url(#hud-clip)">
          <g ref={ladder}>
            <path d="M-170 0h120M50 0h120" strokeWidth="1" opacity="0.8" />
            {LADDER.map((d) => {
              const y = -d * 6
              const dash = d < 0 ? '6 5' : undefined
              return (
                <g key={d}>
                  <path d={`M-90 ${y}h55v${d > 0 ? 8 : -8}M90 ${y}h-55v${d > 0 ? 8 : -8}`} strokeDasharray={dash} />
                  <text x="-118" y={y + 4} fill="currentColor" stroke="none" fontSize="12" className="font-mono">
                    {Math.abs(d)}
                  </text>
                  <text x="98" y={y + 4} fill="currentColor" stroke="none" fontSize="12" className="font-mono">
                    {Math.abs(d)}
                  </text>
                </g>
              )
            })}
          </g>
        </g>

        {/* heading tape */}
        <g clipPath="url(#hdg-clip)">
          <g ref={heading}>
            {Array.from({ length: 41 }, (_, i) => i - 20).map((i) => (
              <path key={i} d={`M${i * 8} -232v${i % 5 === 0 ? 10 : 5}`} />
            ))}
          </g>
        </g>
        <path d="M0 -214l-6 -8h12z" fill="currentColor" stroke="none" />
        <text ref={hdg} x="0" y="-196" textAnchor="middle" fill="currentColor" stroke="none" fontSize="14" className="font-mono">
          090
        </text>

        {/* airspeed (Mach) */}
        <rect x="-300" y="-16" width="86" height="32" />
        <text x="-292" y="-24" fill="currentColor" stroke="none" fontSize="11" className="font-mono">
          MACH
        </text>
        <text ref={mach} x="-222" y="7" textAnchor="end" fill="currentColor" stroke="none" fontSize="18" className="font-mono">
          0.90
        </text>
        <text ref={g} x="-300" y="44" fill="currentColor" stroke="none" fontSize="13" className="font-mono">
          1.0G
        </text>

        {/* altitude */}
        <rect x="214" y="-16" width="96" height="32" />
        <text x="222" y="-24" fill="currentColor" stroke="none" fontSize="11" className="font-mono">
          ALT FT
        </text>
        <text ref={alt} x="302" y="7" textAnchor="end" fill="currentColor" stroke="none" fontSize="18" className="font-mono">
          22,000
        </text>

        {/* weapon status during the launch */}
        {section === 'launch' && (
          <g fill="currentColor" stroke="none" className="font-mono">
            <text x="-300" y="150" fontSize="14">
              AIM-120 {launched ? '·  1 AWAY' : 'RDY'}
            </text>
            {launched && (
              <text x="0" y="170" textAnchor="middle" fontSize="34" className="animate-blink" fontWeight="700">
                FOX 3
              </text>
            )}
          </g>
        )}

        {/* countermeasures during the flares section */}
        {section === 'flares' && (
          <g fill="currentColor" stroke="none" className="font-mono">
            <text x="-300" y="150" fontSize="14">
              FLARE  {flaresDispensed(FLARE_HOLD)} DISPENSED
            </text>
            <text x="0" y="170" textAnchor="middle" fontSize="34" className="animate-blink" fontWeight="700">
              FLARE
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}
