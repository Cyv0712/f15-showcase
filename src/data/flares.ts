/**
 * Countermeasure schedule for the flares section. The scene (3D particles) and the HUD both
 * read this, so they agree on what is in the sky.
 * Times are seconds after the first flare could leave the jet.
 */

/** How long one flare burns before it dies out. */
export const FLARE_LIFE = 3.6

export const FLARE_BURSTS = 6
/** Flares per burst, half from each side. */
export const FLARES_PER_BURST = 6
export const FLARE_COUNT = FLARE_BURSTS * FLARES_PER_BURST

const FIRST_BURST = 1.6
const BURST_GAP = 0.7

/** The moment the section holds on: four bursts are out and the newest is half a second old. */
export const FLARE_HOLD = 4.2

export const flareSide = (i: number) => (i % 2 === 0 ? 1 : -1)
/** 0 = innermost pair of the burst, 2 = outermost. */
export const flareRank = (i: number) => (i % FLARES_PER_BURST) >> 1

/** When flare i leaves its dispenser. Pairs (one per side) go together, pairs are staggered. */
export const flareFireTime = (i: number) =>
  FIRST_BURST + Math.floor(i / FLARES_PER_BURST) * BURST_GAP + flareRank(i) * 0.07

export const flaresDispensed = (T: number) => {
  let n = 0
  for (let i = 0; i < FLARE_COUNT; i++) if (flareFireTime(i) <= T) n++
  return n
}
