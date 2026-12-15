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
  'v5-first-person': [
    {
      id: 'v5-mara',
      partner: 'Mara Veyr',
      title: 'Infirmary Night',
      partLabel: 'PART I',
      chapterId: 4,
      chapterTitle: 'What the Road Becomes',
      paragraphIndex: 127,
      summary: "Above the cooper's stave-yard after the ambush",
    },
    {
      id: 'v5-yennefer',
      partner: 'Yennefer of Vengerberg',
      title: 'Storm at the Velvet Hart',
      partLabel: 'PART IV',
      chapterId: 21,
      chapterTitle: 'Lilac and Storm',
      paragraphIndex: 94,
      summary: 'Upstairs in the rain-lashed suite after breaking the ward',
    },
    {
      id: 'v5-ciri-first',
      partner: 'Ciri',
      title: 'First Night',
      partLabel: 'PART IV',
      chapterId: 23,
      chapterTitle: 'The Paper Invitation',
      paragraphIndex: 92,
      summary: "By the hearth after sabotaging Sorel's calling bead",
    },
    {
      id: 'v5-tala',
      partner: 'Tala',
      title: 'Behind the Copper Screen',
      partLabel: 'PART VI',
      chapterId: 33,
      chapterTitle: 'Elskerdeg Pass',
      paragraphIndex: 129,
      summary: 'In the warm sandstone alcove on the third tier',
    },
    {
      id: 'v5-ciri-finale',
      partner: 'Ciri',
      title: 'Reunion Finale',
      partLabel: 'PART VI',
      chapterId: 42,
      chapterTitle: 'The Road, Still There',
      paragraphIndex: 124,
      summary: 'Three months into recovery behind a closed oak door',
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
