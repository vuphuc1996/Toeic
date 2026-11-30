#!/usr/bin/env python3
"""Module alias with valid python identifier for report-us-ipa-backfill."""
import sys
from pathlib import Path

# Re-export format_pos and generate_report from tools/report-us-ipa-backfill.py
ROOT = Path(__file__).resolve().parents[1]
spec_path = ROOT / "tools/report-us-ipa-backfill.py"

import importlib.util

spec = importlib.util.spec_from_file_location("report_us_ipa_backfill_impl", spec_path)
if spec and spec.loader:
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    format_pos = mod.format_pos
    generate_report = mod.generate_report
    main = mod.main

if __name__ == "__main__":
    raise SystemExit(main())
