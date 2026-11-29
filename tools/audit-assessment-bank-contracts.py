#!/usr/bin/env python3
"""Read-only contract audit for Listening, Reading, separate Part 5 and Grammar banks."""
from __future__ import annotations
import argparse
import hashlib
import json
import unicodedata
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
SOURCE_FILES = {
    "listening": "data/listening/listening-library.json",
    "reading": "data/readings/reading-library.json",
    "part5": "data/practice/part5-sentence-completion.json",
    "grammar": "data/grammar/lessons.json",
}
APPROVED_STATUSES = {"approved-for-mock", "internal-editorial-reviewed"}
RESERVE_STATUS = "reserve-pending-independent-review"


def normalize_choice(value: object) -> str:
    text = unicodedata.normalize("NFKC", str(value or "")).replace("’", "'")
    return " ".join(text.casefold().split())


def status_bucket(item: dict[str, Any]) -> str:
    status = item.get("editorialStatus")
    if status in APPROVED_STATUSES:
        return "approved"
    if status == RESERVE_STATUS or status is None or status == "":
        return "human-review"
    return "blocked"


def add_issue(errors: list[str], location: str, message: str) -> None:
    errors.append(f"{location}: {message}")


def validate_question(
    question: object, *, location: str, expected_choices: int, stem_field: str,
    global_choice_ids: dict[str, str], errors: list[str], require_choice_ids: bool = True,
    require_question_id: bool = False, question_ids: set[str] | None = None,
    require_option_explanations: bool = False,
) -> None:
    if not isinstance(question, dict):
        add_issue(errors, location, "question record must be an object")
        return
    stem = question.get(stem_field)
    if not isinstance(stem, str) or not stem.strip():
        add_issue(errors, location, f"missing or empty {stem_field}")
    choices = question.get("choices")
    if not isinstance(choices, list):
        add_issue(errors, location, "choices must be an array")
        choices = []
    if len(choices) != expected_choices:
        add_issue(errors, location, f"expected {expected_choices} choices, got {len(choices)}")
    if any(not isinstance(choice, str) or not choice.strip() for choice in choices):
        add_issue(errors, location, "every choice must be a non-empty string")
    normalized = [normalize_choice(choice) for choice in choices]
    if len(set(normalized)) != len(normalized):
        add_issue(errors, location, "choice text contains normalized duplicates")
    answer_index = question.get("answerIndex")
    if type(answer_index) is not int or not (0 <= answer_index < len(choices)):
        add_issue(errors, location, f"answerIndex must be an integer within 0..{max(0, len(choices) - 1)}")
    explanation = question.get("explanation")
    if not isinstance(explanation, str) or not explanation.strip():
        add_issue(errors, location, "missing or empty explanation")
    if require_question_id:
        question_id = question.get("id")
        if not isinstance(question_id, str) or not question_id.strip():
            add_issue(errors, location, "missing stable question id")
        elif question_ids is not None:
            if question_id in question_ids:
                add_issue(errors, location, f"duplicate stable question id {question_id!r}")
            question_ids.add(question_id)
    if require_choice_ids:
        choice_ids = question.get("choiceIds")
        if not isinstance(choice_ids, list) or len(choice_ids) != expected_choices:
            add_issue(errors, location, f"choiceIds must contain exactly {expected_choices} entries")
            choice_ids = choice_ids if isinstance(choice_ids, list) else []
        if any(not isinstance(value, str) or not value.strip() for value in choice_ids):
            add_issue(errors, location, "choiceIds must contain non-empty strings")
        valid_ids = [value for value in choice_ids if isinstance(value, str) and value.strip()]
        if len(set(valid_ids)) != len(valid_ids):
            add_issue(errors, location, "choiceIds contain duplicates within the question")
        for choice_id in valid_ids:
            previous = global_choice_ids.get(choice_id)
            if previous is not None and previous != location:
                add_issue(errors, location, f"choiceId {choice_id!r} already used by {previous}")
            else:
                global_choice_ids[choice_id] = location
    if require_option_explanations:
        option_explanations = question.get("optionExplanations")
        if not isinstance(option_explanations, list) or len(option_explanations) != len(choices):
            add_issue(errors, location, "optionExplanations must align one-to-one with choices")
        elif any(not isinstance(value, str) or not value.strip() for value in option_explanations):
            add_issue(errors, location, "option explanation must be non-empty")


