import fs from "node:fs";

const css = fs.readFileSync("src/index.css", "utf8");

function auditVariant({
  name,
  manuscriptPath,
  metadataPath,
  expectedChapters,
  expectedFull,
  sampleAssertions,
  italicsPath = null,
}) {
  const manuscript = JSON.parse(fs.readFileSync(manuscriptPath, "utf8"));
  const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));

  const chapters = new Map();
  for (const part of manuscript) {
    for (const chapter of part.chapters) {
      chapters.set(chapter.chapter_id, chapter);
    }
  }

  if (manuscript.length !== 6 || chapters.size !== expectedChapters) {
    throw new Error(
      `${name}: expected 6 parts and ${expectedChapters} chapters, found ${manuscript.length} parts / ${chapters.size} chapters`
    );
  }

  let fullParagraphs = 0;
  let partialParagraphs = 0;
  let sentenceSpans = 0;

  for (const [chapterIdText, paragraphEntries] of Object.entries(metadata)) {
    const chapterId = Number(chapterIdText);
    const chapter = chapters.get(chapterId);
    if (!chapter) {
      throw new Error(`${name}: unknown chapter in document-voice metadata: ${chapterId}`);
    }

    for (const [indexText, value] of Object.entries(paragraphEntries)) {
      const index = Number(indexText);
      const paragraph = chapter.paragraphs[index];
      if (paragraph === undefined) {
        throw new Error(`${name}: missing paragraph CH ${chapterId} p${index}`);
      }

      if (value === true) {
        fullParagraphs += 1;
        continue;
      }

      if (!Array.isArray(value) || value.length === 0) {
        throw new Error(`${name}: invalid span metadata CH ${chapterId} p${index}`);
      }

      partialParagraphs += 1;
      sentenceSpans += value.length;
      for (const span of value) {
        if (!paragraph.includes(span)) {
          throw new Error(`${name}: missing span in CH ${chapterId} p${index}: ${span}`);
        }
      }
    }
  }

  if (fullParagraphs !== expectedFull) {
    throw new Error(
      `${name}: expected ${expectedFull} full document paragraphs, found ${fullParagraphs}`
    );
  }
  if (partialParagraphs !== 0) {
    throw new Error(`${name}: expected 0 mixed document paragraphs, found ${partialParagraphs}`);
  }
  if (sentenceSpans !== 0) {
    throw new Error(`${name}: expected 0 sentence spans, found ${sentenceSpans}`);
  }

  for (const [needle, label] of sampleAssertions) {
    let found = false;
    for (const chapter of chapters.values()) {
      const index = chapter.paragraphs.findIndex((paragraph) => paragraph.includes(needle));
      if (index !== -1) {
        if (metadata[chapter.chapter_id]?.[index] !== true) {
          throw new Error(`${name}: ${label} is not classified as document voice`);
        }
        found = true;
        break;
      }
    }
    if (!found) {
      throw new Error(`${name}: ${label} is missing from manuscript`);
    }
  }

  let italicSpans = 0;
  if (italicsPath) {
    const italics = JSON.parse(fs.readFileSync(italicsPath, "utf8"));
    for (const [chapterIdText, paraEntries] of Object.entries(italics)) {
      const chapter = chapters.get(Number(chapterIdText));
      if (!chapter) {
        throw new Error(`${name}: unknown chapter in inline-italics: ${chapterIdText}`);
      }
      for (const [idxText, ranges] of Object.entries(paraEntries)) {
        const paragraph = chapter.paragraphs[Number(idxText)];
        if (paragraph === undefined) {
          throw new Error(`${name}: missing paragraph in inline-italics CH ${chapterIdText} p${idxText}`);
        }
        let cursor = 0;
        for (const [start, end] of ranges) {
          if (start < cursor || end <= start || end > paragraph.length) {
            throw new Error(
              `${name}: invalid italic range [${start},${end}] in CH ${chapterIdText} p${idxText}`
            );
          }
          cursor = end;
          italicSpans += 1;
        }
      }
    }
    if (italicSpans === 0) {
      throw new Error(`${name}: expected inline italic spans, found 0`);
    }
  }

  return { fullParagraphs, partialParagraphs, sentenceSpans, italicSpans };
}

