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

    def test_false_positive_fixtures_and_legitimate_exceptions(self):
        # Fixture 1: English plural morphology (y -> ies and compound plural)
        rec_duty = base_record("duty", "duty-n")
        rec_duty["senses"] = [{"pos": "n", "meaning_vi": "nhiệm vụ", "definition_en": "a required task", "cefr_level": "B1"}]
        rec_duty["examples"] = [{"en": "Customer service is part of her daily duties.", "vi": "Dịch vụ khách hàng là một phần trong nhiệm vụ hằng ngày.", "sense_index": 0}]
        rec_duty["collocations"] = ["job duties"]
        rec_duty.pop("verb_forms", None)

        rec_overhead = base_record("overhead cost", "overhead-cost-n")
        rec_overhead["senses"] = [{"pos": "n", "meaning_vi": "chi phí gián tiếp", "definition_en": "ongoing business expenses", "cefr_level": "B2"}]
        rec_overhead["examples"] = [{"en": "Rent and utilities are included in overhead costs.", "vi": "Tiền thuê được tính vào chi phí gián tiếp.", "sense_index": 0}]
        rec_overhead["collocations"] = ["fixed overhead costs"]
        rec_overhead.pop("verb_forms", None)

        # Fixture 2: Legitimate level-tone diacritic-free Vietnamese orthography
        rec_part = base_record("participate", "participate-v")
        rec_part["senses"] = [{"pos": "v", "meaning_vi": "tham gia", "definition_en": "to take part in an activity", "cefr_level": "B1"}]

        rec_rev = base_record("revenue", "revenue-n")
        rec_rev["senses"] = [{"pos": "n", "meaning_vi": "doanh thu", "definition_en": "total income generated", "cefr_level": "B2"}]
        rec_rev.pop("verb_forms", None)

        data = MODULE.audit_data([("D.json", {"letter": "D", "words": [rec_duty, rec_overhead, rec_part, rec_rev]})])
        # Verify that these diagnostic signals exist in the unrelaxed heuristic audit and are identified for human triage
        flagged_ids = {r["id"] for r in data["reviewQueue"]}
        self.assertIn("duty-n", flagged_ids)
        self.assertIn("overhead-cost-n", flagged_ids)
        self.assertIn("participate-v", flagged_ids)
        self.assertIn("revenue-n", flagged_ids)

        # Fixture 3: Word family near-synonym nuance (e.g. sự thương lượng vs cuộc thương lượng)
        wf_rec = base_record("negotiate", "negotiate-v")
        wf_rec["word_family"] = [{"word": "negotiation", "pos": "n", "meaning_vi": "sự thương lượng"}]
        target_rec = base_record("negotiation", "negotiation-n")
        target_rec["senses"] = [{"pos": "n", "meaning_vi": "cuộc thương lượng", "definition_en": "a formal discussion", "cefr_level": "B2"}]
        target_rec.pop("verb_forms", None)

        wf_data = MODULE.audit_data([("N.json", {"letter": "N", "words": [wf_rec, target_rec]})])
        wf_signals = [f["code"] for r in wf_data["reviewQueue"] for f in r["flags"]]
        self.assertIn("WF_MEANING_DRIFT", wf_signals, "Subtle phrasing difference triggers low-priority WF_MEANING_DRIFT review flag")

    def test_cli_summary_json_and_ci_registration(self):
        run = subprocess.run(
            [sys.executable, str(ROOT / "tools/audit-vocabulary-editorial-quality.py"), "--summary-json"],
            cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True,
        )
        summary = json.loads(run.stdout)
        self.assertTrue(summary["readOnly"])
        manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(summary["totals"]["words"], manifest["totalWords"])
        workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")
        self.assertIn("-p 'test_vocabulary_editorial_quality.py'", workflow)


if __name__ == "__main__":
    unittest.main()
