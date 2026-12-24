import v7PolishedData from './manuscript-v7-polished.json';

export type ManuscriptPov =
  | 'v7-first-person-polished'
  | 'v7-first-person'
  | 'v6-first-person'
  | 'v5-first-person'
  | 'first-person'
  | 'third-person';

export interface ManuscriptChapter {
  chapter_title: string;
  paragraphs: string[];
  chapter_id: number;
}

export interface ManuscriptPart {
  part_title: string;
  part_name: string;
  part_subtitle: string;
  chapters: ManuscriptChapter[];
  part_id: number;
}

export type ManuscriptData = ManuscriptPart[];

export const DEFAULT_MANUSCRIPT_POV: ManuscriptPov = 'v7-first-person-polished';

export const MANUSCRIPT_OPTIONS: Array<{
  value: ManuscriptPov;
  label: string;
}> = [
  { value: 'v7-first-person-polished', label: 'V7 First Person Polished (Default)' },
  { value: 'v7-first-person', label: 'V7 First Person' },
  { value: 'v6-first-person', label: 'V6 First Person' },
  { value: 'v5-first-person', label: 'V5 First Person' },
  { value: 'first-person', label: 'Old First Person' },
  { value: 'third-person', label: 'Third Person' },
];

const VALID_POVS = new Set<string>(MANUSCRIPT_OPTIONS.map((opt) => opt.value));

export const isValidManuscriptPov = (value: unknown): value is ManuscriptPov =>
  typeof value === 'string' && VALID_POVS.has(value);

const manuscriptCache: Partial<Record<ManuscriptPov, ManuscriptData>> = {
  'v7-first-person-polished': v7PolishedData as ManuscriptData,
};

const manuscriptLoaders: Record<ManuscriptPov, () => Promise<{ default: unknown }>> = {
  'v7-first-person-polished': async () => ({ default: v7PolishedData }),
  'v7-first-person': () => import('./manuscript-v7.json'),
  'v6-first-person': () => import('./manuscript-v6.json'),
  'v5-first-person': () => import('./manuscript-v5.json'),
  'first-person': () => import('./manuscript-first-person.json'),
  'third-person': () => import('./manuscript-third-person.json'),
};

export const getCachedManuscript = (pov: ManuscriptPov): ManuscriptData | undefined =>
  manuscriptCache[pov];

export const loadManuscript = async (pov: ManuscriptPov): Promise<ManuscriptData> => {
  const cached = manuscriptCache[pov];
  if (cached) {
    return cached;
  }
  const mod = await manuscriptLoaders[pov]();
  const data = mod.default as ManuscriptData;
  manuscriptCache[pov] = data;
  return data;
};
