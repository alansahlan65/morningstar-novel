import argparse
import bisect
import json
from collections import defaultdict
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn

from parse_docx_to_json import select_manuscript_files


ROOT = Path(__file__).resolve().parent
MANUSCRIPT_PATH = ROOT / "src/data/manuscript-v5.json"
REVIEWED_DIR = ROOT / "Rewritten Manuscript"
OUTPUT_PATH = ROOT / "src/data/document-voice-v5.json"
ITALICS_OUTPUT_PATH = ROOT / "src/data/inline-italics-v5.json"


def run_font_name(run):
    if run.font.name:
        return run.font.name
    run_properties = run._element.rPr
    if run_properties is not None and run_properties.rFonts is not None:
        return run_properties.rFonts.get(qn("w:ascii"))
    return None


def document_spans(paragraph):
    runs = [run for run in paragraph.runs if run.text]
    if not runs:
        return None

    style_key = "".join(character for character in paragraph.style.name.lower() if character.isalnum())
    if "documentfragment" in style_key or "interlude" in style_key:
        return True

    document_flags = [
        run_font_name(run) == "Garamond" and run.italic is True for run in runs
    ]
    if all(document_flags):
        return True
    if not any(document_flags):
        return None

    spans = []
    current = ""
    for run, is_document in zip(runs, document_flags):
        if is_document:
            current += run.text
        elif current:
            spans.append(current)
            current = ""
    if current:
        spans.append(current)
    return spans


def inline_italic_ranges(paragraph):
    """Return [start, end] character offsets (in stripped paragraph text) for inline italic runs."""
    runs = [run for run in paragraph.runs if run.text]
    if not runs:
        return None

    raw = "".join(run.text for run in runs)
    leading = len(raw) - len(raw.lstrip())
    stripped_len = len(raw.strip())
    if stripped_len == 0:
        return None

    ranges = []
    cursor = 0
    for run in runs:
        text = run.text
        start = cursor
        end = cursor + len(text)
        cursor = end
        if run.italic is True:
            s = max(0, start - leading)
            e = min(stripped_len, end - leading)
            if e > s:
                if ranges and ranges[-1][1] == s:
                    ranges[-1][1] = e
                else:
                    ranges.append([s, e])
    return ranges or None


def flatten_part(part):
    flattened = []
    positions = defaultdict(list)
    for chapter in part["chapters"]:
        for index, text in enumerate(chapter["paragraphs"]):
            position = len(flattened)
            flattened.append((chapter["chapter_id"], index, text))
            positions[text].append(position)
    return flattened, positions


