import v7PolishedData from './manuscript-v7-polished.json';
import v7Data from './manuscript-v7.json';
import v6Data from './manuscript-v6.json';
import v5Data from './manuscript-v5.json';
import firstPersonData from './manuscript-first-person.json';
import thirdPersonData from './manuscript-third-person.json';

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

export const MANUSCRIPTS: Record<ManuscriptPov, ManuscriptData> = {
  'v7-first-person-polished': v7PolishedData as ManuscriptData,
  'v7-first-person': v7Data as ManuscriptData,
  'v6-first-person': v6Data as ManuscriptData,
  'v5-first-person': v5Data as ManuscriptData,
  'first-person': firstPersonData as ManuscriptData,
  'third-person': thirdPersonData as ManuscriptData,
};
