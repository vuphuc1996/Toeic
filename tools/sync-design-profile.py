#!/usr/bin/env python3
"""Synchronize the canonical design profile tokens into assets/css/tokens.css.

Usage:
  python tools/sync-design-profile.py --check
  python tools/sync-design-profile.py --apply

design/design-profile.json owns design tokens. The rebuilt CSS architecture
uses semantic tokens directly across tokens/layout/components/modules/app CSS
with zero !important rules and zero legacy font-floor overrides.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROFILE = ROOT / "design" / "design-profile.json"
CSS = ROOT / "assets" / "css" / "tokens.css"
START = "/* DESIGN_PROFILE_TOKENS:BEGIN */"
END = "/* DESIGN_PROFILE_TOKENS:END */"


def expected_block(profile: dict) -> str:
    variables = profile.get("cssVariables")
    if not isinstance(variables, dict) or not variables:
        raise ValueError("cssVariables must be a non-empty object")
    lines = [START, ":root {"]
    for name, value in variables.items():
        if not re.fullmatch(r"--ds-[a-z0-9-]+", name):
            raise ValueError(f"invalid design token name: {name}")
        if not isinstance(value, str) or any(char in value for char in "{};") or "\n" in value:
            raise ValueError(f"invalid CSS token value for {name}")
        lines.append(f"  {name}: {value};")
    lines.extend(["}", END])
    return "\n".join(lines)


def caption_floor_px(caption: str) -> float:
    fixed = re.fullmatch(r"\s*([0-9.]+)px\s*", caption)
    scaled = re.fullmatch(
        r"\s*calc\(\s*([0-9.]+)px\s*\*\s*var\(\s*--ds-scale(?:\s*,\s*1)?\s*\)\s*\)\s*",
        caption,
    )
    match = fixed or scaled
    if not match:
        raise ValueError("--ds-font-caption must be fixed px or a --ds-scale calc() token")
    return float(match.group(1))


def split_selector_list(selector_list: str) -> list[str]:
    parts: list[str] = []
    current: list[str] = []
    paren_depth = 0
    bracket_depth = 0
    quote: str | None = None
    escaped = False
    for ch in selector_list:
        if escaped:
            current.append(ch)
            escaped = False
            continue
        if ch == "\\":
            current.append(ch)
            escaped = True
            continue
        if quote:
            current.append(ch)
            if ch == quote:
                quote = None
            continue
        if ch in ("'", '"'):
            quote = ch
            current.append(ch)
            continue
        if ch == "(":
            paren_depth += 1
        elif ch == ")":
            paren_depth = max(0, paren_depth - 1)
        elif ch == "[":
            bracket_depth += 1
        elif ch == "]":
            bracket_depth = max(0, bracket_depth - 1)
        elif ch == "," and paren_depth == 0 and bracket_depth == 0:
            item = "".join(current).strip()
            if item:
                parts.append(item)
            current = []
            continue
        current.append(ch)
    tail = "".join(current).strip()
    if tail:
        parts.append(tail)
    return parts


def replace_region(css: str, start: str, end: str, expected: str) -> str:
    if css.count(start) != 1 or css.count(end) != 1:
        raise SystemExit(f"ERROR: {start}/{end} markers must each appear exactly once")
    pattern = re.compile(re.escape(start) + r"[\s\S]*?" + re.escape(end))
    current = pattern.search(css)
    if not current:
        raise SystemExit(f"ERROR: generated block was not found: {start}")
    return css[:current.start()] + expected + css[current.end():]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--apply", action="store_true")
    args = parser.parse_args()

    profile = json.loads(PROFILE.read_text(encoding="utf-8"))
    caption_floor_px(profile.get("cssVariables", {}).get("--ds-font-caption", "13px"))
    expected_tokens = expected_block(profile)
    css = CSS.read_text(encoding="utf-8")

    token_pattern = re.compile(re.escape(START) + r"[\s\S]*?" + re.escape(END))
    token_match = token_pattern.search(css)
    if not token_match:
        raise SystemExit("ERROR: generated design profile token region is missing in assets/css/tokens.css")

    if args.check:
        if token_match.group(0) != expected_tokens:
            print("DESIGN PROFILE OUT OF SYNC (design tokens): run python tools/sync-design-profile.py --apply")
            return 1
        print(f"DESIGN PROFILE PASS — {len(profile['cssVariables'])} tokens synchronized in assets/css/tokens.css")
        return 0

    updated = replace_region(css, START, END, expected_tokens)
    CSS.write_text(updated, encoding="utf-8")
    print(f"Updated {CSS.relative_to(ROOT)}: {len(profile['cssVariables'])} tokens")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

