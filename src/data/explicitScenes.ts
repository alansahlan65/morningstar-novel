import type { ManuscriptPov } from './manuscripts';

export interface ExplicitScene {
  id: string;
  partner: string;
  title: string;
  partLabel: string;
  chapterId: number;
  chapterTitle: string;
  paragraphIndex: number;
  summary: string;
}

export const EXPLICIT_SCENES_BY_POV: Record<ManuscriptPov, ExplicitScene[]> = {
  'v7-first-person-polished': [
    {
      id: 'v7p-mara',
      partner: 'Mara Veyr',
      title: 'Infirmary Night',
      partLabel: 'PART I',
      chapterId: 4,
      chapterTitle: 'What the Road Becomes',
      paragraphIndex: 98,
      summary: "Above the cooper's stave-yard after the ambush",
    },
    {
      id: 'v7p-yennefer',
      partner: 'Yennefer of Vengerberg',
      title: 'Storm at The Chameleon',
      partLabel: 'PART III',
      chapterId: 15,
      chapterTitle: 'The Teeth of the Chain',
      paragraphIndex: 115,
      summary: "Upstairs in the storm-lashed Novigrad loft after St. Luthar's Square",
    },
    {
      id: 'v7p-ciri-first',
      partner: 'Ciri',
      title: 'First Night',
      partLabel: 'PART IV',
      chapterId: 23,
      chapterTitle: 'The Paper Invitation',
      paragraphIndex: 65,
      summary: "By the hearth at The Velvet Hart after sabotaging Sorel's calling bead",
    },
    {
      id: 'v7p-ciri-finale',
      partner: 'Ciri',
      title: 'Reunion Finale',
      partLabel: 'PART VI',
      chapterId: 42,
      chapterTitle: 'The Road, Still There',
      paragraphIndex: 118,
      summary: 'Three months into recovery behind a closed sandstone door',
    },
  ],
  'first-person': [
    {
      id: 'fp-mara',
      partner: 'Mara Veyr',
      title: 'Infirmary Night',
      partLabel: 'PART I',
      chapterId: 4,
      chapterTitle: 'What the Road Becomes',
      paragraphIndex: 151,
      summary: 'At the moved infirmary after Jack returns wounded',
    },
    {
      id: 'fp-ciri',
      partner: 'Ciri',
      title: 'After the Test',
      partLabel: 'PART IV',
      chapterId: 20,
      chapterTitle: 'The Test of Scent',
      paragraphIndex: 293,
      summary: "In the quiet room after the night's test",
    },
    {
      id: 'fp-yennefer',
      partner: 'Yennefer of Vengerberg',
      title: 'Lilac & Rain',
      partLabel: 'PART IV',
      chapterId: 23,
      chapterTitle: 'The Paper Invitation',
      paragraphIndex: 212,
      summary: 'By the fire while rain beats the curtains',
    },
    {
      id: 'fp-tala',
      partner: 'Tala',
      title: 'Elskerdeg Pass',
      partLabel: 'PART VI',
      chapterId: 34,
      chapterTitle: 'Elskerdeg Pass',
      paragraphIndex: 192,
      summary: 'Beside the water court in the low red light',
    },
  ],
  'third-person': [
    {
      id: 'tp-mara',
      partner: 'Mara Veyr',
      title: 'Infirmary Night',
      partLabel: 'PART I',
      chapterId: 4,
      chapterTitle: 'What the Road Becomes',
      paragraphIndex: 119,
      summary: 'In the repair room beneath the rain',
    },
    {
      id: 'tp-ciri',
      partner: 'Ciri',
      title: 'After the Test',
      partLabel: 'PART IV',
      chapterId: 20,
      chapterTitle: 'The Test of Scent',
      paragraphIndex: 135,
      summary: "After bandaging Jack's burned hand",
    },
    {
      id: 'tp-yennefer',
      partner: 'Yennefer of Vengerberg',
      title: 'The Paper Invitation',
      partLabel: 'PART IV',
      chapterId: 23,
      chapterTitle: 'The Paper Invitation',
      paragraphIndex: 163,
      summary: 'By the hearth as rain returns at the window',
    },
    {
      id: 'tp-tala',
      partner: 'Tala',
      title: 'Elskerdeg Pass',
      partLabel: 'PART VI',
      chapterId: 33,
      chapterTitle: 'Elskerdeg Pass',
      paragraphIndex: 128,
      summary: 'In the quiet stone room on the pass',
    },
  ],
};
