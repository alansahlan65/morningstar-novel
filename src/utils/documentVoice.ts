import v7PolishedDocumentVoice from '../data/document-voice-v7-polished.json';
import v7PolishedInlineItalics from '../data/inline-italics-v7-polished.json';
import type { ManuscriptPov } from '../data/manuscripts';

type DocumentVoiceEntry = true | string[];
type DocumentVoiceMap = Record<string, Record<string, DocumentVoiceEntry>>;
type InlineItalicsMap = Record<string, Record<string, Array<[number, number]>>>;

export interface DocumentVoiceSegment {
  text: string;
  isDocumentVoice: boolean;
  isItalic?: boolean;
}

const documentVoiceCache: Partial<Record<ManuscriptPov, DocumentVoiceMap>> = {
  'v7-first-person-polished': v7PolishedDocumentVoice as DocumentVoiceMap,
};

const inlineItalicsCache: Partial<Record<ManuscriptPov, InlineItalicsMap>> = {
  'v7-first-person-polished': v7PolishedInlineItalics as unknown as InlineItalicsMap,
};

export const loadDocumentVoiceData = async (pov: ManuscriptPov): Promise<void> => {
  if (pov === 'v7-first-person-polished' || pov === 'third-person') {
    return;
  }
  if (documentVoiceCache[pov]) {
    return;
  }

  if (pov === 'v7-first-person') {
    const [dv, it] = await Promise.all([
      import('../data/document-voice-v7.json'),
      import('../data/inline-italics-v7.json'),
    ]);
    documentVoiceCache[pov] = dv.default as DocumentVoiceMap;
    inlineItalicsCache[pov] = it.default as unknown as InlineItalicsMap;
    return;
  }

  if (pov === 'v6-first-person') {
    const [dv, it] = await Promise.all([
      import('../data/document-voice-v6.json'),
      import('../data/inline-italics-v6.json'),
    ]);
    documentVoiceCache[pov] = dv.default as DocumentVoiceMap;
    inlineItalicsCache[pov] = it.default as unknown as InlineItalicsMap;
    return;
  }

  if (pov === 'v5-first-person') {
    const [dv, it] = await Promise.all([
      import('../data/document-voice-v5.json'),
      import('../data/inline-italics-v5.json'),
    ]);
    documentVoiceCache[pov] = dv.default as DocumentVoiceMap;
    inlineItalicsCache[pov] = it.default as unknown as InlineItalicsMap;
    return;
  }

  if (pov === 'first-person') {
    const dv = await import('../data/document-voice-first-person.json');
    documentVoiceCache[pov] = dv.default as DocumentVoiceMap;
  }
};

const THIRD_PERSON_DOCUMENT_VOICE_PARAGRAPHS: Record<number, number[]> = {
  4: [214],
  8: [5, 7, 11, 12],
  17: [224, 225, 226, 227, 228, 229, 230, 231, 232],
  18: [0],
  19: [0],
  20: [0],
  21: [0],
  22: [0],
  23: [0],
  24: [0, 81, 82, 85, 87, 95, 96, 100, 101, 216, 229, 230],
  25: [0],
  30: [0, 84, 85, 86, 87, 88],
  32: [0, 1, 2, 162],
  33: [0],
  34: [0],
  35: [0],
  36: [0, 1],
  37: [0],
  38: [0],
  39: [0, 1, 2, 3],
  40: [0, 1, 2],
  41: [0, 199],
  42: [0, 144]
};

const getDocumentVoiceEntry = (
  pov: ManuscriptPov,
  chapterId: number,
  index: number
): DocumentVoiceEntry | undefined => {
  if (pov === 'third-person') {
    return THIRD_PERSON_DOCUMENT_VOICE_PARAGRAPHS[chapterId]?.includes(index)
      ? true
      : undefined;
  }

  return documentVoiceCache[pov]?.[String(chapterId)]?.[String(index)];
};

const splitInlineItalics = (
  paragraph: string,
  ranges: Array<[number, number]> | undefined
): DocumentVoiceSegment[] => {
  if (!ranges || ranges.length === 0) {
    return [{ text: paragraph, isDocumentVoice: false }];
  }

  const segments: DocumentVoiceSegment[] = [];
  let cursor = 0;

  for (const [start, end] of ranges) {
    if (start < cursor || end <= start || end > paragraph.length) {
      return [{ text: paragraph, isDocumentVoice: false }];
    }

    if (start > cursor) {
      segments.push({
        text: paragraph.slice(cursor, start),
        isDocumentVoice: false
      });
    }

    segments.push({
      text: paragraph.slice(start, end),
      isDocumentVoice: false,
      isItalic: true
    });
    cursor = end;
  }

  if (cursor < paragraph.length) {
    segments.push({
      text: paragraph.slice(cursor),
      isDocumentVoice: false
    });
  }

  return segments;
};

export const getDocumentVoiceSegments = (
  pov: ManuscriptPov,
  chapterId: number,
  index: number,
  paragraph: string
): DocumentVoiceSegment[] => {
  const entry = getDocumentVoiceEntry(pov, chapterId, index);

  if (entry === true) {
    return [{ text: paragraph, isDocumentVoice: true }];
  }

  if (!entry) {
    const italicRanges = inlineItalicsCache[pov]?.[String(chapterId)]?.[String(index)];
    return splitInlineItalics(paragraph, italicRanges);
  }

  const segments: DocumentVoiceSegment[] = [];
  let cursor = 0;

  for (const documentText of entry) {
    const start = paragraph.indexOf(documentText, cursor);
    if (start === -1) {
      return [{ text: paragraph, isDocumentVoice: false }];
    }

    if (start > cursor) {
      segments.push({
        text: paragraph.slice(cursor, start),
        isDocumentVoice: false
      });
    }

    segments.push({ text: documentText, isDocumentVoice: true });
    cursor = start + documentText.length;
  }

  if (cursor < paragraph.length) {
    segments.push({
      text: paragraph.slice(cursor),
      isDocumentVoice: false
    });
  }

  return segments;
};
