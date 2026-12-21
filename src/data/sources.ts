/**
 * Every figure on the site comes from one of these pages.
 * The af.mil fact sheets refused automated reads when this was built (HTTP 403),
 * so figures were taken from Wikipedia, whose F-15E specification box cites the
 * USAF F-15E flight manual (TO 1F-15E-1) and the USAF fact sheet.
 */
export const SOURCES = {
  f15e: {
    label: 'McDonnell Douglas F-15E Strike Eagle (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/McDonnell_Douglas_F-15E_Strike_Eagle',
  },
  f15eUsaf: {
    label: 'F-15E Strike Eagle fact sheet (U.S. Air Force)',
    url: 'https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104499/f-15e-strike-eagle/',
  },
  aim120: { label: 'AIM-120 AMRAAM (Wikipedia)', url: 'https://en.wikipedia.org/wiki/AIM-120_AMRAAM' },
  aim9: { label: 'AIM-9 Sidewinder (Wikipedia)', url: 'https://en.wikipedia.org/wiki/AIM-9_Sidewinder' },
  jdam: { label: 'Joint Direct Attack Munition (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Joint_Direct_Attack_Munition' },
  gbu12: { label: 'GBU-12 Paveway II (Wikipedia)', url: 'https://en.wikipedia.org/wiki/GBU-12_Paveway_II' },
  gbu39: { label: 'GBU-39 Small Diameter Bomb (Wikipedia)', url: 'https://en.wikipedia.org/wiki/GBU-39_Small_Diameter_Bomb' },
} as const

export type SourceId = keyof typeof SOURCES
