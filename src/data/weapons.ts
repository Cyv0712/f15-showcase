import type { SourceId } from './sources'

export type WeaponId = 'aim9x' | 'aim120' | 'gbu31' | 'gbu12' | 'gbu39' | 'tank' | 'sniper'

export interface Weapon {
  id: WeaponId
  name: string
  nickname: string
  role: 'Air-to-air' | 'Air-to-ground' | 'Fuel' | 'Sensor'
  blurb: string
  specs: { label: string; value: string }[]
  source: SourceId
}

/** Only figures that appear on the cited page are listed. */
export const WEAPONS: Record<WeaponId, Weapon> = {
  aim120: {
    id: 'aim120',
    name: 'AIM-120 AMRAAM',
    nickname: 'Medium range',
    role: 'Air-to-air',
    blurb: 'A beyond-visual-range missile that switches on its own radar for the final run, so the jet can turn away after launch.',
    specs: [
      { label: 'Length', value: '12 ft (3.65 m)' },
      { label: 'Diameter', value: '7 in (178 mm)' },
      { label: 'Weight', value: '356 lb (161.5 kg), C-5/6/7' },
      { label: 'Speed', value: 'Mach 4' },
      { label: 'Guidance', value: 'Inertial, mid-course datalink, active radar' },
      { label: 'Range', value: '70–86 nmi (AIM-120D)' },
      { label: 'Deployed', value: 'Sep 1991, F-15 squadrons' },
    ],
    source: 'aim120',
  },
  aim9x: {
    id: 'aim9x',
    name: 'AIM-9X Sidewinder',
    nickname: 'Short range',
    role: 'Air-to-air',
    blurb: 'A dogfight missile. The X model sees its target as an infrared image and can lock on well off the nose.',
    specs: [
      { label: 'Length', value: '9 ft 11 in (3.02 m)' },
      { label: 'Diameter', value: '5 in (127 mm)' },
      { label: 'Weight', value: '188 lb (85.3 kg)' },
      { label: 'Speed', value: 'Mach 2.5+' },
      { label: 'Guidance', value: 'Imaging infrared homing' },
      { label: 'In USAF service', value: 'Since 1964 (family)' },
    ],
    source: 'aim9',
  },
  gbu31: {
    id: 'gbu31',
    name: 'GBU-31 JDAM',
    nickname: 'GPS-guided',
    role: 'Air-to-ground',
    blurb: 'A tail kit that turns an unguided bomb into an all-weather, GPS-guided one. The GBU-31 is the 2,000-pound class version.',
    specs: [
      { label: 'Guidance', value: 'GPS-aided inertial navigation' },
      { label: 'Accuracy', value: '16 ft (5 m) CEP or better' },
      { label: 'Range', value: 'Up to 15 nmi' },
      { label: 'F-15E load', value: 'Up to 8' },
      { label: 'In service', value: 'Since 1999' },
    ],
    source: 'jdam',
  },
  gbu12: {
    id: 'gbu12',
    name: 'GBU-12 Paveway II',
    nickname: 'Laser-guided',
    role: 'Air-to-ground',
    blurb: 'A 500-pound class bomb with a laser seeker on its nose. It steers toward the spot the targeting pod lights up.',
    specs: [
      { label: 'Length', value: '3.27 m (10.7 ft)' },
      { label: 'Diameter', value: '273 mm (10.7 in)' },
      { label: 'Weight', value: '230 kg (510 lb)' },
      { label: 'Guidance', value: 'Semi-active laser' },
      { label: 'Range', value: '14.8 km (9.2 mi)' },
      { label: 'In service', value: 'Since 1976' },
    ],
    source: 'gbu12',
  },
  gbu39: {
    id: 'gbu39',
    name: 'GBU-39 SDB',
    nickname: 'Small Diameter Bomb',
    role: 'Air-to-ground',
    blurb: 'A slim glide bomb with pop-out wings. Four ride on each rack, so one jet can carry many small, precise weapons.',
    specs: [
      { label: 'Length', value: '70.8 in (1.80 m)' },
      { label: 'Wings out', value: '5 ft 3.3 in (1.61 m)' },
      { label: 'Weight', value: '285 lb (129 kg)' },
      { label: 'Guidance', value: 'GPS/INS, 3 ft (1 m) CEP' },
      { label: 'Range', value: 'Over 60 nmi' },
      { label: 'In service', value: '2006' },
    ],
    source: 'gbu39',
  },
  tank: {
    id: 'tank',
    name: 'External fuel tank',
    nickname: 'Drop tank',
    role: 'Fuel',
    blurb: 'Up to three tanks hang under the wings and centerline. Together with the conformal tanks, the jet carries 34,162 lb of fuel.',
    specs: [
      { label: 'Capacity', value: '600 US gal (2,270 L)' },
      { label: 'Max carried', value: '3' },
      { label: 'Total fuel', value: '34,162 lb with CFTs' },
      { label: 'Ferry range', value: '2,100 nmi' },
    ],
    source: 'f15e',
  },
  sniper: {
    id: 'sniper',
    name: 'Sniper XR pod',
    nickname: 'Targeting pod',
    role: 'Sensor',
    blurb: 'Infrared and TV cameras plus a laser designator in one pod. The WSO uses it to find targets and guide laser bombs.',
    specs: [
      { label: 'Mount', value: 'Under the left intake' },
      { label: 'Alternatives', value: 'LANTIRN, Litening' },
      { label: 'Role', value: 'Targeting, laser designation' },
    ],
    source: 'f15e',
  },
}

export const ARMORY_ORDER: WeaponId[] = ['aim120', 'aim9x', 'gbu31', 'gbu12', 'gbu39', 'tank', 'sniper']
