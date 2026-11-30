#!/usr/bin/env python3
"""Generate the source-confirmed US IPA backfill report with clean POS token rendering."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]


def format_pos(pos: Any) -> str:
    """Format POS token or list without splitting individual characters.

    Handles atomic tokens ('n', 'v', 'adj', 'adv', 'n/v', 'adj/n', etc.)
    and escapes table pipes.
    """
    if isinstance(pos, str):
        return pos.strip().replace("|", "\\|")
    if isinstance(pos, (list, tuple)):
        return ", ".join(str(p).strip().replace("|", "\\|") for p in pos)
    return str(pos).strip().replace("|", "\\|")


def generate_report(batch_data: dict[str, Any], manifest_version: str) -> str:
    lines = [
        f"# Source-Confirmed US IPA Backfill — Batch {batch_data['batch']} (v{manifest_version})",
        "",
        f"- **Release:** `v{manifest_version}`",
        f"- **Patch:** `patches/v{manifest_version}/batch-001-us-ipa.json` (`baseDataVersion=2.95.86`, `targetDataVersion={manifest_version}`)",
        f"- **Applied count:** **{len(batch_data['records'])}** headwords across 16 letter files",
        "- **US IPA coverage delta:** **1,102 → 1,149 / 1,281** (**86.03% → 89.70%**); `P2` missing US IPA decreases **179 → 132**",
        "- **Untouched pools:** Batch 028 (**40** records), Batch 029 (**60** records), `ventilation-n` (**1**), and **31** excluded multi-pronunciation / unverified pre-028 candidates remain blank (`phonetic.us = \"\"`).",
        "- **Editorial status:** `Cambridge US phonetic transcription source-checked; independent phonetic review pending`",
        "",
        f"## Applied US IPA entries ({len(batch_data['records'])})",
        "",
        "| ID | Word | POS | US IPA (`cald4-us`) | Source URL |",
        "|---|---|---|---|---|",
    ]

    for row in batch_data["records"]:
        rid = row["id"]
        word = row["word"]
        pos_str = format_pos(row.get("pos", ""))
        ipa = row.get("phonetic", {}).get("us", "")
        url = row.get("sourceUrl", "")
        lines.append(f"| `{rid}` | {word} | {pos_str} | `{ipa}` | {url} |")

    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--batch", type=Path, default=ROOT / "data/vocabulary/batch-030.json")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()

    manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
    version = manifest["version"]
    out_path = args.output or (ROOT / f"docs/reports/US_IPA_BACKFILL_v{version}.md")

    batch_data = json.loads(args.batch.read_text(encoding="utf-8"))
    content = generate_report(batch_data, version)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(content, encoding="utf-8")
    print(f"Generated {out_path.relative_to(ROOT)} with {len(batch_data['records'])} entries.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
