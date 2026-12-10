#!/usr/bin/env python3
"""Aggregate GitHub Actions validation outcomes after all independent steps run."""
from __future__ import annotations

import json
import os
import sys
from typing import Any


def failed_step_ids(steps: Any) -> list[str]:
    if not isinstance(steps, dict):
        raise ValueError("CI_STEP_OUTCOMES must decode to a JSON object")
    failures: list[str] = []
    for step_id, result in steps.items():
        if not isinstance(result, dict):
            raise ValueError(f"step outcome for {step_id!r} must be an object")
        if result.get("outcome") == "failure" or result.get("conclusion") == "failure":
            failures.append(step_id)
    return failures


def main() -> int:
    raw = os.environ.get("CI_STEP_OUTCOMES", "")
    if not raw:
        print("ERROR: CI_STEP_OUTCOMES is missing", file=sys.stderr)
        return 2
    try:
        steps = json.loads(raw)
        failed = failed_step_ids(steps)
    except (json.JSONDecodeError, ValueError) as exc:
        print(f"ERROR: invalid CI step outcome payload: {exc}", file=sys.stderr)
        return 2
    total = len(steps)
    if failed:
        print(f"CI validation aggregate: FAIL — {len(failed)} of {total} steps failed.")
        for step_id in failed:
            print(f"FAILED STEP: {step_id}")
        return 1
    print(f"CI validation aggregate: PASS — all {total} recorded steps completed without failure.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
