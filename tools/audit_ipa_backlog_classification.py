#!/usr/bin/env python3
"""Reconcile the v2.95.97 missing-US-IPA backlog into mutually exclusive groups."""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
EXPECTED_VERSION = "2.95.97"
EXPECTED_TOTAL = 1434
EXPECTED_MISSING = 173

MULTI_POS_IDS = {
    "advocate-vn",
    "affiliate-n",
    "approximate-adjv",
    "delegate-v",
    "duplicate-adj",
}
VARIANT_IDS = {
    "asbestos-n",
    "inquiry-n",
    "retiree-n",
    "withdrawal-n",
}
POLICY_LOCKED_IDS = {
    "ventilation-n",
    "backorder-n",
    "consignor-n",
    "counteroffer-n",
    "cross-docking-n",
    "ductwork-n",
    "financing-n",
    "forklift-n",
    "franchisor-n",
    "groundskeeping-n",
    "incurrence-n",
    "invoiceable-adj",
    "noncompliant-adj",
    "notarized-adj",
    "round-trip-adj",
    "sole-source-adj",
    "underwriting-n",
    "warehouseman-n",
    "year-end-n",
}


def load_inventory(root: Path = ROOT) -> tuple[dict[str, dict[str, Any]], dict[str, Any]]:
    """Load the canonical 26-shard inventory without modifying source data."""
    manifest = json.loads((root / "data/manifest.json").read_text(encoding="utf-8"))
    letters = manifest.get("letters", [])
    if len(letters) != 26:
        raise ValueError(f"Expected 26 vocabulary shards, found {len(letters)}")
    records: dict[str, dict[str, Any]] = {}
    for entry in letters:
        shard_path = root / entry["file"].removeprefix("./")
        shard = json.loads(shard_path.read_text(encoding="utf-8"))
        if shard.get("letter") != entry["letter"]:
            raise ValueError(f"Letter mismatch in {shard_path}")
        words = shard.get("words")
        if not isinstance(words, list) or len(words) != entry.get("count"):
            raise ValueError(f"Manifest count mismatch in {shard_path}")
        for record in words:
            record_id = record.get("id")
            if not record_id or record_id in records:
                raise ValueError(f"Missing or duplicate canonical ID: {record_id!r}")
            records[record_id] = record
    if len(records) != manifest.get("totalWords"):
        raise ValueError(
            f"Manifest total mismatch: loaded {len(records)}, expected {manifest.get('totalWords')}"
        )
    return records, manifest


def classify_missing(records: dict[str, dict[str, Any]]) -> dict[str, Any]:
    """Return four mutually exclusive groups covering every blank phonetic.us record."""
    missing = {
        record_id: record
        for record_id, record in records.items()
        if not (record.get("phonetic") or {}).get("us", "").strip()
    }
    named_groups = {
        "multi_pos_divergent": MULTI_POS_IDS,
        "competing_us_variants": VARIANT_IDS,
        "policy_locked_specialized": POLICY_LOCKED_IDS,
    }
    for name, ids in named_groups.items():
        absent = ids - set(missing)
        if absent:
            raise ValueError(f"{name} IDs are no longer blank/missing: {sorted(absent)}")

    groups: dict[str, set[str]] = {
        name: set(ids) for name, ids in named_groups.items()
    }
    groups["multi_word_compounds"] = set(missing) - set().union(*groups.values())

    flattened = [record_id for ids in groups.values() for record_id in ids]
    if len(flattened) != len(set(flattened)):
        raise ValueError("Missing-IPA categories overlap.")
    if set(flattened) != set(missing):
        raise ValueError("Missing-IPA categories do not cover the canonical blank inventory.")

    expected_sizes = {
        "multi_word_compounds": 145,
        "multi_pos_divergent": 5,
        "competing_us_variants": 4,
        "policy_locked_specialized": 19,
    }
    actual_sizes = {name: len(ids) for name, ids in groups.items()}
    if actual_sizes != expected_sizes:
        raise ValueError(f"Classification count drift: {actual_sizes!r}")

    non_compounds = [
        (record_id, missing[record_id].get("word", ""))
        for record_id in groups["multi_word_compounds"]
        if len(str(missing[record_id].get("word", "")).replace("-", " ").split()) < 2
    ]
    if non_compounds:
        raise ValueError(f"Non-compound forms entered compound group: {non_compounds!r}")

    if "forklift-n" not in groups["policy_locked_specialized"]:
        raise ValueError("forklift-n must remain in the policy-locked group.")
    if "forklift-n" in groups["multi_word_compounds"]:
        raise ValueError("forklift-n must not be counted as a multi-word compound.")

    letter_counts = Counter(
        str(missing[record_id].get("word") or record_id)[0].upper()
        for record_id in missing
    )
    cefr_counts = Counter(
        str(missing[record_id].get("cefr_level") or "<missing>")
        for record_id in missing
    )
    return {
        "version": EXPECTED_VERSION,
        "canonical_total": len(records),
        "populated_us_ipa": len(records) - len(missing),
        "missing_us_ipa": len(missing),
        "coverage_percent": round((len(records) - len(missing)) / len(records) * 100, 2),
        "groups": {name: sorted(ids) for name, ids in groups.items()},
        "group_counts": actual_sizes,
        "letter_counts": dict(sorted(letter_counts.items())),
        "cefr_counts": dict(sorted(cefr_counts.items())),
    }


def main() -> int:
    records, manifest = load_inventory()
    if manifest.get("version") != EXPECTED_VERSION:
        raise SystemExit(
            f"Expected manifest {EXPECTED_VERSION}, found {manifest.get('version')!r}; update the release-keyed audit deliberately."
        )
    if manifest.get("totalWords") != EXPECTED_TOTAL:
        raise SystemExit("Unexpected canonical vocabulary total.")
    result = classify_missing(records)
    if result["missing_us_ipa"] != EXPECTED_MISSING:
        raise SystemExit("Unexpected missing-US-IPA total.")
    print("Missing US IPA classification: PASS")
    print(
        f"Canonical {result['canonical_total']} | populated {result['populated_us_ipa']} "
        f"| missing {result['missing_us_ipa']} | coverage {result['coverage_percent']:.2f}%"
    )
    for name, count in result["group_counts"].items():
        print(f"{name}: {count}")
    print("Per-letter blank counts:", json.dumps(result["letter_counts"], sort_keys=True))
    print("CEFR tags:", json.dumps(result["cefr_counts"], sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
