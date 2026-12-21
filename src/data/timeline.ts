export interface Milestone {
  date: string
  title: string
  body: string
}

/** Dates from the F-15E, GBU-39 and AIM-120 articles listed in sources.ts. */
export const TIMELINE: Milestone[] = [
  { date: '11 Dec 1986', title: 'First flight', body: 'The first production F-15E takes to the air.' },
  { date: 'Apr 1988', title: 'Into service', body: 'The first production jet goes to the 405th Tactical Training Wing at Luke AFB, Arizona.' },
  { date: '30 Sep 1989', title: 'Operational', body: 'The Strike Eagle reaches initial operational capability.' },
  { date: 'Jan 1991', title: 'Desert Storm', body: 'F-15Es fly strike missions from the opening days of the Gulf War.' },
  { date: 'Sep 1991', title: 'AMRAAM arrives', body: 'AIM-120 deployment begins with F-15 squadrons.' },
  { date: 'Oct 2006', title: 'Small Diameter Bomb', body: 'The GBU-39 reaches initial operational capability on the F-15E.' },
  { date: '2014', title: 'New radar', body: 'The AN/APG-82(V)1 AESA radar reaches initial operational capability.' },
]

export const VARIANTS = [
  { name: 'F-15A/B', note: 'The original single and two-seat Eagle' },
  { name: 'F-15C/D', note: 'Improved air-superiority Eagle' },
  { name: 'F-15E', note: 'Two-seat Strike Eagle for air and ground', current: true },
  { name: 'F-15EX', note: 'Eagle II, the newest variant' },
] as const
