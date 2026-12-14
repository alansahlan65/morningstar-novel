import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from docx import Document

import generate_document_voice_metadata
from generate_document_voice_metadata import document_spans
from parse_docx_to_json import build_manuscript, parse_docx, select_manuscript_files


ROOT = Path(__file__).resolve().parent
REWRITTEN_DIR = ROOT / "Rewritten Manuscript"


class RewrittenManuscriptImportTests(unittest.TestCase):
    def test_build_manuscript_imports_all_rewritten_parts(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            output_path = Path(temporary_directory) / "manuscript.json"
            build_manuscript(REWRITTEN_DIR, output_path)
            manuscript = json.loads(output_path.read_text(encoding="utf-8"))

        self.assertEqual(6, len(manuscript))
        self.assertEqual(42, sum(len(part["chapters"]) for part in manuscript))
        for part in manuscript:
            self.assertTrue(part["part_title"])
            self.assertTrue(part["part_name"])
            self.assertTrue(part["part_subtitle"])

    def test_build_manuscript_selects_morningstar_part_vi(self):
        selected_files = select_manuscript_files(REWRITTEN_DIR)
        self.assertEqual("Morningstar Part VI.docx", selected_files[5])

        fixed_parts = parse_docx(REWRITTEN_DIR / "Morningstar Part VI.docx")
        fixed_paragraph_count = sum(
            len(chapter["paragraphs"])
            for part in fixed_parts
            for chapter in part["chapters"]
        )

        with tempfile.TemporaryDirectory() as temporary_directory:
            output_path = Path(temporary_directory) / "manuscript.json"
            build_manuscript(REWRITTEN_DIR, output_path)
            manuscript = json.loads(output_path.read_text(encoding="utf-8"))

        part_vi = manuscript[5]
        imported_paragraph_count = sum(
            len(chapter["paragraphs"]) for chapter in part_vi["chapters"]
        )

        self.assertEqual("PART VI", part_vi["part_title"])
        self.assertEqual(fixed_paragraph_count, imported_paragraph_count)

    def test_part_iv_chapters_parse_cleanly(self):
        parts = parse_docx(REWRITTEN_DIR / "Morningstar Part IV.docx")

        self.assertEqual(1, len(parts))
        self.assertEqual(7, len(parts[0]["chapters"]))
        self.assertEqual("CIRI", parts[0]["chapters"][0]["chapter_title"])

    def test_document_fragment_paragraph_style_is_document_voice(self):
        document = Document(REWRITTEN_DIR / "Morningstar Part IV.docx")
        fragment = next(
            paragraph
            for paragraph in document.paragraphs
            if paragraph.style.name == "Morningstar Document Fragment" and paragraph.text.strip()
        )

        self.assertIs(True, document_spans(fragment))

    def test_document_voice_metadata_builds_from_rewritten_sources(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            output_path = Path(temporary_directory) / "document-voice.json"
            italics_path = Path(temporary_directory) / "inline-italics.json"
            with patch.object(generate_document_voice_metadata, "OUTPUT_PATH", output_path), \
                 patch.object(generate_document_voice_metadata, "ITALICS_OUTPUT_PATH", italics_path):
                generate_document_voice_metadata.main()
            metadata = json.loads(output_path.read_text(encoding="utf-8"))
            italics = json.loads(italics_path.read_text(encoding="utf-8"))

        self.assertGreater(sum(len(entries) for entries in metadata.values()), 0)
        self.assertGreater(sum(len(entries) for entries in italics.values()), 0)


if __name__ == "__main__":
    unittest.main()
