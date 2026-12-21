import { SECTION_IDS } from '../data/sections'
import { SHOTS } from '../data/shots'
import { smoothstep } from './math'
import { NUMERIC_KEYS, VECTOR_KEYS, copyParams, defaultParams, type SceneParams } from './sim'

interface Key {
  u: number
  params: SceneParams
}

/** Each section's shot sits at its own index on the scene-position axis. */
export const shotU = (sec: (typeof SECTION_IDS)[number]) => SECTION_IDS.indexOf(sec)

/** Resolve the shot list into fully specified keyframes, sorted by u. */
const buildKeys = (): Key[] => {
  const sorted = [...SHOTS].sort((a, b) => shotU(a.sec) - shotU(b.sec))
  const running = defaultParams()
  return sorted.map((shot) => {
    for (const k of VECTOR_KEYS) {
      const v = shot[k]
      if (v) running[k] = [v[0], v[1], v[2]]
    }
    for (const k of NUMERIC_KEYS) {
      const v = shot[k]
      if (typeof v === 'number') running[k] = v
    }
    const params = defaultParams()
    copyParams(running, params)
    return { u: shotU(shot.sec), params }
  })
}

const KEYS = buildKeys()

/** Blend keyframes at u into `out`. Ease each span so the camera settles on every shot. */
export const sampleShots = (u: number, out: SceneParams) => {
  if (u <= KEYS[0].u) return copyParams(KEYS[0].params, out)
  const last = KEYS[KEYS.length - 1]
  if (u >= last.u) return copyParams(last.params, out)
  let i = 0
  while (i < KEYS.length - 2 && KEYS[i + 1].u <= u) i++
  const a = KEYS[i]
  const b = KEYS[i + 1]
  const t = smoothstep((u - a.u) / Math.max(1e-6, b.u - a.u))
  for (const k of VECTOR_KEYS) {
    const av = a.params[k]
    const bv = b.params[k]
    const o = out[k]
    o[0] = av[0] + (bv[0] - av[0]) * t
    o[1] = av[1] + (bv[1] - av[1]) * t
    o[2] = av[2] + (bv[2] - av[2]) * t
  }
  for (const k of NUMERIC_KEYS) out[k] = a.params[k] + (b.params[k] - a.params[k]) * t
}