def audit_data(listening_items: object, reading_items: object, part5_bank: object, grammar_lessons: object) -> dict[str, Any]:
    errors: list[str] = []
    policy_flags: list[str] = []
    global_choice_ids: dict[str, str] = {}
    banks: dict[str, dict[str, Any]] = {}

    def scan_unit_bank(name: str, items: object, *, question_field: str, stem_field: str,
                       expected_for_item, practice_only: bool = False) -> None:
        if not isinstance(items, list):
            add_issue(errors, name, "bank items must be an array")
            banks[name] = {"units": 0, "questions": 0, "approvedForMock": 0,
                           "humanReviewRequired": 0, "practiceSupport": 0, "blocked": 0,
                           "practiceOnly": practice_only}
            return
        summary = Counter()
        summary["units"] = len(items)
        seen_unit_ids: set[str] = set()
        for unit_index, item in enumerate(items, 1):
            if not isinstance(item, dict):
                add_issue(errors, f"{name}[{unit_index}]", "unit record must be an object")
                summary["blocked"] += 1
                continue
            unit_id = item.get("id")
            if not isinstance(unit_id, str) or not unit_id.strip():
                add_issue(errors, f"{name}[{unit_index}]", "missing stable unit id")
                unit_id = f"#{unit_index}"
            elif unit_id in seen_unit_ids:
                add_issue(errors, f"{name}/{unit_id}", "duplicate unit id")
            seen_unit_ids.add(unit_id)
            questions = item.get(question_field)
            if not isinstance(questions, list):
                add_issue(errors, f"{name}/{unit_id}", f"{question_field} must be an array")
                continue
            bucket = status_bucket(item)
            if bucket == "blocked" and not practice_only:
                policy_flags.append(
                    f"{name}/{unit_id}: unknown editorialStatus {item.get('editorialStatus')!r}; Mock eligibility blocked"
                )
            elif not practice_only and bucket == "human-review" and item.get("editorialStatus") in (None, ""):
                policy_flags.append(
                    f"{name}/{unit_id}: missing editorialStatus; treated as unclassified and excluded from Mock"
                )
            for question_index, question in enumerate(questions, 1):
                summary["questions"] += 1
                location = f"{name}/{unit_id}/Q{question_index}"
                validate_question(
                    question, location=location, expected_choices=expected_for_item(item),
                    stem_field=stem_field, global_choice_ids=global_choice_ids, errors=errors,
                )
                if practice_only:
                    summary["practiceSupport"] += 1
                elif bucket == "approved":
                    if isinstance(question, dict) and question.get("mockEligible") is False:
                        summary["practiceSupport"] += 1
                    else:
                        summary["approvedForMock"] += 1
                elif bucket == "human-review":
                    summary["humanReviewRequired"] += 1
                else:
                    summary["blocked"] += 1
        banks[name] = {
            "units": summary["units"], "questions": summary["questions"],
            "approvedForMock": summary["approvedForMock"],
            "humanReviewRequired": summary["humanReviewRequired"],
            "practiceSupport": summary["practiceSupport"], "blocked": summary["blocked"],
            "practiceOnly": practice_only,
        }

    scan_unit_bank(
        "listening", listening_items, question_field="questions", stem_field="question",
        expected_for_item=lambda item: 3 if item.get("part") == "Part 2" else 4,
    )
    scan_unit_bank(
        "reading", reading_items, question_field="questions", stem_field="question",
        expected_for_item=lambda _item: 4,
    )

    if not isinstance(part5_bank, dict):
        add_issue(errors, "separatePart5", "bank root must be an object")
        part5_bank = {}
    p5_questions = part5_bank.get("questions")
    if not isinstance(p5_questions, list):
        add_issue(errors, "separatePart5", "questions must be an array")
        p5_questions = []
    p5_ids: set[str] = set()
    p5_summary = Counter()
    p5_summary["units"] = 1 if part5_bank else 0
    for index, question in enumerate(p5_questions, 1):
        p5_summary["questions"] += 1
        location = f"separatePart5/{part5_bank.get('bankId', 'bank')}/Q{index}"
        validate_question(
            question, location=location, expected_choices=4, stem_field="sentence",
            global_choice_ids=global_choice_ids, errors=errors, require_choice_ids=False,
            require_question_id=True, question_ids=p5_ids, require_option_explanations=True,
        )
        p5_summary["humanReviewRequired"] += 1
    banks["separatePart5"] = {
        "units": p5_summary["units"], "questions": p5_summary["questions"],
        "approvedForMock": 0, "humanReviewRequired": p5_summary["humanReviewRequired"],
        "practiceSupport": 0, "blocked": 0, "practiceOnly": True,
        "uniqueQuestionIds": len(p5_ids),
    }

    scan_unit_bank(
        "grammar", grammar_lessons, question_field="exercises", stem_field="question",
        expected_for_item=lambda _item: 4, practice_only=True,
    )

    total = Counter()
    for summary in banks.values():
        for key in ("questions", "approvedForMock", "humanReviewRequired", "practiceSupport", "blocked"):
            total[key] += summary.get(key, 0)
    return {
        "schemaVersion": 1, "banks": banks, "totals": dict(total),
        "uniqueChoiceIds": len(global_choice_ids),
        "duplicateChoiceIdCount": sum("already used by" in error for error in errors),
        "structuralErrors": errors, "policyFlags": policy_flags,
        "practiceOnlyBanks": ["separatePart5", "grammar"],
        "guardrails": {
            "sourceDataChanged": False, "questionKeysChanged": False, "choiceIdsChanged": False,
            "reservePromoted": False, "part5AddedToMock": False, "grammarAddedToMock": False,
            "learnerStorageChanged": False, "uiChanged": False, "productionBranchChanged": False,
        },
    }


