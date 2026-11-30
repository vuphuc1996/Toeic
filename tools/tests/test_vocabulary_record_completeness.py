"""Regression tests for the manifest-driven vocabulary completeness audit."""
from __future__ import annotations
import hashlib, importlib.util, json, subprocess, sys, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
SPEC=importlib.util.spec_from_file_location("vocab_completeness",ROOT/"tools/audit-vocabulary-record-completeness.py")
MODULE=importlib.util.module_from_spec(SPEC); assert SPEC and SPEC.loader; SPEC.loader.exec_module(MODULE)

def record():
    return {"id":"apply-v","word":"apply","phonetic":{"us":"/əˈplaɪ/"},
      "senses":[{"pos":"v","meaning_vi":"áp dụng","definition_en":"to use something for a purpose","cefr_level":"B1"},
                {"pos":"v","meaning_vi":"nộp đơn","definition_en":"to make a formal request","cefr_level":"B2"}],
      "examples":[{"en":"Please apply the new procedure.","vi":"Vui lòng áp dụng quy trình mới.","sense_index":0}],
      "topics":["HR"],"level_basis":"editorial-estimate",
      "verb_forms":{"v1":"apply","vs_es":"applies","v2":"applied","v3":"applied","ving":"applying"},
      "collocations":["apply for a job"]}

class VocabularyRecordCompletenessTests(unittest.TestCase):
    def test_fixture_measures_senses_links_and_optional_uk_ipa(self):
        row=record(); before=json.dumps(row,sort_keys=True)
        data=MODULE.audit_data([("A.json",{"letter":"A","words":[row]})])
        self.assertEqual(json.dumps(row,sort_keys=True),before)
        self.assertEqual(data["totals"]["words"],1); self.assertEqual(data["totals"]["senseRows"],2)
        self.assertEqual(data["ipaCoverage"]["us"]["missing"],0); self.assertEqual(data["ipaCoverage"]["uk"]["missing"],1)
        self.assertEqual(data["senseCoverage"]["example_link"]["missing"],1)
        self.assertEqual(data["senseCoverage"]["example_link"]["present"] + data["senseCoverage"]["example_link"]["missing"], data["senseCoverage"]["example_link"]["total"])
        self.assertEqual(data["structuralErrors"],[])

    def test_missing_required_sense_fields_and_verb_forms_are_p1(self):
        row=record(); row["senses"][0]["meaning_vi"]=""; row["verb_forms"]["v3"]=""
        data=MODULE.audit_data([("A.json",{"letter":"A","words":[row]})])
        self.assertEqual(data["missingByField"]["sense.meaning_vi"],1)
        self.assertEqual(data["missingByField"]["verb_forms.v3"],1)
        self.assertEqual(data["reviewQueue"][0]["priority"],"P1")

    def test_duplicate_identity_and_invalid_sense_link_are_structural(self):
        one=record(); two=record(); two["id"]="other"; two["examples"][0]["sense_index"]=99
        data=MODULE.audit_data([("A.json",{"letter":"A","words":[one,two]})])
        self.assertTrue(any("duplicate headword" in e for e in data["structuralErrors"]))
        self.assertTrue(any("invalid sense_index" in e for e in data["structuralErrors"]))

    def test_invalid_cefr_is_separate_from_missing_cefr(self):
        row=record(); row["senses"][0]["cefr_level"]="C2"
        data=MODULE.audit_data([("A.json",{"letter":"A","words":[row]})])
        self.assertEqual(data["invalidSenseCefrCount"],1)
        self.assertEqual(data["senseCoverage"]["cefr_level"]["missing"],0)
        self.assertTrue(any(i["code"]=="CEFR_INVALID" for i in data["reviewQueue"][0]["issues"]))

    def test_coverage_arithmetic_reconciles(self):
        data=MODULE.audit_data([("A.json",{"letter":"A","words":[record()]})])
        for group in (data["ipaCoverage"],data["senseCoverage"],data["exampleCoverage"],data["verbFormCoverage"]):
            for row in group.values(): self.assertEqual(row["present"]+row["missing"],row["total"])

    def test_real_manifest_reconciles_without_source_mutation(self):
        manifest=json.loads((ROOT/"data/manifest.json").read_text(encoding="utf-8"))
        paths=[ROOT/e["file"].removeprefix("./") for e in manifest["letters"]]
        before={p:hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
        data=MODULE.build(ROOT); after={p:hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
        self.assertEqual(before,after); self.assertEqual(data["totals"]["words"],manifest["totalWords"])
        self.assertEqual(data["totals"]["sourceFiles"],len(manifest["letters"]))
        self.assertEqual(data["structuralErrors"],[]); self.assertTrue(data["readOnly"])

    def test_cli_summary_is_parseable_and_matches_manifest(self):
        run=subprocess.run([sys.executable,str(ROOT/"tools/audit-vocabulary-record-completeness.py"),"--summary-json"],
          cwd=ROOT,capture_output=True,text=True,encoding="utf-8",check=True)
        summary=json.loads(run.stdout); manifest=json.loads((ROOT/"data/manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(summary["release"],manifest["version"]); self.assertEqual(summary["totals"]["words"],manifest["totalWords"])

if __name__=="__main__": unittest.main()
