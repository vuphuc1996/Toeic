"""Current-release IPA queue must cover every canonical blank without mutation."""
from __future__ import annotations
import hashlib
import json
import re
import unittest
from pathlib import Path
try:
    import cmudict
except ModuleNotFoundError:  # Local sandbox without pip; CI installs cmudict==1.1.3
    cmudict = None
from tools.build_missing_ipa_review_queue import collect, summarize_sense_review
from tools.cmudict_ipa import load_records

ROOT = Path(__file__).resolve().parents[2]
TOKEN = re.compile(r"^[A-Z]+[012]?$")


IPA011_EXPECTED = {
    "direct-deposit-n": ("direct deposit", "n", "B2", "/ˌdɪ.rekt dɪˈpɑː.zɪt/", "https://dictionary.cambridge.org/us/pronunciation/english/direct-deposit"),
    "exit-interview-n": ("exit interview", "n", "B2", "/ˈeɡ.zɪt ˌɪn.t̬ɚ.vjuː/", "https://dictionary.cambridge.org/pronunciation/english/exit-interview"),
    "expense-account-n": ("expense account", "n", "B1", "/ɪkˈspens əˌkaʊnt/", "https://dictionary.cambridge.org/pronunciation/english/expense-account"),
    "fire-drill-n": ("fire drill", "n", "B1", "/ˈfaɪr ˌdrɪl/", "https://dictionary.cambridge.org/us/pronunciation/english/fire-drill"),
    "focus-group-n": ("focus group", "n", "B2", "/ˈfoʊ.kəs ˌɡruːp/", "https://dictionary.cambridge.org/pronunciation/english/focus-group"),
    "market-share-n": ("market share", "n", "B2", "/ˈmɑːr.kɪt ˌʃer/", "https://dictionary.cambridge.org/pronunciation/english/market-share"),
    "maternity-leave-n": ("maternity leave", "n", "B1", "/məˈtɝː.nə.t̬i ˌliːv/", "https://dictionary.cambridge.org/us/pronunciation/english/maternity-leave"),
    "pay-raise-n": ("pay raise", "n", "B1", "/ˈpeɪ ˌreɪz/", "https://dictionary.cambridge.org/us/pronunciation/english/pay-raise"),
    "petty-cash-n": ("petty cash", "n", "B2", "/ˌpet̬.i ˈkæʃ/", "https://dictionary.cambridge.org/pronunciation/english/petty-cash"),
    "power-outage-n": ("power outage", "n", "B2", "/ˈpaʊ.ɚ ˌaʊ.t̬ɪdʒ/", "https://dictionary.cambridge.org/us/pronunciation/english/power-outage"),
    "sick-leave-n": ("sick leave", "n", "B1", "/ˈsɪk ˌliːv/", "https://dictionary.cambridge.org/pronunciation/english/sick-leave"),
    "smoke-detector-n": ("smoke detector", "n", "B1", "/ˈsmoʊk dɪˌtek.tɚ/", "https://dictionary.cambridge.org/pronunciation/english/smoke-detector"),
    "time-zone-n": ("time zone", "n", "A2", "/ˈtaɪm ˌzoʊn/", "https://dictionary.cambridge.org/pronunciation/english/time-zone"),
    "work-permit-n": ("work permit", "n", "B1", "/ˈwɝːk pɚˌmɪt/", "https://dictionary.cambridge.org/pronunciation/english/work-permit"),
}

class MissingIpaCurrentInventoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.records, cls.manifest = load_records()
        cmudict_entries = cmudict.dict() if cmudict is not None else {}
        cls.queue = collect(cls.records, cmudict_entries)

    def test_queue_covers_exactly_every_canonical_blank_us_ipa_id(self):
        expected = {rid for rid, row in self.records.items()
                    if not (row.get("phonetic") or {}).get("us", "").strip()}
        actual = [row["id"] for row in self.queue]
        self.assertEqual(len(actual), len(set(actual)))
        self.assertEqual(set(actual), expected)
        self.assertEqual(len(actual), len(expected))

    def test_current_release_ipa_balance_reconciles_to_manifest(self):
        from helpers import read_all_js
        package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
        app_source = read_all_js(ROOT)
        html_source = (ROOT / "index.html").read_text(encoding="utf-8")
        worker_source = (ROOT / "sw.js").read_text(encoding="utf-8")
        app_version = re.search(r"(?:export\s+)?const APP_RELEASE_VERSION = ['\"]([^'\"]+)['\"]", app_source)
        html_version = re.search(r"<meta name=\"app-release\" content=\"([^\"]+)\"", html_source)
        worker_version = re.search(r"const VERSION = ['\"]([^'\"]+)['\"]", worker_source)
        self.assertIsNotNone(app_version, "APP_RELEASE_VERSION marker must exist")
        self.assertIsNotNone(html_version, "HTML app-release marker must exist")
        self.assertIsNotNone(worker_version, "Service Worker VERSION marker must exist")
        self.assertEqual(self.manifest["version"], package["version"])
        self.assertEqual(self.manifest["version"], app_version.group(1))
        self.assertEqual(self.manifest["version"], html_version.group(1))
        self.assertEqual(self.manifest["version"], worker_version.group(1))
        self.assertEqual(self.manifest["totalWords"], 1573)
        populated = sum(
            bool((row.get("phonetic") or {}).get("us", "").strip())
            for row in self.records.values()
        )
        self.assertEqual(populated, 1443)
        self.assertEqual(len(self.queue), 130)
        self.assertEqual(populated + len(self.queue), self.manifest["totalWords"])

    def test_batch_032_remains_in_missing_queue_and_batch_033_is_not_missing(self):
        batch032 = json.loads((ROOT / "data/vocabulary/batch-032.json").read_text(encoding="utf-8"))
        batch033 = json.loads((ROOT / "data/vocabulary/batch-033.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        batch032_ids = {row["id"] for row in batch032["words"]}
        batch033_ids = {row["id"] for row in batch033["words"]}
        self.assertEqual(len(batch032_ids), 40)
        self.assertEqual(len(batch033_ids), 40)
        self.assertEqual(batch032["ipaSummary"]["leftBlank"], 40)  # historical intake snapshot
        batch032_ids_populated_by_ipa010_ipa014 = {
            "administrative-leave-n", "annual-leave-n", "air-freight-n",
            "career-break-n", "code-of-conduct-n",
            "expense-account-n", "fulfillment-center-n",
            "key-performance-indicator-n", "maternity-leave-n",
            "parental-leave-n", "pay-raise-n",
            "power-outage-n", "sick-leave-n", "work-permit-n",
            "employment-agency-n", "job-description-n", "loading-bay-n",
        }
        self.assertTrue(batch032_ids_populated_by_ipa010_ipa014.issubset(batch032_ids))
        self.assertEqual(
            batch032_ids & queue_ids,
            batch032_ids - batch032_ids_populated_by_ipa010_ipa014,
        )
        self.assertEqual(
            {rid for rid in batch032_ids if (self.records[rid].get("phonetic") or {}).get("us", "").strip()},
            batch032_ids_populated_by_ipa010_ipa014,
        )
        self.assertTrue(batch033_ids.isdisjoint(queue_ids))
        self.assertTrue(all(
            (self.records[rid].get("phonetic") or {}).get("us", "").strip()
            for rid in batch033_ids
        ))
        batch036 = json.loads((ROOT / "data/vocabulary/batch-036.json").read_text(encoding="utf-8"))
        batch036_ids = {row["id"] for row in batch036["words"]}
        self.assertEqual(len(batch036_ids), 50)
        self.assertTrue(batch036_ids.isdisjoint(queue_ids))
        self.assertTrue(all(
            (self.records[rid].get("phonetic") or {}).get("us", "").strip()
            for rid in batch036_ids
        ))

    def test_batch_031_guarded_ipa_application_is_populated_and_excluded_from_queue(self):
        patch = json.loads((ROOT / "patches/v2.95.95/batch-001-us-ipa-application.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        self.assertEqual(patch["count"], 14)
        for operation in patch["operations"]:
            rid = operation["id"]
            self.assertNotIn(rid, queue_ids)
            self.assertEqual(
                (self.records[rid].get("phonetic") or {}).get("us", ""),
                operation["new"],
                rid,
            )

    def test_ipa004_source_verified_application_is_populated_and_removed_from_queue(self):
        patch = json.loads((ROOT / "patches/v2.95.96/batch-001-us-ipa-application.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        self.assertEqual(patch["baseDataVersion"], "2.95.95")
        self.assertEqual(patch["targetDataVersion"], "2.95.96")
        self.assertEqual(patch["count"], 9)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        for operation in patch["operations"]:
            rid = operation["id"]
            self.assertNotIn(rid, queue_ids)
            self.assertEqual(operation["expect"], {"old": ""})
            self.assertEqual((self.records[rid].get("phonetic") or {}).get("us", ""), operation["new"], rid)

    def test_ipa005_and_batch_034_are_populated_and_removed_from_queue(self):
        patch = json.loads((ROOT / "patches/v2.95.97/batch-001-us-ipa-application.json").read_text(encoding="utf-8"))
        batch034 = json.loads((ROOT / "data/vocabulary/batch-034.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        self.assertEqual(patch["baseDataVersion"], "2.95.96")
        self.assertEqual(patch["targetDataVersion"], "2.95.97")
        self.assertEqual(patch["count"], 9)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        for operation in patch["operations"]:
            rid = operation["id"]
            self.assertNotIn(rid, queue_ids)
            self.assertEqual(operation["expect"], {"old": ""})
            self.assertEqual((self.records[rid].get("phonetic") or {}).get("us", ""), operation["new"], rid)
        self.assertEqual(len(batch034["words"]), 40)
        batch034_ids = {row["id"] for row in batch034["words"]}
        self.assertTrue(batch034_ids.isdisjoint(queue_ids))
        self.assertTrue(all(
            (self.records[rid].get("phonetic") or {}).get("us", "").strip()
            for rid in batch034_ids
        ))

    def test_ipa006_warehouseman_application_is_populated_and_removed_from_queue(self):
        patch = json.loads((ROOT / "patches/v2.95.97/batch-003-us-ipa-application.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        self.assertEqual(patch["baseDataVersion"], "2.95.97")
        self.assertEqual(patch["targetDataVersion"], "2.95.97")
        self.assertEqual(patch["batch"], "IPA-006")
        self.assertEqual(patch["count"], 1)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        operation = patch["operations"][0]
        self.assertEqual(operation["id"], "warehouseman-n")
        self.assertEqual(operation["expect"], {"old": ""})
        self.assertEqual(operation["new"], "/ˈwer.haʊs.mən/")
        self.assertNotIn("warehouseman-n", queue_ids)
        self.assertEqual(
            (self.records["warehouseman-n"].get("phonetic") or {}).get("us"),
            "/ˈwer.haʊs.mən/",
        )

    def test_ipa007_noncompliant_application_is_source_guarded_and_removed_from_queue(self):
        patch = json.loads((ROOT / "patches/v2.95.97/batch-004-us-ipa-application.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        self.assertEqual(patch["batch"], "IPA-007")
        self.assertEqual(patch["count"], 1)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        operation = patch["operations"][0]
        self.assertEqual(operation["id"], "noncompliant-adj")
        self.assertEqual(operation["expect"], {"old": ""})
        self.assertEqual(operation["new"], "/ˌnɑːn.kəmˈplaɪ.ənt/")
        self.assertNotIn("noncompliant-adj", queue_ids)
        self.assertEqual(
            (self.records["noncompliant-adj"].get("phonetic") or {}).get("us"),
            "/ˌnɑːn.kəmˈplaɪ.ənt/",
        )

    def test_ipa008_source_guarded_applications_are_populated_and_removed_from_queue(self):
        patch = json.loads((ROOT / "patches/v2.95.97/batch-005-us-ipa-application.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        self.assertEqual(patch["batch"], "IPA-008")
        self.assertEqual(patch["count"], 2)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        expected = {
            "backorder-n": "/ˈbæk ˌɔːr.dɚ/",
            "franchisor-n": "/ˈfræn.tʃaɪ.zɚ/",
        }
        operations = {row["id"]: row for row in patch["operations"]}
        for record_id, ipa in expected.items():
            self.assertIn(record_id, operations)
            self.assertEqual(operations[record_id]["path"], "/phonetic/us")
            self.assertEqual(operations[record_id]["expect"], {"old": ""})
            self.assertEqual(operations[record_id]["new"], ipa)
            self.assertNotIn(record_id, queue_ids)
            self.assertEqual((self.records[record_id].get("phonetic") or {}).get("us"), ipa)
        evidence = {row["id"]: row for row in patch["sourceEvidence"]}
        self.assertIn("US also backorder", evidence["backorder-n"]["source"])
        self.assertIn("also franchisor", evidence["franchisor-n"]["source"])

    def test_ipa009_year_end_source_guarded_application_is_removed_from_queue(self):
        patch = json.loads((ROOT / "patches/v2.95.97/batch-006-us-ipa-application.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        self.assertEqual(patch["batch"], "IPA-009")
        self.assertEqual(patch["count"], 1)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        operation = patch["operations"][0]
        self.assertEqual(operation["id"], "year-end-n")
        self.assertEqual(operation["path"], "/phonetic/us")
        self.assertEqual(operation["expect"], {"old": ""})
        self.assertEqual(operation["new"], "/ˌjɪr ˈend/")
        self.assertNotIn("year-end-n", queue_ids)
        self.assertEqual(self.records["year-end-n"]["phonetic"]["us"], "/ˌjɪr ˈend/")
        source = patch["sourceEvidence"][0]
        self.assertEqual(source["sourceUrl"], "https://dictionary.cambridge.org/us/pronunciation/english/year-end")
        self.assertEqual(source["appliedIpa"], "/ˌjɪr ˈend/")

    def test_ipa011_source_guarded_applications_are_populated_and_removed_from_queue(self):
        patch = json.loads((ROOT / "patches/v2.95.98/batch-002-us-ipa-application.json").read_text(encoding="utf-8"))
        queue_ids = {row["id"] for row in self.queue}
        self.assertEqual(patch["batch"], "IPA-011")
        self.assertEqual(patch["baseDataVersion"], "2.95.98")
        self.assertEqual(patch["targetDataVersion"], "2.95.98")
        self.assertEqual(patch["applicationStatus"], "applied_guarded")
        self.assertEqual(patch["count"], 14)
        self.assertEqual(patch["allowedPaths"], ["/phonetic/us"])
        self.assertEqual(patch["precondition"], {"path": "/phonetic/us", "oldValue": ""})
        self.assertEqual(set(patch["changedShardFiles"]), {
            "data/vocabulary/D.json", "data/vocabulary/E.json", "data/vocabulary/F.json",
            "data/vocabulary/M.json", "data/vocabulary/P.json", "data/vocabulary/S.json",
            "data/vocabulary/T.json", "data/vocabulary/W.json",
        })
        operations = {row["id"]: row for row in patch["operations"]}
        sources = {row["id"]: row for row in patch["sourceEvidence"]}
        guards = {row["id"]: row for row in patch["identityGuard"]}
        self.assertEqual(set(operations), set(IPA011_EXPECTED))
        self.assertEqual(set(sources), set(IPA011_EXPECTED))
        self.assertEqual(set(guards), set(IPA011_EXPECTED))
        for record_id, (word, pos, cefr, ipa, url) in IPA011_EXPECTED.items():
            with self.subTest(record=record_id):
                row = self.records[record_id]
                self.assertEqual(row["word"], word)
                self.assertEqual(len(row["senses"]), 1)
                self.assertEqual(row["senses"][0]["pos"], pos)
                self.assertEqual(row["cefr_level"], cefr)
                self.assertEqual(row["senses"][0]["cefr_level"], cefr)
                self.assertEqual((row.get("phonetic") or {}).get("us"), ipa)
                self.assertNotIn(record_id, queue_ids)
                self.assertEqual(operations[record_id], {
                    "id": record_id, "path": "/phonetic/us",
                    "expect": {"old": ""}, "new": ipa,
                })
                self.assertEqual(guards[record_id], {
                    "id": record_id, "word": word, "pos": pos, "cefr": cefr,
                })
                source = sources[record_id]
                self.assertEqual(source["sourceUrl"], url)
                self.assertEqual(source["sourceIpaRaw"], ipa)
                self.assertEqual(source["appliedIpa"], ipa)
                self.assertEqual(source["verificationStatus"], "source_verified_us_ipa_v2.95.98_exact_compound_headword")
        checks = patch["invariantChecks"]
        self.assertEqual(checks["canonicalHeadwordCount"], 1441)
        self.assertEqual(checks["phoneticUsValuesChanged"], 14)
        for field in (
            "canonicalIdsChanged", "headwordsChanged", "sensesChanged",
            "definitionsChanged", "meaningsViChanged", "examplesChanged",
            "collocationsChanged", "topicsChanged", "relationshipsChanged",
            "assessmentIdsChanged", "answerKeysChanged", "scoringChanged",
            "mockEligibilityChanged",
        ):
            self.assertEqual(checks[field], 0, field)
        self.assertFalse(checks["indexedDbSchemaChanged"])
        self.assertFalse(checks["learnerDataChanged"])
        report = (ROOT / "docs/reports/US_IPA_REVIEW_BATCH_011_v2.95.98.md").read_text(encoding="utf-8")
        for record_id, (word, _pos, _cefr, ipa, url) in IPA011_EXPECTED.items():
            self.assertIn(record_id, report)
            self.assertIn(ipa, report)
            self.assertIn(url, report)

    def test_new_vocabulary_batch_029_tracks_current_canonical_ipa_state(self):
        batch = json.loads((ROOT / "data/vocabulary/batch-029.json").read_text(encoding="utf-8"))
        batch_ids = {row["id"] for row in batch["words"]}
        actual = {row["id"] for row in self.queue}
        expected_missing = {
            rid for rid in batch_ids
            if not (self.records[rid].get("phonetic") or {}).get("us", "").strip()
        }
        already_populated = batch_ids - expected_missing
        self.assertEqual(len(batch_ids), 60)
        self.assertTrue(expected_missing.issubset(actual))
        self.assertTrue(already_populated.isdisjoint(actual))
        self.assertEqual(len(expected_missing) + len(already_populated), 60)

    def test_each_candidate_retains_exact_headword_and_explicit_review_only_policy(self):
        for row in self.queue:
            self.assertEqual(row["word"], self.records[row["id"]]["word"])
            self.assertEqual(row["decision"], "review_only_no_auto_apply")
            self.assertEqual(row["pronunciation_scope"], "headword_level_not_pos_or_sense_tagged")
            self.assertIn(row["status"], {
                "single_pronunciation_candidate", "multiple_pronunciations_review",
                "no_exact_dictionary_entry", "empty_dictionary_entry",
            })
            for variant in row["arpabet_variants"]:
                self.assertTrue(variant)
                self.assertTrue(all(TOKEN.fullmatch(token) for token in variant))

    def test_each_pos_sense_row_matches_canonical_and_keeps_ipa_unassigned(self):
        for row in self.queue:
            canonical = self.records[row["id"]]
            senses = canonical.get("senses", [])
            self.assertEqual(row["sense_count"], len(senses))
            self.assertEqual(len(row["sense_review"]), len(senses))
            for index, sense_row in enumerate(row["sense_review"]):
                source = senses[index]
                self.assertEqual(sense_row["sense_index"], index)
                self.assertEqual(sense_row["pos"], source.get("pos", ""))
                self.assertEqual(sense_row["cefr_level"], source.get("cefr_level", ""))
                self.assertEqual(sense_row["meaning_vi"], source.get("meaning_vi", ""))
                self.assertEqual(sense_row["candidate_association"], "unassigned_to_sense")
                self.assertTrue(sense_row["review_required"])

    def test_sense_review_summary_reconciles(self):
        summary = summarize_sense_review(self.queue)
        self.assertEqual(summary["candidate_headwords"], len(self.queue))
        self.assertEqual(summary["candidate_sense_rows"], sum(len(row["sense_review"]) for row in self.queue))
        self.assertEqual(summary["unassigned_sense_rows"], summary["candidate_sense_rows"])
        self.assertEqual(summary["sense_rows_requiring_human_review"], summary["candidate_sense_rows"])
        self.assertLessEqual(summary["multi_sense_headwords"], summary["candidate_headwords"])
        self.assertEqual(sum(summary["pos_counts"].values()), summary["candidate_sense_rows"])
        self.assertEqual(sum(summary["cefr_counts"].values()), summary["candidate_sense_rows"])

    def test_queue_is_deterministically_sorted_and_counts_reconcile(self):
        keys = [(row["word"].casefold(), row["id"]) for row in self.queue]
        self.assertEqual(keys, sorted(keys))
        counts = {}
        for row in self.queue:
            counts[row["status"]] = counts.get(row["status"], 0) + 1
        self.assertEqual(sum(counts.values()), len(self.queue))

    def test_audit_does_not_modify_canonical_vocabulary(self):
        paths = [ROOT / item["file"].removeprefix("./") for item in self.manifest["letters"]]
        before = {path: hashlib.sha256(path.read_bytes()).hexdigest() for path in paths}
        cmudict_entries = cmudict.dict() if cmudict is not None else {}
        collect(self.records, cmudict_entries)
        after = {path: hashlib.sha256(path.read_bytes()).hexdigest() for path in paths}
        self.assertEqual(before, after)


if __name__ == "__main__":
    unittest.main()
