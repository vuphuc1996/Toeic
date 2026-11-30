#!/usr/bin/env python3
"""Read-only editorial quality audit across canonical TOEIC vocabulary records."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
VERB_POS = {"v", "verb"}
POS_TOKENS = {"n", "v", "adj", "adv", "prep", "conj", "pron", "det", "phr"}


def has_diacritic(text: str) -> bool:
    for ch in text:
        if ord(ch) > 127 and ch.isalpha():
            return True
    return False


def norm_text(value: object) -> str:
    return " ".join(unicodedata.normalize("NFKC", str(value or "")).casefold().split())


def sentence_template(sentence: str, word: str) -> str:
    """Abstract the headword token to surface boilerplate sentence templates."""
    cleaned = norm_text(sentence)
    tokens = re.findall(r"[a-z]+(?:'[a-z]+)?", cleaned)
    stem = re.escape(word.casefold())
    abstracted = re.sub(rf"\b{stem}(?:s|es|ed|d|ing|ly)?\b", "<WORD>", " ".join(tokens))
    return abstracted


def candidate_forms(record: dict[str, Any]) -> list[str]:
    forms = [str(record.get("word") or "").strip()]
    vf = record.get("verb_forms")
    if isinstance(vf, dict):
        for key in ("v1", "vs_es", "v2", "v3", "ving"):
            val = str(vf.get(key) or "").strip()
            if val:
                forms.append(val)
    out = []
    seen = set()
    for form in forms:
        low = form.casefold()
        variants = {low, low.replace("-", " "), low.replace("-", "")}
        for v in variants:
            if v and v not in seen:
                seen.add(v)
                out.append(v)
    return out


def contains_word_form(text: str, forms: list[str]) -> bool:
    low = norm_text(text)
    for form in forms:
        if " " in form:
            if re.search(rf"(?<!\w){re.escape(form)}(?!\w)", low):
                return True
        else:
            # Allow common English inflectional endings on single-word forms
            if re.search(rf"(?<!\w){re.escape(form)}(?:s|es|ed|d|ing|ly|'s)?(?!\w)", low):
                return True
    return False


def audit_data(inputs: list[tuple[str, dict[str, Any]]]) -> dict[str, Any]:
    records_by_word: dict[str, dict[str, Any]] = {}
    records: list[tuple[str, dict[str, Any]]] = []
    for filename, doc in sorted(inputs):
        for rec in doc.get("words") or []:
            if isinstance(rec, dict):
                records.append((filename, rec))
                word_key = norm_text(rec.get("word"))
                if word_key:
                    records_by_word[word_key] = rec

    template_map: dict[str, list[str]] = defaultdict(list)
    for _fn, rec in records:
        word = str(rec.get("word") or "").strip()
        rid = str(rec.get("id") or "")
        for ex in rec.get("examples") or []:
            if isinstance(ex, dict) and isinstance(ex.get("en"), str):
                tmpl = sentence_template(ex["en"], word)
                if len(tmpl.split()) >= 4:
                    template_map[tmpl].append(rid)

    flags_by_code: Counter[str] = Counter()
    queue: list[dict[str, Any]] = []

    for filename, rec in records:
        rid = str(rec.get("id") or "")
        word = str(rec.get("word") or "").strip()
        letter = str(Path(filename).stem).upper()
        forms = candidate_forms(rec)
        senses = rec.get("senses") if isinstance(rec.get("senses"), list) else []
        examples = rec.get("examples") if isinstance(rec.get("examples"), list) else []
        flags: list[dict[str, str]] = []

        def flag(severity: str, code: str, detail: str) -> None:
            flags_by_code[code] += 1
            flags.append({"severity": severity, "code": code, "detail": detail})

        # 1. Sense definition / POS alignment & Vietnamese sense distinctness
        vi_seen: set[str] = set()
        for si, sense in enumerate(senses):
            if not isinstance(sense, dict):
                continue
            pos = str(sense.get("pos") or "").strip().lower()
            defn = str(sense.get("definition_en") or "").strip()
            vi = str(sense.get("meaning_vi") or "").strip()
            vi_norm = norm_text(vi)
            if vi_norm and vi_norm in vi_seen:
                flag("medium", "VI_DUPLICATE_SENSE_MEANING", f"Sense {si} repeats meaning_vi {vi!r}")
            if vi_norm:
                vi_seen.add(vi_norm)
            if not has_diacritic(vi):
                flag("high", "VI_NO_DIACRITICS", f"Sense {si} meaning_vi lacks Vietnamese diacritics: {vi!r}")
            if defn:
                low_def = defn.casefold()
                if pos == "v" and not low_def.startswith("to "):
                    flag("medium", "DEF_POS_VERB_NO_INFINITIVE", f"Verb sense {si} definition does not start with 'to ': {defn!r}")
                if pos in {"n", "adj", "adv"} and low_def.startswith("to ") and len(low_def.split()) > 2:
                    flag("medium", "DEF_POS_NONVERB_INFINITIVE", f"Non-verb ({pos}) sense {si} definition starts with 'to ': {defn!r}")

        # 2. Example sentence lexical grounding, translation parity & boilerplate templates
        for ei, ex in enumerate(examples):
            if not isinstance(ex, dict):
                continue
            en = str(ex.get("en") or "").strip()
            vi = str(ex.get("vi") or "").strip()
            if en and not contains_word_form(en, forms):
                flag("high", "EX_HEADWORD_ABSENT", f"Example {ei} does not appear to use headword or verb forms: {en!r}")
            if en and vi and norm_text(en) == norm_text(vi):
                flag("high", "EX_EN_VI_IDENTICAL", f"Example {ei} vi duplicates en")
            elif vi and not has_diacritic(vi):
                flag("high", "EX_VI_NO_DIACRITICS", f"Example {ei} translation lacks Vietnamese diacritics: {vi!r}")
            if en:
                tmpl = sentence_template(en, word)
                owners = template_map.get(tmpl, [])
                if len(owners) >= 3:
                    flag("low", "EX_TEMPLATE_REUSE", f"Example {ei} shares abstracted template across {len(owners)} records")

        # 3. Verb forms consistency
        has_verb = any(isinstance(s, dict) and str(s.get("pos") or "").strip().lower() in VERB_POS for s in senses)
        vf = rec.get("verb_forms")
        if has_verb and isinstance(vf, dict):
            v1 = norm_text(vf.get("v1"))
            if v1 and v1 != word.casefold():
                flag("high", "VF_V1_MISMATCH", f"verb_forms.v1 {v1!r} != headword {word!r}")
            vs_es = norm_text(vf.get("vs_es"))
            if vs_es and not vs_es.endswith("s"):
                flag("high", "VF_VS_ES_FORMAT", f"verb_forms.vs_es {vs_es!r} does not end with 's'")
            ving = norm_text(vf.get("ving"))
            if ving and not ving.endswith("ing"):
                flag("high", "VF_VING_FORMAT", f"verb_forms.ving {ving!r} does not end with 'ing'")

        # 4. Collocations lexical grounding
        for ci, col in enumerate(rec.get("collocations") or []):
            if isinstance(col, str) and col.strip() and not contains_word_form(col, forms):
                flag("medium", "COLLOCATION_HEADWORD_ABSENT", f"Collocation {ci} lacks headword/forms: {col!r}")

        # 5. Word family structural/semantic sanity
        for wi, wf in enumerate(rec.get("word_family") or []):
            if not isinstance(wf, dict):
                continue
            target_word = norm_text(wf.get("word"))
            target_pos = str(wf.get("pos") or "").strip().lower()
            target_vi = norm_text(wf.get("meaning_vi"))
            if target_word == word.casefold():
                flag("high", "WF_SELF_REFERENCE", f"Word family entry {wi} points to self")
            if target_pos and target_pos not in POS_TOKENS and not all(p in POS_TOKENS for p in target_pos.split("/")):
                flag("medium", "WF_INVALID_POS", f"Word family entry {wi} has non-standard POS {target_pos!r}")
            target_rec = records_by_word.get(target_word)
            if target_rec:
                target_senses = target_rec.get("senses") or []
                pos_matches = [s for s in target_senses if target_pos in {p.strip().lower() for p in str(s.get("pos") or "").split("/")}]
                if target_pos and not pos_matches:
                    flag("medium", "WF_TARGET_POS_ABSENT", f"Word family target {target_word!r} lacks canonical POS {target_pos!r}")
                elif pos_matches and target_vi:
                    canonical_vis = {norm_text(s.get("meaning_vi")) for s in pos_matches}
                    if target_vi not in canonical_vis:
                        flag("low", "WF_MEANING_DRIFT", f"Word family meaning_vi {wf.get('meaning_vi')!r} differs from canonical {target_word!r}")

        if flags:
            sev_rank = {"high": 0, "medium": 1, "low": 2}
            top_rank = min(sev_rank[f["severity"]] for f in flags)
            priority = ("P1", "P2", "P3")[top_rank]
            queue.append({
                "id": rid,
                "word": word,
                "letter": letter,
                "priority": priority,
                "flagCount": len(flags),
                "flags": flags,
            })

    queue.sort(key=lambda r: ({"P1": 0, "P2": 1, "P3": 2}[r["priority"]], -r["flagCount"], r["word"].casefold(), r["id"]))
    return {
        "totals": {
            "words": len(records),
            "flaggedWords": len(queue),
            "totalFlags": sum(r["flagCount"] for r in queue),
            "P1": sum(1 for r in queue if r["priority"] == "P1"),
            "P2": sum(1 for r in queue if r["priority"] == "P2"),
            "P3": sum(1 for r in queue if r["priority"] == "P3"),
        },
        "flagsByCode": dict(sorted(flags_by_code.items())),
        "reviewQueue": queue,
        "readOnly": True,
        "policy": "Automated editorial diagnostics are review triage signals only; human review and approval are required before modifying any canonical record.",
    }


def build(root: Path = ROOT) -> dict[str, Any]:
    root = Path(root).resolve()
    manifest = json.loads((root / "data/manifest.json").read_text(encoding="utf-8"))
    inputs = []
    for entry in manifest.get("letters", []):
        rel = str(entry.get("file") or "").removeprefix("./")
        inputs.append((Path(rel).name, json.loads((root / rel).read_text(encoding="utf-8"))))
    report = audit_data(inputs)
    report["release"] = manifest.get("version", "unknown")
    return report


def render_markdown(data: dict[str, Any]) -> str:
    t = data["totals"]
    lines = [
        f"# Vocabulary Editorial Quality Review Queue — v{data.get('release', 'fixture')}",
        "",
        "> Read-only diagnostic queue. Automated flags triage potential definition, translation, example, or word-family issues for human review; no canonical text is ever modified without explicit approval.",
        "",
        f"- Canonical words scanned: **{t['words']}**",
        f"- Words flagged for editorial review: **{t['flaggedWords']}** (`P1={t['P1']}`, `P2={t['P2']}`, `P3={t['P3']}`)",
        f"- Total diagnostic signals: **{t['totalFlags']}**",
        "",
        "## Signal breakdown",
        "",
        "| Signal code | Count |",
        "|---|---:|",
    ]
    for code, count in data["flagsByCode"].items():
        lines.append(f"| `{code}` | {count} |")
    lines += [
        "",
        "## Prioritized review queue (first 80)",
        "",
        "| Priority | ID | Word | Flag count | Top signals |",
        "|---|---|---|---:|---|",
    ]
    for row in data["reviewQueue"][:80]:
        codes = ", ".join(sorted({f["code"] for f in row["flags"]}))
        lines.append(f"| {row['priority']} | `{row['id']}` | {row['word'].replace('|', '/')} | {row['flagCount']} | {codes} |")
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--json-output", type=Path)
    parser.add_argument("--summary-json", action="store_true")
    args = parser.parse_args()
    data = build(ROOT)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(render_markdown(data), encoding="utf-8")
    if args.json_output:
        args.json_output.parent.mkdir(parents=True, exist_ok=True)
        args.json_output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if args.summary_json:
        print(json.dumps({
            "release": data["release"],
            "totals": data["totals"],
            "flagsByCode": data["flagsByCode"],
            "readOnly": data["readOnly"],
        }, ensure_ascii=False, sort_keys=True))
    else:
        print(f"Scanned {data['totals']['words']} words | flagged={data['totals']['flaggedWords']} (P1={data['totals']['P1']}, P2={data['totals']['P2']}, P3={data['totals']['P3']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
