/**
 * Shown when WebGL is unavailable: a static sky with a top-down blueprint of the jet,
 * drawn from the same planform numbers the 3D model uses.
 */
const HALF: [number, number][] = [
  [0, 9.72],
  [0.2, 9.45],
  [0.46, 8.4],
  [0.66, 6.4],
  [0.72, 5.0],
  [1.57, 4.5],
  [1.62, 2.0],
  [6.52, -3.0],
  [6.22, -4.45],
  [1.7, -4.3],
  [1.9, -6.0],
  [2.45, -6.9],
  [2.45, -6.65],
  [4.35, -8.15],
  [4.35, -8.95],
  [1.8, -9.15],
  [1.1, -9.6],
  [0.25, -9.6],
  [0, -9.15],
]

const outline = () => {
  const right = HALF.map(([x, z]) => `${x},${-z}`)
  const left = [...HALF].reverse().map(([x, z]) => `${-x},${-z}`)
  return [...right, ...left].join(' ')
}

export function Fallback() {
  return (
    <div className="fixed inset-0 z-0 bg-gradient-to-b from-[#0c2340] via-[#1d4f80] to-[#9db8cf]" aria-hidden="true">
      <svg viewBox="-12 -12 24 24" className="absolute top-[8%] right-[-10%] h-[70svh] w-[70svh] rotate-[-30deg] opacity-80 md:right-[6%]">
        <polygon points={outline()} fill="rgb(5 8 12 / 0.55)" stroke="#59d8ff" strokeWidth="0.06" />
        <line x1="0" y1="-9.6" x2="0" y2="9.6" stroke="#59d8ff" strokeWidth="0.03" strokeDasharray="0.3 0.3" />
        {[-1.66, 1.66].map((x) => (
          <line key={x} x1={x} y1={3.5} x2={x} y2={7.8} stroke="#59d8ff" strokeWidth="0.08" />
        ))}
      </svg>
      <p className="hud-text absolute top-20 right-4 max-w-[14rem] text-right text-[10px] text-paper/70">
        3D view unavailable in this browser. Showing a blueprint instead.
      </p>
    </div>
  )
}
