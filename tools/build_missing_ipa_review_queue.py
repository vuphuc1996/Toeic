#!/usr/bin/env python3
"""Build a source-linked, non-mutating CMUdict IPA queue with POS/sense review rows."""
from __future__ import annotations
import argparse
import json
import sys
from collections import Counter
from importlib.metadata import PackageNotFoundError, version as package_version
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
OUT = ROOT / "docs/reports/MISSING_US_IPA_CMUdict_REVIEW_QUEUE.json"


def build_sense_review(record: dict[str, Any]) -> list[dict[str, Any]]:
    """Expose canonical senses without assigning headword IPA to any sense."""
    senses = record.get("senses")
    if not isinstance(senses, list):
        return []
    rows = []
    for index, sense in enumerate(senses):
        if not isinstance(sense, dict):
            continue
        rows.append({
            "sense_index": index,
            "pos": str(sense.get("pos") or ""),
            "cefr_level": str(sense.get("cefr_level") or ""),
            "meaning_vi": str(sense.get("meaning_vi") or ""),
            "definition_en": str(sense.get("definition_en") or ""),
            "candidate_association": "unassigned_to_sense",
            "review_required": True,
        })
    return rows


def summarize_sense_review(queue: list[dict[str, Any]]) -> dict[str, Any]:
    sense_rows = [sense for row in queue for sense in row.get("sense_review", [])]
    pos_counts = Counter(sense.get("pos") or "<missing>" for sense in sense_rows)
    cefr_counts = Counter(sense.get("cefr_level") or "<missing>" for sense in sense_rows)
    return {
        "candidate_headwords": len(queue),
        "candidate_sense_rows": len(sense_rows),
        "single_sense_headwords": sum(len(row.get("sense_review", [])) == 1 for row in queue),
        "multi_sense_headwords": sum(len(row.get("sense_review", [])) > 1 for row in queue),
        "headwords_without_sense_rows": sum(not row.get("sense_review") for row in queue),
        "unassigned_sense_rows": sum(
            sense.get("candidate_association") == "unassigned_to_sense" for sense in sense_rows
        ),
        "sense_rows_requiring_human_review": sum(bool(sense.get("review_required")) for sense in sense_rows),
        "pos_counts": dict(sorted(pos_counts.items())),
        "cefr_counts": dict(sorted(cefr_counts.items())),
    }


def collect(records: dict[str, dict[str, Any]], dictionary: dict[str, list[list[str]]]) -> list[dict[str, Any]]:
    queue = []
    for rid, record in records.items():
        phonetic = record.get("phonetic") or {}
        if (phonetic.get("us") or "").strip():
            continue
        word = (record.get("word") or "").strip()
        key = word.casefold()
        if key not in dictionary:
            status = "no_exact_dictionary_entry"
            variants = []
        else:
            unique = []
            for pronunciation in dictionary[key]:
                value = list(pronunciation)
                if value not in unique:
                    unique.append(value)
            variants = unique
            status = (
                "single_pronunciation_candidate" if len(variants) == 1
                else "multiple_pronunciations_review" if variants
                else "empty_dictionary_entry"
            )
        sense_review = build_sense_review(record)
        queue.append({
            "id": rid,
            "word": word,
            "status": status,
            "arpabet_variants": variants,
            "variant_count": len(variants),
            "sense_count": len(sense_review),
            "sense_review": sense_review,
            "pronunciation_scope": "headword_level_not_pos_or_sense_tagged",
            "source": "CMUdict (cmudict package)",
            "decision": "review_only_no_auto_apply",
        })
    queue.sort(key=lambda item: (item["word"].casefold(), item["id"]))
    return queue


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=OUT)
    args = parser.parse_args()
    try:
        import cmudict
    except ImportError:
        print("Missing optional dependency: cmudict. Install it to generate the review queue.", file=sys.stderr)
        return 2
    from tools.cmudict_ipa import load_records

    records, manifest = load_records()
    queue = collect(records, cmudict.dict())
    counts: dict[str, int] = {}
    for row in queue:
        counts[row["status"]] = counts.get(row["status"], 0) + 1
    try:
        cmudict_version = package_version("cmudict")
    except PackageNotFoundError:
        cmudict_version = "unknown"

    payload = {
        "schemaVersion": 2,
        "release": manifest["version"],
        "source": "CMU Pronouncing Dictionary via cmudict package; ARPABET retained for human review",
        "sourcePackage": "cmudict",
        "sourcePackageVersion": cmudict_version,
        "canonicalMissingUsIpaCount": len(queue),
        "statusCounts": counts,
        "senseReviewSummary": summarize_sense_review(queue),
        "triageTaxonomy": {
            "pronunciationScope": "headword-level",
            "posSenseAssignment": "not-provided-by-cmudict",
            "candidateAssociation": "unassigned_to_sense",
            "humanReviewRequired": True,
        },
        "policy": (
            "No IPA values are applied. Exact headwords only; all unique pronunciation variants are retained. "
            "CMUdict does not supply canonical POS/sense mapping; variants remain unassigned to senses. "
            "Review against an independent pronunciation source before use."
        ),
        "records": queue,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    summary = payload["senseReviewSummary"]
    print(
        f"Queue written: {args.output} ({len(queue)} missing IPA records; "
        f"{summary['candidate_sense_rows']} sense-review rows)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
