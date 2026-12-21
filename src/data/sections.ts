export const SECTION_IDS = ['hero', 'anatomy', 'performance', 'armory', 'launch', 'flares', 'history', 'footer'] as const
export type SectionId = (typeof SECTION_IDS)[number]
