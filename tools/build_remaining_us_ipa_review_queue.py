#!/usr/bin/env python3
"""Build the remaining missing US IPA review queue without fabricating phonetic data."""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]


def slugify(word: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9\s-]", "", word).strip().casefold()
    return re.sub(r"[\s_]+", "-", cleaned)


def build_queue(root: Path = ROOT) -> dict[str, Any]:
    manifest = json.loads((root / "data/manifest.json").read_text(encoding="utf-8"))
    version = manifest["version"]

    patch_path = root / f"patches/v{version}/batch-001-us-ipa.json"
    if not patch_path.is_file():
        patch_path = root / "patches/v2.95.87/batch-001-us-ipa.json"
    patch = json.loads(patch_path.read_text(encoding="utf-8")) if patch_path.is_file() else {}
    excluded_pre028 = {row["id"]: row for row in patch.get("excludedPre028Candidates", [])}

    b28_path = root / "data/vocabulary/batch-028.json"
    b28_ids = {w["id"] for w in json.loads(b28_path.read_text(encoding="utf-8"))["words"]} if b28_path.is_file() else set()

    b29_path = root / "data/vocabulary/batch-029.json"
    b29_ids = {w["id"] for w in json.loads(b29_path.read_text(encoding="utf-8"))["words"]} if b29_path.is_file() else set()

    b31_path = root / "data/vocabulary/batch-031.json"
    b31_ids = {w["id"] for w in json.loads(b31_path.read_text(encoding="utf-8"))["words"]} if b31_path.is_file() else set()

    records: list[dict[str, Any]] = []
    total_canonical = 0
    populated_count = 0

    for entry in manifest["letters"]:
        letter_path = root / entry["file"].removeprefix("./")
        letter_data = json.loads(letter_path.read_text(encoding="utf-8"))
        for word_rec in letter_data.get("words", []):
            total_canonical += 1
            phonetic = word_rec.get("phonetic") or {}
            us_val = (phonetic.get("us") or "").strip()
            if us_val:
                populated_count += 1
                continue

            rid = word_rec["id"]
            word = word_rec["word"]
            senses = []
            for s in word_rec.get("senses", []):
                senses.append({
                    "pos": s.get("pos"),
                    "cefr_level": s.get("cefr_level"),
                    "meaning_vi": s.get("meaning_vi"),
                    "definition_en": s.get("definition_en"),
                })

            if rid in excluded_pre028:
                warning = excluded_pre028[rid].get("reason", "Multi-POS contrasting pronunciation or unverified pre-028 candidate")
                category = "excluded_pre028_ambiguous"
            elif rid in b28_ids:
                warning = "Batch 028 Word Family expansion headword; phonetic review pending"
                category = "batch_028_word_family"
            elif rid in b29_ids:
                warning = "Batch 029 advanced vocabulary expansion headword; phonetic review pending"
                category = "batch_029_expansion"
            elif rid in b31_ids:
                warning = "Batch 031 domain vocabulary expansion headword; phonetic review pending"
                category = "batch_031_expansion"
            else:
                warning = "General canonical vocabulary missing US IPA; phonetic review pending"
                category = "general_missing"

            slug = slugify(word)
            candidate_url = f"https://dictionary.cambridge.org/us/dictionary/english/{slug}"

            records.append({
                "id": rid,
                "word": word,
                "category": category,
                "senseCount": len(senses),
                "senses": senses,
                "candidateSourceUrl": candidate_url,
                "ambiguityWarning": warning,
                "verificationStatus": "pending_independent_phonetic_review",
                "reviewerDecision": "review_only_no_auto_apply",
                "appliedIpa": "",
            })

    records.sort(key=lambda x: (x["word"].casefold(), x["id"]))

    category_counts: dict[str, int] = {}
    for r in records:
        cat = r["category"]
        category_counts[cat] = category_counts.get(cat, 0) + 1

    return {
        "schemaVersion": 1,
        "release": version,
        "title": f"Remaining US IPA Review Queue ({len(records)} records)",
        "policy": (
            "No IPA values are fabricated, inferred from spelling, or silently chosen between "
            f"contrasting pronunciations. All {len(records)} blank records remain strictly unmutated in canonical "
            "vocabulary files pending independent authoritative verification."
        ),
        "totalCanonical": total_canonical,
        "populatedUsIpa": populated_count,
        "missingUsIpa": len(records),
        "coveragePercentage": f"{populated_count / total_canonical * 100:.2f}%",
        "categoryCounts": category_counts,
        "records": records,
    }


def render_markdown(payload: dict[str, Any]) -> str:
    lines = [
        f"# Remaining US IPA Review Queue — v{payload['release']}",
        "",
        "- **Policy:** No phonetic data is fabricated, inferred, or guessed. Entries remain blank in canonical storage pending independent human review.",
        f"- **Canonical inventory:** **{payload['totalCanonical']}** headwords",
        f"- **Current US IPA coverage:** **{payload['populatedUsIpa']} / {payload['totalCanonical']}** ({payload['coveragePercentage']})",
        f"- **Missing US IPA review queue size:** **{payload['missingUsIpa']}** records",
        f"- **Category breakdown:** " + ", ".join(f"{k}: **{v}**" for k, v in sorted(payload["categoryCounts"].items())),
        "",
        "## Review Queue Ledger",
        "",
        "| ID | Headword | Category | Warning / Context | Source Candidate | Status |",
        "|---|---|---|---|---|---|",
    ]

    for r in payload["records"]:
        rid = r["id"]
        word = r["word"]
        cat = r["category"]
        warning = r["ambiguityWarning"].replace("|", "\\|")
        url = r["candidateSourceUrl"]
        status = r["verificationStatus"]
        lines.append(f"| `{rid}` | **{word}** | `{cat}` | {warning} | [{url}]({url}) | `{status}` |")

    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json-out", type=Path)
    parser.add_argument("--md-out", type=Path)
    args = parser.parse_args()

    payload = build_queue(ROOT)
    version = payload["release"]

    json_path = args.json_out or (ROOT / f"docs/reports/MISSING_US_IPA_REVIEW_QUEUE_v{version}.json")
    md_path = args.md_out or (ROOT / f"docs/reports/MISSING_US_IPA_REVIEW_QUEUE_v{version}.md")

    json_path.parent.mkdir(parents=True, exist_ok=True)
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    md_content = render_markdown(payload)
    md_path.write_text(md_content, encoding="utf-8")

    print(f"Generated {json_path.relative_to(ROOT)} and {md_path.relative_to(ROOT)} ({payload['missingUsIpa']} records).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
