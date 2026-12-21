import type { WeaponId } from './weapons'
import type { V3 } from '../lib/sim'

/**
 * Store stations. Each position is the attach point: the top-centre of the store,
 * which hangs below it, at the store's mid-length. Nose = +Z, left wing = +X.
 * Measured off the jet model's own pylons, rails and CFT stubs.
 */
export type StationKind = 'pylon' | 'rail' | 'cft' | 'centre' | 'pod'
export interface Station {
  pos: V3
  kind: StationKind
}

const WING_X = 2.926
const RAIL_X = [2.666, 3.184] as const // inboard, outboard rails either side of the wing pylon
const RAIL_Y = -0.146
const RAIL_Z = -0.6
const CFT_LOW_X = 1.775 // lower CFT rail
const CFT_OUT_X = 2.1 // outer CFT stubs

export const STATIONS = {
  LW: { pos: [WING_X, -0.3, -1.9], kind: 'pylon' },
  RW: { pos: [-WING_X, -0.3, -1.9], kind: 'pylon' },
  LWO: { pos: [RAIL_X[1], RAIL_Y, RAIL_Z], kind: 'rail' },
  LWI: { pos: [RAIL_X[0], RAIL_Y, RAIL_Z], kind: 'rail' },
  RWO: { pos: [-RAIL_X[1], RAIL_Y, RAIL_Z], kind: 'rail' },
  RWI: { pos: [-RAIL_X[0], RAIL_Y, RAIL_Z], kind: 'rail' },
  LC1: { pos: [CFT_LOW_X, -1.0, 0], kind: 'cft' },
  LC2: { pos: [CFT_LOW_X, -0.93, -3.7], kind: 'cft' },
  LO: { pos: [CFT_OUT_X, -0.85, -2.33], kind: 'cft' },
  RC1: { pos: [-CFT_LOW_X, -1.0, 0], kind: 'cft' },
  RC2: { pos: [-CFT_LOW_X, -0.93, -3.7], kind: 'cft' },
  RO: { pos: [-CFT_OUT_X, -0.85, -2.33], kind: 'cft' },
  CL: { pos: [0, -0.865, -0.8], kind: 'centre' },
  POD: { pos: [1.186, -1.1, 0.91], kind: 'pod' },
} satisfies Record<string, Station>

export type StationId = keyof typeof STATIONS

export interface LoadItem {
  station: StationId
  weapon: WeaponId
}

export type LoadoutId = 'superiority' | 'strike' | 'precision'

export interface Loadout {
  id: LoadoutId
  name: string
  summary: string
  /** order = the order stores fly on during the armory scroll */
  items: LoadItem[]
}

/** The station the launch sequence fires from. Every loadout puts an AIM-120 here. */
export const LAUNCH_STATION: StationId = 'LWI'

const selfDefence: LoadItem[] = [
  { station: 'LWO', weapon: 'aim9x' },
  { station: 'RWO', weapon: 'aim9x' },
  { station: 'LWI', weapon: 'aim120' },
  { station: 'RWI', weapon: 'aim120' },
]

export const LOADOUTS: Record<LoadoutId, Loadout> = {
  superiority: {
    id: 'superiority',
    name: 'Air superiority',
    summary: '6 AIM-120 · 2 AIM-9X · 3 tanks',
    items: [
      { station: 'CL', weapon: 'tank' },
      { station: 'LW', weapon: 'tank' },
      { station: 'RW', weapon: 'tank' },
      ...selfDefence,
      { station: 'LC1', weapon: 'aim120' },
      { station: 'RC1', weapon: 'aim120' },
      { station: 'LC2', weapon: 'aim120' },
      { station: 'RC2', weapon: 'aim120' },
    ],
  },
  strike: {
    id: 'strike',
    name: 'Deep strike',
    summary: '2 GBU-31 · 6 GBU-12 · 4 missiles · tank',
    items: [
      { station: 'CL', weapon: 'tank' },
      { station: 'LW', weapon: 'gbu31' },
      { station: 'RW', weapon: 'gbu31' },
      { station: 'LC1', weapon: 'gbu12' },
      { station: 'RC1', weapon: 'gbu12' },
      { station: 'LO', weapon: 'gbu12' },
      { station: 'RO', weapon: 'gbu12' },
      { station: 'LC2', weapon: 'gbu12' },
      { station: 'RC2', weapon: 'gbu12' },
      ...selfDefence,
    ],
  },
  precision: {
    id: 'precision',
    name: 'Precision',
    summary: '16 GBU-39 · 4 missiles · 3 tanks',
    items: [
      { station: 'CL', weapon: 'tank' },
      { station: 'LW', weapon: 'tank' },
      { station: 'RW', weapon: 'tank' },
      { station: 'LC1', weapon: 'gbu39' },
      { station: 'RC1', weapon: 'gbu39' },
      { station: 'LC2', weapon: 'gbu39' },
      { station: 'RC2', weapon: 'gbu39' },
      ...selfDefence,
    ],
  },
}

export const LOADOUT_ORDER: LoadoutId[] = ['superiority', 'strike', 'precision']
