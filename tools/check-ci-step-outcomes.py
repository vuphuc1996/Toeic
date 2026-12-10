#!/usr/bin/env python3
"""Aggregate GitHub Actions validation outcomes and publish compact diagnostics."""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path
from typing import Any

REPORT_PATH = Path("ci-step-outcomes.json")
WORKFLOW_PATH = Path(".github/workflows/validate-data.yml")
MAX_LOG_TAIL_CHARS = 12000


def failed_step_ids(steps: Any) -> list[str]:
    if not isinstance(steps, dict):
        raise ValueError("CI_STEP_OUTCOMES must decode to a JSON object")
    failures: list[str] = []
    for step_id, result in steps.items():
        if not isinstance(result, dict):
            raise ValueError("step outcome for {!r} must be an object".format(step_id))
        if result.get("outcome") == "failure" or result.get("conclusion") == "failure":
            failures.append(step_id)
    return failures


def parse_workflow_step_names(workflow_text: str) -> dict[str, str]:
    names: dict[str, str] = {}
    lines = workflow_text.splitlines()
    for index, line in enumerate(lines):
        match = re.fullmatch(r"      - name:\s*(.+)", line)
        if not match or index + 1 >= len(lines):
            continue
        id_match = re.fullmatch(r"        id:\s*([A-Za-z_][A-Za-z0-9_]*)", lines[index + 1])
        if id_match:
            names[id_match.group(1)] = match.group(1).strip()
    return names


def read_step_log(step_id: str, log_dir: Path | None = None) -> str | None:
    directory = log_dir
    if directory is None:
        raw_dir = os.environ.get("RUNNER_TEMP")
        if not raw_dir:
            return None
        directory = Path(raw_dir)
    path = directory / (step_id + ".log")
    if not path.is_file():
        return None
    try:
        content = path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return None
    return content[-MAX_LOG_TAIL_CHARS:]


def build_report(
    steps: dict[str, Any],
    names: dict[str, str],
    metadata: dict[str, str],
    logs: dict[str, str | None] | None = None,
) -> dict[str, Any]:
    failed = failed_step_ids(steps)
    return {
        "schemaVersion": 1,
        "status": "FAIL" if failed else "PASS",
        "run": metadata,
        "stepCount": len(steps),
        "failedCount": len(failed),
        "failedSteps": [
            {
                "id": step_id,
                "name": names.get(step_id, step_id),
                "outcome": steps[step_id].get("outcome"),
                "conclusion": steps[step_id].get("conclusion"),
                "outputTail": (logs or {}).get(step_id),
            }
            for step_id in failed
        ],
    }


def write_report(report: dict[str, Any], path: Path | None = None) -> None:
    target = REPORT_PATH if path is None else path
    target.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        with Path(summary_path).open("a", encoding="utf-8") as stream:
            stream.write("## CI validation outcome\n\n")
            stream.write("- Status: **{}**\n".format(report["status"]))
            stream.write("- Validation steps: {}\n".format(report["stepCount"]))
            stream.write("- Failed steps: {}\n".format(report["failedCount"]))
            if report["failedSteps"]:
                stream.write("\n| Step ID | Step name | Outcome | Conclusion |\n|---|---|---|---|\n")
                for item in report["failedSteps"]:
                    stream.write("| {} | {} | {} | {} |\n".format(
                        item["id"], item["name"], item["outcome"], item["conclusion"]
                    ))
                    if item.get("outputTail"):
                        stream.write("\nFailure output: {}\n\n{}\n\n".format(
                            item["name"], item["outputTail"]
                        ))
            else:
                stream.write("\nAll recorded steps completed without failure.\n")


def main() -> int:
    raw = os.environ.get("CI_STEP_OUTCOMES", "")
    if not raw:
        print("ERROR: CI_STEP_OUTCOMES is missing", file=sys.stderr)
        return 2
    try:
        steps = json.loads(raw)
        if not isinstance(steps, dict):
            raise ValueError("CI_STEP_OUTCOMES must be a JSON object")
        failed = failed_step_ids(steps)
        workflow_text = WORKFLOW_PATH.read_text(encoding="utf-8") if WORKFLOW_PATH.is_file() else ""
        names = parse_workflow_step_names(workflow_text)
        metadata = {
            "runId": os.environ.get("GITHUB_RUN_ID", ""),
            "sha": os.environ.get("GITHUB_SHA", ""),
            "ref": os.environ.get("GITHUB_REF_NAME", ""),
        }
        logs = {step_id: read_step_log(step_id) for step_id in failed}
        report = build_report(steps, names, metadata, logs)
        write_report(report)
    except (json.JSONDecodeError, ValueError, OSError) as exc:
        print("ERROR: invalid CI step outcome payload/report: {}".format(exc), file=sys.stderr)
        return 2

    total = len(steps)
    if failed:
        print("CI validation aggregate: FAIL — {} of {} steps failed.".format(len(failed), total))
        for item in report["failedSteps"]:
            message = "{} | {} | outcome={} | conclusion={}".format(
                item["id"], item["name"], item["outcome"], item["conclusion"]
            )
            print("FAILED STEP: " + message)
            output_tail = item.get("outputTail") or "(no per-step log captured)"
            print("FAILURE OUTPUT TAIL: " + output_tail[-3500:])
            print("::error title=CI validation failure::" + message)
        return 1
    print("CI validation aggregate: PASS — all {} recorded steps completed without failure.".format(total))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
