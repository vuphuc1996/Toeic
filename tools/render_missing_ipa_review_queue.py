#!/usr/bin/env python3
"""Render the CMUdict missing-US-IPA review queue as a Markdown report."""
from __future__ import annotations
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INPUT = ROOT / "docs/reports/MISSING_US_IPA_CMUdict_REVIEW_QUEUE.json"


def safe(value: object) -> str:
    return str(value or "").replace("|", r"\|").replace("\n", " ").replace("\r", " ")


def render(payload: dict) -> str:
    records = payload.get("records", [])
    counts = payload.get("statusCounts", {})
    sense_summary = payload.get("senseReviewSummary", {})
    lines = [
        "# Missing US IPA — CMUdict Review Queue", "",
        f"- Release snapshot: **v{payload.get('release', 'unversioned')}**",
        f"- Missing US IPA records: **{payload.get('canonicalMissingUsIpaCount', len(records))}**",
        f"- Source: **{payload.get('source', 'unspecified')}**",
        f"- Source package version: **{payload.get('sourcePackage', 'unknown')} {payload.get('sourcePackageVersion', 'unknown')}**",
        "- Policy: **review only; no IPA values are applied automatically**.",
        "- Matching policy: exact normalized headword only; no fuzzy, substring, inflection or word-family fallback.",
        "", "## Status summary", "", "| Status | Records |", "|---|---:|",
    ]
    for key in (
        "single_pronunciation_candidate", "multiple_pronunciations_review",
        "no_exact_dictionary_entry", "empty_dictionary_entry",
    ):
        if key in counts:
            lines.append(f"| {key} | {counts[key]} |")
    if sense_summary:
        lines += [
            "", "## POS and sense review summary", "",
            "| Metric | Count |", "|---|---:|",
        ]
        labels = (
            ("candidate_headwords", "Candidate headwords"),
            ("candidate_sense_rows", "Canonical sense rows exposed for review"),
            ("single_sense_headwords", "Single-sense headwords"),
            ("multi_sense_headwords", "Multi-sense headwords"),
            ("headwords_without_sense_rows", "Headwords without valid sense rows"),
            ("unassigned_sense_rows", "Sense rows with no IPA assignment"),
            ("sense_rows_requiring_human_review", "Sense rows requiring human review"),
        )
        for key, label in labels:
            if key in sense_summary:
                lines.append(f"| {label} | {sense_summary[key]} |")
        for key, label in (("pos_counts", "POS distribution"), ("cefr_counts", "CEFR distribution")):
            if key in sense_summary:
                distribution = ", ".join(f"{name}: {count}" for name, count in sense_summary[key].items()) or "—"
                lines.append(f"| {label} | {safe(distribution)} |")

    lines += [
        "", "## Candidate and review records", "",
        "| Word | Canonical ID | Status | ARPABET variants | Decision |",
        "|---|---|---|---|---|",
    ]
    for row in records:
        variants = "<br>".join(" ".join(v) for v in row.get("arpabet_variants", [])) or "—"
        lines.append(
            f"| {safe(row.get('word'))} | {safe(row.get('id'))} | {safe(row.get('status'))} | "
            f"{safe(variants)} | {safe(row.get('decision'))} |"
        )

    lines += [
        "", "## POS / sense-level editorial queue", "",
        "> The source pronunciation dictionary is headword-level. The ARPABET variants are deliberately not assigned to any POS or sense.",
        "",
        "| Word | Canonical ID | Sense | POS | CEFR | Vietnamese meaning | English definition | IPA association |",
        "|---|---|---:|---|---|---|---|---|",
    ]
    for row in records:
        senses = row.get("sense_review", [])
        if not senses:
            lines.append(
                f"| {safe(row.get('word'))} | {safe(row.get('id'))} | — | — | — | No valid canonical sense row | — | Unassigned |"
            )
            continue
        for sense in senses:
            lines.append(
                f"| {safe(row.get('word'))} | {safe(row.get('id'))} | {int(sense.get('sense_index', 0)) + 1} | "
                f"{safe(sense.get('pos'))} | {safe(sense.get('cefr_level'))} | {safe(sense.get('meaning_vi'))} | "
                f"{safe(sense.get('definition_en'))} | {safe(sense.get('candidate_association', 'unassigned_to_sense'))} |"
            )

    lines += [
        "", "## Interpretation boundary",
        "- A single CMUdict match is a candidate for editorial review, not an approved IPA transcription.",
        "- CMUdict does not provide this project's canonical POS/sense mapping. Even a single pronunciation candidate remains unassigned until an independent source confirms the intended word class and sense.",
        "- Multiple variants remain unresolved; stress and variant differences must be checked against the intended part of speech and sense.",
        "- No exact match is not evidence that a word has no pronunciation; it means this dictionary source did not provide an exact key.",
        "- Canonical vocabulary files are not changed by this report.", "",
    ]
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    parser.add_argument("--output", type=Path, default=ROOT / "docs/reports/MISSING_IPA_REVIEW_QUEUE.md")
    args = parser.parse_args()
    payload = json.loads(args.input.read_text(encoding="utf-8"))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(render(payload), encoding="utf-8")
    print(f"Rendered {len(payload.get('records', []))} IPA review records to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
