import v6Data from './manuscript-v6.json';
import v5Data from './manuscript-v5.json';
import firstPersonData from './manuscript-first-person.json';
import thirdPersonData from './manuscript-third-person.json';

export type ManuscriptPov =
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

export const DEFAULT_MANUSCRIPT_POV: ManuscriptPov = 'v6-first-person';

export const MANUSCRIPT_OPTIONS: Array<{
  value: ManuscriptPov;
  label: string;
}> = [
  { value: 'v6-first-person', label: 'V6 First Person (Default)' },
  { value: 'v5-first-person', label: 'V5 First Person' },
  { value: 'first-person', label: 'Old First Person' },
  { value: 'third-person', label: 'Third Person' },
];

export const MANUSCRIPTS: Record<ManuscriptPov, ManuscriptData> = {
  'v6-first-person': v6Data as ManuscriptData,
  'v5-first-person': v5Data as ManuscriptData,
  'first-person': firstPersonData as ManuscriptData,
  'third-person': thirdPersonData as ManuscriptData,
};