def build(root: Path = ROOT) -> dict[str, Any]:
    root = Path(root).resolve()
    before = {
        relative: hashlib.sha256((root / relative).read_bytes()).hexdigest()
        for relative in SOURCE_FILES.values()
    }
    listening = json.loads((root / SOURCE_FILES["listening"]).read_text(encoding="utf-8"))["listening"]
    reading = json.loads((root / SOURCE_FILES["reading"]).read_text(encoding="utf-8"))["readings"]
    part5 = json.loads((root / SOURCE_FILES["part5"]).read_text(encoding="utf-8"))
    grammar = json.loads((root / SOURCE_FILES["grammar"]).read_text(encoding="utf-8"))["lessons"]
    result = audit_data(listening, reading, part5, grammar)
    after = {
        relative: hashlib.sha256((root / relative).read_bytes()).hexdigest()
        for relative in SOURCE_FILES.values()
    }
    result["sourceHashes"] = before
    result["sourcesUnchanged"] = before == after
    if before != after:
        result["structuralErrors"].append("source files changed while the read-only audit was running")
    result["release"] = json.loads((root / "data/manifest.json").read_text(encoding="utf-8"))["version"]
    return result


def summarize(data: dict[str, Any]) -> dict[str, Any]:
    return {
        "schemaVersion": data["schemaVersion"], "release": data.get("release", "fixture"),
        "bankQuestions": {key: value["questions"] for key, value in data["banks"].items()},
        "totals": data["totals"], "uniqueChoiceIds": data["uniqueChoiceIds"],
        "duplicateChoiceIdCount": data["duplicateChoiceIdCount"],
        "structuralErrorCount": len(data["structuralErrors"]),
        "policyFlagCount": len(data["policyFlags"]),
        "blockingPolicyFlagCount": sum("unknown editorialStatus" in flag for flag in data["policyFlags"]),
        "sourcesUnchanged": data.get("sourcesUnchanged", True), "guardrails": data["guardrails"],
    }


def render_markdown(data: dict[str, Any]) -> str:
    lines = [
        f"# TOEIC Assessment Bank Contract Audit — v{data.get('release', 'fixture')}", "",
        "> Read-only structural contract audit. It does not prove semantic correctness or psychometric validity.", "",
        "| Bank | Units | Questions | Mock-approved | Human review | Practice support | Blocked |",
        "|---|---:|---:|---:|---:|---:|---:|",
    ]
    for name, bank in data["banks"].items():
        lines.append(
            f"| {name} | {bank['units']} | {bank['questions']} | {bank['approvedForMock']} | "
            f"{bank['humanReviewRequired']} | {bank['practiceSupport']} | {bank['blocked']} |"
        )
    total = data["totals"]
    lines += [
        "", "## Totals", "",
        f"- Questions/exercises: **{total['questions']}**",
        f"- Mock-approved: **{total['approvedForMock']}**",
        f"- Human review required: **{total['humanReviewRequired']}**",
        f"- Practice support: **{total['practiceSupport']}**",
        f"- Blocked: **{total['blocked']}**",
        f"- Unique choice IDs: **{data['uniqueChoiceIds']}**",
        f"- Duplicate choice-ID references: **{data['duplicateChoiceIdCount']}**",
        f"- Structural errors: **{len(data['structuralErrors'])}**",
        f"- Editorial policy flags: **{len(data['policyFlags'])}**",
        f"- Source SHA-256 unchanged: **{data.get('sourcesUnchanged', True)}**",
        "", "## Safety boundaries", "",
        "- Separate Part 5 and Grammar remain outside Mock selection.",
        "- Resource-level reserve status blocks Mock eligibility even when answer/evidence fields exist.",
        "- Unknown editorial statuses are blocked and never assumed approved.",
        "- The audit never rewrites question text, choices, answer keys, choice IDs, editorial status or learner data.",
        "- Human editorial review remains required for semantic answers and distractor quality.",
        "", "## Structural errors", "",
    ]
    lines.extend(f"- {error}" for error in data["structuralErrors"][:300])
    if not data["structuralErrors"]:
        lines.append("- None.")
    lines += ["", "## Policy flags", ""]
    lines.extend(f"- {flag}" for flag in data["policyFlags"][:200])
    if not data["policyFlags"]:
        lines.append("- None.")
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--json-output", type=Path)
    parser.add_argument("--summary-json", action="store_true")
    args = parser.parse_args()
    data = build()
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(render_markdown(data), encoding="utf-8")
    if args.json_output:
        args.json_output.parent.mkdir(parents=True, exist_ok=True)
        args.json_output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summarize(data), ensure_ascii=False, sort_keys=True) if args.summary_json else render_markdown(data))
    blocking_policy_flags = [flag for flag in data["policyFlags"] if "unknown editorialStatus" in flag]
    return 1 if data["structuralErrors"] or blocking_policy_flags or not data.get("sourcesUnchanged", True) else 0


if __name__ == "__main__":
    raise SystemExit(main())