const v7PolishedResult = auditVariant({
  name: "v7-first-person-polished",
  manuscriptPath: "src/data/manuscript-v7-polished.json",
  metadataPath: "src/data/document-voice-v7-polished.json",
  italicsPath: "src/data/inline-italics-v7-polished.json",
  expectedChapters: 42,
  expectedFull: 92,
  sampleAssertions: [
    ["Notice of Bounty: Forty silver crowns upon proof of slaughter", "Part I bounty notice"],
    ["THE LIVING CHAMBER.", "Part V LIVING CHAMBER extract"],
  ],
});

const v7Result = auditVariant({
  name: "v7-first-person",
  manuscriptPath: "src/data/manuscript-v7.json",
  metadataPath: "src/data/document-voice-v7.json",
  italicsPath: "src/data/inline-italics-v7.json",
  expectedChapters: 42,
  expectedFull: 93,
  sampleAssertions: [
    ["Notice of Bounty: Forty silver crowns upon proof of slaughter", "Part I bounty notice"],
    ["THE LIVING CHAMBER.", "Part V LIVING CHAMBER extract"],
  ],
});

const v6Result = auditVariant({
  name: "v6-first-person",
  manuscriptPath: "src/data/manuscript-v6.json",
  metadataPath: "src/data/document-voice-v6.json",
  italicsPath: "src/data/inline-italics-v6.json",
  expectedChapters: 42,
  expectedFull: 223,
  sampleAssertions: [
    ["Preliminary Field Return, Office of the Senior Examiner", "Part I field report"],
    ["LIVING CHAMBER: REJECTED.", "Part V LIVING CHAMBER report"],
  ],
});

const v5Result = auditVariant({
  name: "v5-first-person",
  manuscriptPath: "src/data/manuscript-v5.json",
  metadataPath: "src/data/document-voice-v5.json",
  italicsPath: "src/data/inline-italics-v5.json",
  expectedChapters: 42,
  expectedFull: 223,
  sampleAssertions: [
    ["Preliminary Field Return, Office of the Senior Examiner", "Part I field report"],
    ["LIVING CHAMBER: REJECTED.", "Part V LIVING CHAMBER report"],
  ],
});

const oldFpResult = auditVariant({
  name: "first-person",
  manuscriptPath: "src/data/manuscript-first-person.json",
  metadataPath: "src/data/document-voice-first-person.json",
  expectedChapters: 43,
  expectedFull: 156,
  sampleAssertions: [
    ["Subject displays unusual field effect", "Part I field report"],
    ["LIVING CHAMBER POSSIBILITY", "Part V LIVING CHAMBER report"],
  ],
});

if (!/--font-prose:\s*'EB Garamond'/.test(css)) {
  throw new Error("Default manuscript prose font is not EB Garamond");
}
if (!/--font-document:\s*Garamond,/.test(css)) {
  throw new Error("Document voice font does not prefer Garamond");
}
const cssRules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
const hasItalicRule = (selector) =>
  cssRules.some(([, selectors, declarations]) =>
    selectors.split(",").some((candidate) => candidate.trim() === selector) &&
    /font-family:\s*var\(--font-document\)/.test(declarations) &&
    /font-style:\s*italic/.test(declarations)
  );

if (!hasItalicRule(".prose-column p.document-voice")) {
  throw new Error("Full document paragraphs do not enforce Garamond italic styling");
}
if (!hasItalicRule(".prose-column .document-voice-span")) {
  throw new Error("Document spans do not enforce Garamond italic styling");
}
if (!/\.prose-column p\s*\{[^}]*white-space:\s*pre-line/s.test(css)) {
  throw new Error("Manuscript paragraphs do not preserve source line breaks");
}

console.log(
  `document_voice_app_audit=pass v7p_full=${v7PolishedResult.fullParagraphs} v7p_italics=${v7PolishedResult.italicSpans} v7_full=${v7Result.fullParagraphs} v7_italics=${v7Result.italicSpans} v6_full=${v6Result.fullParagraphs} v6_italics=${v6Result.italicSpans} v5_full=${v5Result.fullParagraphs} v5_italics=${v5Result.italicSpans} old_fp_full=${oldFpResult.fullParagraphs}`
);
