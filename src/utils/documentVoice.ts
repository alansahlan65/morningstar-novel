import v7PolishedDocumentVoice from '../data/document-voice-v7-polished.json';
import v7PolishedInlineItalics from '../data/inline-italics-v7-polished.json';
import v7DocumentVoice from '../data/document-voice-v7.json';
import v7InlineItalics from '../data/inline-italics-v7.json';
import v6DocumentVoice from '../data/document-voice-v6.json';
import v6InlineItalics from '../data/inline-italics-v6.json';
import v5DocumentVoice from '../data/document-voice-v5.json';
import v5InlineItalics from '../data/inline-italics-v5.json';
import firstPersonDocumentVoice from '../data/document-voice-first-person.json';
import type { ManuscriptPov } from '../data/manuscripts';

type DocumentVoiceEntry = true | string[];
type DocumentVoiceMap = Record<string, Record<string, DocumentVoiceEntry>>;
type InlineItalicsMap = Record<string, Record<string, Array<[number, number]>>>;

export interface DocumentVoiceSegment {
  text: string;
  isDocumentVoice: boolean;
  isItalic?: boolean;
}

const V7_POLISHED_DOCUMENT_VOICE = v7PolishedDocumentVoice as DocumentVoiceMap;
const V7_POLISHED_INLINE_ITALICS = v7PolishedInlineItalics as unknown as InlineItalicsMap;
const V7_DOCUMENT_VOICE = v7DocumentVoice as DocumentVoiceMap;
const V7_INLINE_ITALICS = v7InlineItalics as unknown as InlineItalicsMap;
const V6_DOCUMENT_VOICE = v6DocumentVoice as DocumentVoiceMap;
const V6_INLINE_ITALICS = v6InlineItalics as unknown as InlineItalicsMap;
const V5_DOCUMENT_VOICE = v5DocumentVoice as DocumentVoiceMap;
const V5_INLINE_ITALICS = v5InlineItalics as unknown as InlineItalicsMap;
const FIRST_PERSON_DOCUMENT_VOICE =
  firstPersonDocumentVoice as DocumentVoiceMap;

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
  if (pov === 'v7-first-person-polished') {
    return V7_POLISHED_DOCUMENT_VOICE[String(chapterId)]?.[String(index)];
  }

  if (pov === 'v7-first-person') {
    return V7_DOCUMENT_VOICE[String(chapterId)]?.[String(index)];
  }

  if (pov === 'v6-first-person') {
    return V6_DOCUMENT_VOICE[String(chapterId)]?.[String(index)];
  }

  if (pov === 'v5-first-person') {
    return V5_DOCUMENT_VOICE[String(chapterId)]?.[String(index)];
  }

  if (pov === 'first-person') {
    return FIRST_PERSON_DOCUMENT_VOICE[String(chapterId)]?.[String(index)];
  }

  return THIRD_PERSON_DOCUMENT_VOICE_PARAGRAPHS[chapterId]?.includes(index)
    ? true
    : undefined;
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
    if (pov === 'v7-first-person-polished') {
      const italicRanges = V7_POLISHED_INLINE_ITALICS[String(chapterId)]?.[String(index)];
      return splitInlineItalics(paragraph, italicRanges);
    }
    if (pov === 'v7-first-person') {
      const italicRanges = V7_INLINE_ITALICS[String(chapterId)]?.[String(index)];
      return splitInlineItalics(paragraph, italicRanges);
    }
    if (pov === 'v6-first-person') {
      const italicRanges = V6_INLINE_ITALICS[String(chapterId)]?.[String(index)];
      return splitInlineItalics(paragraph, italicRanges);
    }
    if (pov === 'v5-first-person') {
      const italicRanges = V5_INLINE_ITALICS[String(chapterId)]?.[String(index)];
      return splitInlineItalics(paragraph, italicRanges);
    }
    return [{ text: paragraph, isDocumentVoice: false }];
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
