import type { SourceId } from './sources'

export interface Stat {
  id: string
  label: string
  /** number the counter animates to */
  value: number
  decimals?: number
  prefix?: string
  unit: string
  /** shown under the number */
  detail: string
  source: SourceId
}

/** Performance figures, from the F-15E specification box. */
export const PERFORMANCE: Stat[] = [
  { id: 'speed', label: 'Top speed', value: 2.5, decimals: 1, prefix: 'Mach ', unit: '', detail: '1,650 mph at high altitude · Mach 1.2 down low', source: 'f15e' },
  { id: 'ceiling', label: 'Service ceiling', value: 60000, unit: 'ft', detail: '18,000 m', source: 'f15e' },
  { id: 'thrust', label: 'Thrust, each engine', value: 29160, unit: 'lbf', detail: 'F100-PW-229 in afterburner (129.7 kN)', source: 'f15e' },
  { id: 'climb', label: 'Rate of climb', value: 50000, unit: 'ft/min', detail: 'More than 250 m/s', source: 'f15e' },
  { id: 'range', label: 'Ferry range', value: 2100, unit: 'nmi', detail: 'With CFTs and three tanks · 687 nmi combat range', source: 'f15e' },
  { id: 'g', label: 'g limit', value: 9, prefix: '+', unit: 'g', detail: 'Thrust-to-weight 0.93', source: 'f15e' },
]

export const DIMENSIONS = [
  { label: 'Length', value: '63 ft 9.6 in', metric: '19.45 m' },
  { label: 'Wingspan', value: '42 ft 9.6 in', metric: '13.05 m' },
  { label: 'Height', value: '18 ft 6 in', metric: '5.64 m' },
  { label: 'Max takeoff', value: '81,000 lb', metric: '36,741 kg' },
] as const

export type FeatureId = 'radar' | 'cockpit' | 'engines' | 'cft' | 'pod'

export interface Feature {
  id: FeatureId
  index: string
  title: string
  kicker: string
  body: string
  facts: string[]
  /** point on the 3D jet the callout points at (metres, nose = +Z, left wing = +X) */
  anchor: [number, number, number]
}

/** Anatomy callouts. Text paraphrases the F-15E article; numbers are from its spec box. */
export const FEATURES: Feature[] = [
  {
    id: 'radar',
    index: '01',
    title: 'AN/APG-82(V)1 AESA radar',
    kicker: 'Nose',
    body: 'An active electronically scanned array radar replaced the older AN/APG-70 under the Radar Modernization Program, reaching initial operational capability in 2014.',
    facts: ['Air-to-air and air-to-ground modes', 'Replaced the AN/APG-70'],
    anchor: [0, -0.15, 8.6],
  },
  {
    id: 'cockpit',
    index: '02',
    title: 'Two-seat cockpit',
    kicker: 'Crew',
    body: 'A pilot up front and a weapon systems officer (WSO) behind. The back seat runs the radar, targeting pod and weapons while the pilot flies.',
    facts: ['Crew of 2', 'Pilot + weapon systems officer'],
    anchor: [0, 1.25, 4.6],
  },
  {
    id: 'engines',
    index: '03',
    title: 'Twin F100 turbofans',
    kicker: 'Power',
    body: 'Early jets flew with the F100-PW-220. The engine bays were built to take the more powerful F100-PW-229 Improved Performance Engine fitted to later batches.',
    facts: ['29,160 lbf each in afterburner (-229)', '23,770 lbf each in afterburner (-220)'],
    anchor: [0.66, 0, -8.1],
  },
  {
    id: 'cft',
    index: '04',
    title: 'Conformal fuel tanks',
    kicker: 'Reach',
    body: 'Tanks that hug the sides of the fuselage add fuel with far less drag than hanging tanks, and carry bomb racks of their own.',
    facts: ['12,915 lb of fuel internally', '22,267 lb with CFTs'],
    anchor: [2.1, -0.35, -1.2],
  },
  {
    id: 'pod',
    index: '05',
    title: 'Targeting pod',
    kicker: 'Eyes',
    body: 'A pod under the intake lets the WSO find, track and laser-mark targets day or night. F-15Es have carried LANTIRN, Sniper XR and Litening pods.',
    facts: ['Sniper XR shown here', 'Laser designator for guided bombs'],
    anchor: [1.19, -1.33, 1.9],
  },
]