def generate_metadata(manuscript_path, reviewed_dir, output_path, italics_output_path=None):
    manuscript = json.loads(manuscript_path.read_text(encoding="utf-8"))
    part_files = select_manuscript_files(reviewed_dir)
    metadata = defaultdict(dict)
    italics_meta = defaultdict(dict)

    for part in manuscript:
        part_id = part["part_id"]
        reviewed_path = reviewed_dir / part_files[part_id - 1]
        reviewed_document = Document(reviewed_path)
        flattened, positions = flatten_part(part)
        cursor = 0

        for paragraph in reviewed_document.paragraphs:
            text = paragraph.text.strip()
            candidate_positions = positions.get(text, [])
            candidate_index = bisect.bisect_left(candidate_positions, cursor)
            matched_position = (
                candidate_positions[candidate_index]
                if candidate_index < len(candidate_positions)
                else None
            )

            formatting = document_spans(paragraph)
            if formatting is not None and matched_position is None and cursor > 0:
                raise ValueError(
                    f"Could not map formatted paragraph in {reviewed_path.name}: {text!r}"
                )

            if matched_position is None:
                continue

            cursor = matched_position + 1
            chapter_id, paragraph_index, _ = flattened[matched_position]

            if formatting is not None:
                metadata[str(chapter_id)][str(paragraph_index)] = formatting
            elif italics_output_path is not None:
                italic_ranges = inline_italic_ranges(paragraph)
                if italic_ranges:
                    italics_meta[str(chapter_id)][str(paragraph_index)] = italic_ranges

    ordered = {
        chapter_id: {
            index: entries[index]
            for index in sorted(entries, key=lambda value: int(value))
        }
        for chapter_id, entries in sorted(
            metadata.items(), key=lambda item: int(item[0])
        )
    }

    full_count = sum(
        value is True for entries in ordered.values() for value in entries.values()
    )
    partial_count = sum(
        isinstance(value, list)
        for entries in ordered.values()
        for value in entries.values()
    )
    span_count = sum(
        len(value)
        for entries in ordered.values()
        for value in entries.values()
        if isinstance(value, list)
    )

    if full_count + partial_count == 0:
        raise ValueError(
            "No Garamond italic document voice formatting was found in the enhanced manuscript"
        )

    output_path.write_text(
        json.dumps(ordered, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    try:
        display_path = output_path.relative_to(ROOT)
    except ValueError:
        display_path = output_path
    print(
        f"Wrote {display_path}: "
        f"full={full_count}, partial={partial_count}, spans={span_count}"
    )

    if italics_output_path is not None:
        ordered_italics = {
            chapter_id: {
                index: entries[index]
                for index in sorted(entries, key=lambda value: int(value))
            }
            for chapter_id, entries in sorted(
                italics_meta.items(), key=lambda item: int(item[0])
            )
        }
        italics_output_path.write_text(
            json.dumps(ordered_italics, ensure_ascii=False, separators=(",", ":")) + "\n",
            encoding="utf-8",
        )
        italic_para_count = sum(len(entries) for entries in ordered_italics.values())
        italic_span_count = sum(
            len(ranges) for entries in ordered_italics.values() for ranges in entries.values()
        )
        try:
            display_it = italics_output_path.relative_to(ROOT)
        except ValueError:
            display_it = italics_output_path
        print(
            f"Wrote {display_it}: paragraphs={italic_para_count}, spans={italic_span_count}"
        )


def main():
    parser = argparse.ArgumentParser(description="Generate document-voice and inline italic metadata.")
    parser.add_argument(
        "--variant",
        choices=["v7-polished", "v7", "v6", "v5", "first-person"],
        default="v7-polished",
        help="Manuscript variant to generate metadata for (default: v7-polished).",
    )
    args = parser.parse_args([]) if __name__ != "__main__" else parser.parse_args()

    if args.variant == "first-person":
        generate_metadata(
            ROOT / "src/data/manuscript-first-person.json",
            ROOT / "Enhanced First Person Manuscript - Use",
            ROOT / "src/data/document-voice-first-person.json",
            italics_output_path=None,
        )
    elif args.variant == "v5":
        generate_metadata(
            MANUSCRIPT_PATH,
            REVIEWED_DIR,
            OUTPUT_PATH,
            italics_output_path=ITALICS_OUTPUT_PATH,
        )
    elif args.variant == "v6":
        generate_metadata(
            ROOT / "src/data/manuscript-v6.json",
            ROOT / "Rewritten Manuscript/V6",
            ROOT / "src/data/document-voice-v6.json",
            italics_output_path=ROOT / "src/data/inline-italics-v6.json",
        )
    elif args.variant == "v7":
        generate_metadata(
            ROOT / "src/data/manuscript-v7.json",
            ROOT / "Rewritten Manuscript/V7",
            ROOT / "src/data/document-voice-v7.json",
            italics_output_path=ROOT / "src/data/inline-italics-v7.json",
        )
    else:
        generate_metadata(
            ROOT / "src/data/manuscript-v7-polished.json",
            ROOT / "Rewritten Manuscript/V7 Polished",
            ROOT / "src/data/document-voice-v7-polished.json",
            italics_output_path=ROOT / "src/data/inline-italics-v7-polished.json",
        )


if __name__ == "__main__":
    main()
