#!/usr/bin/env python3
"""Floor checks for design-profile JSON. Usage: python tools/check_design_profile.py design/design-profile.json"""
import json
import re
import sys
from pathlib import Path

FLOORS = {
    "--ds-font-body": 16,
    "--ds-font-support": 14,
    "--ds-font-caption": 13,
    "--ds-font-label": 13,
    "--ds-font-control": 16,
    "--ds-font-button": 15,
    "--ds-font-passage": 16,
    "--ds-touch-target": 48,
    "--ds-option-min": 52,
}


def smallest_px(value: str) -> float:
    match = re.search(r"clamp\(\s*([\d.]+)px", value)
    if match:
        return float(match.group(1))
    match = re.search(r"([\d.]+)px", value)
    return float(match.group(1)) if match else float("nan")


def main(path: str) -> int:
    try:
        data = json.loads(Path(path).read_text(encoding="utf-8"))
        css = data["cssVariables"]
    except (OSError, json.JSONDecodeError, KeyError, TypeError) as error:
        print(f"FAIL cannot read design profile: {error}")
        return 2
    errors = []
    for token, floor in FLOORS.items():
        if token not in css:
            errors.append(f"missing {token}")
            continue
        px = smallest_px(str(css[token]))
        if not px >= floor:
            errors.append(f"{token} = {css[token]} (minimum {floor}px; parsed {px}px)")
    if "--ds-scale" not in css:
        errors.append("missing --ds-scale")
    for error in errors:
        print("FAIL", error)
    print("OK" if not errors else f"{len(errors)} problem(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "design/design-profile.json"))
