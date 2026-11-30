"""Regression tests for the read-only vocabulary editorial quality audit."""
from __future__ import annotations

import hashlib
import importlib.util
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("vocab_editorial", ROOT / "tools/audit-vocabulary-editorial-quality.py")
assert SPEC and SPEC.loader
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


def base_record(word="approve", rid="approve-v"):
    return {
        "id": rid,
        "word": word,
        "phonetic": {"us": "/əˈpruːv/"},
        "senses": [{"pos": "v", "meaning_vi": "phê duyệt", "definition_en": "to officially agree to a plan", "cefr_level": "B1"}],
        "examples": [{"en": "The director approved the budget yesterday.", "vi": "Giám đốc đã phê duyệt ngân sách hôm qua.", "sense_index": 0}],
        "verb_forms": {"v1": "approve", "vs_es": "approves", "v2": "approved", "v3": "approved", "ving": "approving"},
        "collocations": ["approve a request"],
        "word_family": [],
    }


class VocabularyEditorialQualityTests(unittest.TestCase):
    def test_clean_record_has_no_editorial_flags(self):
        data = MODULE.audit_data([("A.json", {"letter": "A", "words": [base_record()]})])
        self.assertEqual(data["totals"]["flaggedWords"], 0)
        self.assertEqual(data["reviewQueue"], [])
        self.assertTrue(data["readOnly"])

    def test_detects_missing_headword_in_example_and_def_pos_mismatch(self):
        rec = base_record()
        rec["senses"][0]["definition_en"] = "an official approval decision"
        rec["examples"][0]["en"] = "The director signed the budget yesterday."
        data = MODULE.audit_data([("A.json", {"letter": "A", "words": [rec]})])
        codes = {f["code"] for f in data["reviewQueue"][0]["flags"]}
        self.assertIn("DEF_POS_VERB_NO_INFINITIVE", codes)
        self.assertIn("EX_HEADWORD_ABSENT", codes)
        self.assertEqual(data["reviewQueue"][0]["priority"], "P1")

    def test_detects_non_vietnamese_parity_and_boilerplate_templates(self):
        words = []
        for idx, w in enumerate(("alpha", "bravo", "charlie")):
            r = base_record(w, f"{w}-n")
            r["senses"] = [{"pos": "n", "meaning_vi": "danh từ thử nghiệm", "definition_en": "a test noun", "cefr_level": "A2"}]
            r.pop("verb_forms")
            r["examples"] = [{"en": f"Please review the {w} report tomorrow.", "vi": "Please review the report.", "sense_index": 0}]
            if idx == 0:
                r["examples"][0]["vi"] = r["examples"][0]["en"]
            words.append(r)
        data = MODULE.audit_data([("A.json", {"letter": "A", "words": words})])
        self.assertGreaterEqual(data["flagsByCode"].get("EX_TEMPLATE_REUSE", 0), 3)
        self.assertGreaterEqual(data["flagsByCode"].get("EX_EN_VI_IDENTICAL", 0), 1)

    def test_audit_is_read_only_on_real_manifest(self):
        manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
        paths = [ROOT / e["file"].removeprefix("./") for e in manifest["letters"]]
        before = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
        report = MODULE.build(ROOT)
        after = {p: hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
        self.assertEqual(before, after)
        self.assertEqual(report["totals"]["words"], manifest["totalWords"])
        self.assertTrue(report["readOnly"])

    def test_cli_summary_json_and_ci_registration(self):
        run = subprocess.run(
            [sys.executable, str(ROOT / "tools/audit-vocabulary-editorial-quality.py"), "--summary-json"],
            cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
        )
        summary = json.loads(run.stdout)
        self.assertTrue(summary["readOnly"])
        self.assertEqual(summary["totals"]["words"], 1281)
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_vocabulary_editorial_quality.py'", workflow)


if __name__ == "__main__":
    unittest.main()
