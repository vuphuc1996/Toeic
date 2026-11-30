import importlib.util
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("objective_criterion_audit", ROOT / "tools/audit-objective-criterion-map.py")
AUDIT = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(AUDIT)

class ObjectiveCriterionMapTests(unittest.TestCase):
    def test_canonical_question_mapping_audit(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "tools/audit-objective-criterion-map.py")],
            cwd=ROOT, capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("1163 question-to-criterion links", result.stdout)
        self.assertIn("651 unique stable question IDs", result.stdout)
        self.assertIn("26/27 TOEIC criteria mapped", result.stdout)
        self.assertIn("0 Listening reserve items mapped", result.stdout)

    def test_subminimum_criteria_are_not_misreported_as_mastered(self):
        mapping = json.loads((ROOT / "data/learning-path/objective-criterion-map.json").read_text(encoding="utf-8"))
        counts = mapping["mappingCountsByCriterion"]
        self.assertEqual(counts["grammar-core-form-recognition"], 10)
        self.assertEqual(counts["listening-part-3-speaker-linking"], 10)
        self.assertEqual(counts["listening-part-3-conversation-purpose"], 11)
        self.assertEqual(counts["listening-part-4-talk-purpose"], 10)
        self.assertEqual(counts["reading-part-7-paraphrase-inference"], 12)
        self.assertEqual(counts["reading-part-7-cross-document-link"], 2)
        self.assertEqual(counts["listening-part-1-visual-audio-match"], 8)
        self.assertEqual(counts["listening-part-1-detail-retention"], 8)
        self.assertEqual(counts["listening-part-4-inference-action"], 10)
        self.assertEqual(counts["reading-part-6-discourse-purpose"], 10)
        self.assertEqual(mapping["uniqueQuestionCount"], 651)

    def test_part7_cross_document_evidence_requires_reviewed_two_source_quotes(self):
        resource = {"editorialStatus": "internal-editorial-reviewed", "documents": [
            {"label": "CUSTOMER EMAIL", "content": "The order is needed on October 20."},
            {"label": "SUPPLIER REPLY", "content": "We can deliver the order on October 20."},
        ]}
        question = {"evidence": {"sourceLabels": ["CUSTOMER EMAIL", "SUPPLIER REPLY"],
                                "quotes": ["needed on October 20", "deliver the order on October 20"]}}
        self.assertEqual(AUDIT.validate_cross_document_evidence(resource, question), [])
        one_source = {"evidence": {"sourceLabels": ["CUSTOMER EMAIL"], "quotes": ["needed on October 20"]}}
        self.assertTrue(any("at least two distinct sourceLabels" in error for error in AUDIT.validate_cross_document_evidence(resource, one_source)))
        wrong_quote = {"evidence": {"sourceLabels": ["CUSTOMER EMAIL", "SUPPLIER REPLY"], "quotes": ["needed next year", "deliver the order on October 20"]}}
        self.assertTrue(any("does not match" in error for error in AUDIT.validate_cross_document_evidence(resource, wrong_quote)))
        unreviewed = dict(resource, editorialStatus="default")
        self.assertTrue(any("internal-editorial-reviewed" in error for error in AUDIT.validate_cross_document_evidence(unreviewed, question)))

    def test_registry_and_mapping_counts_are_reconciled(self):
        import json
        mapping = json.loads((ROOT / "data/learning-path/objective-criterion-map.json").read_text(encoding="utf-8"))
        registry = json.loads((ROOT / "data/learning-path/objective-outcomes.json").read_text(encoding="utf-8"))
        outcomes = {outcome["id"]: (group["objectiveId"], outcome) for group in registry["objectives"] for outcome in group["outcomes"]}
        counts = {}
        for row in mapping["mappings"]:
            counts[row["criterionId"]] = counts.get(row["criterionId"], 0) + 1
            self.assertIn(row["criterionId"], outcomes)
            self.assertEqual(outcomes[row["criterionId"]][0], row["objectiveId"])
        self.assertEqual(counts, mapping["mappingCountsByCriterion"])
        self.assertEqual(len({row["questionKey"] for row in mapping["mappings"]}), mapping["uniqueQuestionCount"])
        self.assertEqual(len(counts), 26)
        toeic = [outcome for group in registry["objectives"] if not group["objectiveId"].startswith("foundation-") for outcome in group["outcomes"]]
        self.assertEqual(sum(outcome["status"].startswith("instrumented_") for outcome in toeic), 26)
        self.assertEqual(sum(outcome["status"] == "criteria_defined_not_yet_instrumented" for outcome in toeic), 1)


    def test_part7_evidence_rejects_ambiguous_duplicate_document_and_source_labels(self):
        resource = {"editorialStatus": "internal-editorial-reviewed", "documents": [
            {"label": "CUSTOMER EMAIL", "content": "The order is needed on October 20."},
            {"label": " customer   email ", "content": "A different message with conflicting content."},
            {"label": "SUPPLIER REPLY", "content": "We can deliver the order on October 20."},
        ]}
        question = {"evidence": {
            "sourceLabels": ["CUSTOMER EMAIL", "SUPPLIER REPLY"],
            "quotes": ["needed on October 20", "deliver the order on October 20"],
        }}
        self.assertTrue(any("duplicate document label" in error
                            for error in AUDIT.validate_cross_document_evidence(resource, question)))

        clean_resource = {"editorialStatus": "internal-editorial-reviewed", "documents": [
            {"label": "CUSTOMER EMAIL", "content": "The order is needed on October 20."},
            {"label": "SUPPLIER REPLY", "content": "We can deliver the order on October 20."},
        ]}
        repeated = {"evidence": {
            "sourceLabels": ["CUSTOMER EMAIL", " customer email "],
            "quotes": ["needed on October 20", "needed on October 20"],
        }}
        self.assertTrue(any("must not repeat" in error
                            for error in AUDIT.validate_cross_document_evidence(clean_resource, repeated)))

    def test_part7_evidence_rejects_non_string_labels_and_quotes(self):
        resource = {"editorialStatus": "internal-editorial-reviewed", "documents": [
            {"label": "CUSTOMER EMAIL", "content": "The order is needed on October 20."},
            {"label": "SUPPLIER REPLY", "content": "We can deliver the order on October 20."},
        ]}
        bad_label = {"evidence": {
            "sourceLabels": ["CUSTOMER EMAIL", 7],
            "quotes": ["needed on October 20", "deliver the order on October 20"],
        }}
        self.assertTrue(any("only non-empty strings" in error
                            for error in AUDIT.validate_cross_document_evidence(resource, bad_label)))
        bad_quote = {"evidence": {
            "sourceLabels": ["CUSTOMER EMAIL", "SUPPLIER REPLY"],
            "quotes": ["needed on October 20", 7],
        }}
        self.assertTrue(any("only non-empty strings" in error
                            for error in AUDIT.validate_cross_document_evidence(resource, bad_quote)))

    def test_evidence_basis_matches_complete_source_labels_not_substrings(self):
        self.assertTrue(AUDIT.evidence_basis_names_sources(
            "Cross-document evidence cites EVENT SCHEDULE and VENUE OPERATIONS NOTICE.",
            ["EVENT SCHEDULE", "VENUE OPERATIONS NOTICE"],
        ))
        self.assertFalse(AUDIT.evidence_basis_names_sources(
            "The updated EVENT SCHEDULED version was sent.",
            ["EVENT SCHEDULE"],
        ))


    def test_part2_lexical_trap_mappings_have_exact_canonical_evidence(self):
        mapping = json.loads((ROOT / "data/learning-path/objective-criterion-map.json").read_text(encoding="utf-8"))
        registry = json.loads((ROOT / "data/learning-path/objective-outcomes.json").read_text(encoding="utf-8"))
        library = json.loads((ROOT / "data/listening/listening-library.json").read_text(encoding="utf-8"))
        rows = [row for row in mapping["mappings"] if row["criterionId"] == "listening-part-2-distractor-resistance"]
        self.assertEqual(len(rows), 16)
        self.assertEqual(len({row["questionKey"] for row in rows}), 16)
        criterion = next(
            outcome for group in registry["objectives"] for outcome in group["outcomes"]
            if outcome["id"] == "listening-part-2-distractor-resistance"
        )
        self.assertEqual(criterion["status"], "instrumented_practice_evidence")
        self.assertEqual(criterion["minimumUniqueItems"], 10)
        resources = {item["id"]: item for item in library["listening"]}
        for row in rows:
            resource = resources[row["resourceId"]]
            question = resource["questions"][row["questionIndex"]]
            self.assertNotEqual(resource.get("editorialStatus"), "reserve-pending-independent-review")
            self.assertEqual(AUDIT.validate_part2_distractor_evidence(resource, question, row), [])

    def test_part2_lexical_trap_guard_rejects_modified_evidence(self):
        mapping = json.loads((ROOT / "data/learning-path/objective-criterion-map.json").read_text(encoding="utf-8"))
        library = json.loads((ROOT / "data/listening/listening-library.json").read_text(encoding="utf-8"))
        row = next(row for row in mapping["mappings"] if row["criterionId"] == "listening-part-2-distractor-resistance")
        resource = next(item for item in library["listening"] if item["id"] == row["resourceId"])
        question = resource["questions"][row["questionIndex"]]

        wrong_choice = dict(row, distractorQuote="This is not the original choice.")
        self.assertTrue(any("canonical wrong choice" in error for error in AUDIT.validate_part2_distractor_evidence(resource, question, wrong_choice)))
        wrong_prompt = dict(row, promptQuote="A different spoken prompt.")
        self.assertTrue(any("canonical audio segments" in error for error in AUDIT.validate_part2_distractor_evidence(resource, question, wrong_prompt)))
        wrong_cue = dict(row, lexicalCue="unrelated-token")
        self.assertTrue(any("does not appear" in error for error in AUDIT.validate_part2_distractor_evidence(resource, question, wrong_cue)))
        answer_as_distractor = dict(
            row,
            distractorChoiceIndex=question["answerIndex"],
            distractorQuote=question["choices"][question["answerIndex"]],
        )
        self.assertTrue(any("must not select the answer key" in error for error in AUDIT.validate_part2_distractor_evidence(resource, question, answer_as_distractor)))

    def test_listening_purpose_mappings_verify_non_reserve_audio_evidence(self):
        mapping = json.loads((ROOT / "data/learning-path/objective-criterion-map.json").read_text(encoding="utf-8"))
        library = json.loads((ROOT / "data/listening/listening-library.json").read_text(encoding="utf-8"))
        resources = {item["id"]: item for item in library["listening"]}
        for cid in ("listening-part-3-conversation-purpose", "listening-part-4-talk-purpose"):
            rows = [row for row in mapping["mappings"] if row["criterionId"] == cid]
            self.assertEqual(len({row["questionKey"] for row in rows}), len(rows))
            for row in rows:
                resource = resources[row["resourceId"]]
                question = resource["questions"][row["questionIndex"]]
                self.assertEqual(AUDIT.validate_listening_purpose_evidence(resource, question, row), [])
            quote_backed = [row for row in rows if "evidenceQuote" in row]
            self.assertGreaterEqual(len(quote_backed), 4)
            bad = dict(quote_backed[0], evidenceQuote="This exact sentence is not in the audio segments.")
            resource = resources[quote_backed[0]["resourceId"]]
            question = resource["questions"][quote_backed[0]["questionIndex"]]
            self.assertTrue(any("does not match canonical audio segments" in err for err in AUDIT.validate_listening_purpose_evidence(resource, question, bad)))

    def test_part7_paraphrase_inference_mappings_require_non_reserve_passage_evidence(self):
        mapping = json.loads((ROOT / "data/learning-path/objective-criterion-map.json").read_text(encoding="utf-8"))
        library = json.loads((ROOT / "data/readings/reading-library.json").read_text(encoding="utf-8"))
        resources = {item["id"]: item for item in library["readings"]}
        rows = [row for row in mapping["mappings"] if row["criterionId"] == "reading-part-7-paraphrase-inference"]
        self.assertEqual(len(rows), 12)
        self.assertEqual(len({row["questionKey"] for row in rows}), 12)
        for row in rows:
            resource = resources[row["resourceId"]]
            question = resource["questions"][row["questionIndex"]]
            self.assertNotEqual(resource.get("editorialStatus"), "reserve-pending-independent-review")
            self.assertEqual(AUDIT.validate_part7_paraphrase_evidence(resource, question, row), [])

        sample = rows[0]
        resource = resources[sample["resourceId"]]
        question = resource["questions"][sample["questionIndex"]]
        self.assertTrue(any("reserve" in err for err in AUDIT.validate_part7_paraphrase_evidence(dict(resource, editorialStatus="reserve-pending-independent-review"), question, sample)))
        self.assertTrue(any("evidenceQuote" in err for err in AUDIT.validate_part7_paraphrase_evidence(resource, question, dict(sample, evidenceQuote="Not present in this passage."))))
        self.assertTrue(any("paraphraseMechanism" in err for err in AUDIT.validate_part7_paraphrase_evidence(resource, question, dict(sample, paraphraseMechanism="unsupported"))))
        self.assertTrue(any("answerQuote" in err for err in AUDIT.validate_part7_paraphrase_evidence(resource, question, dict(sample, answerQuote="Wrong answer"))))

    def test_audit_mapping_data_fails_closed_on_duplicates_missing_keys_reserves_and_uninstrumented(self):
        import copy
        base_map = AUDIT.load(AUDIT.MAP_PATH)
        base_reg = AUDIT.load(AUDIT.REGISTRY_PATH)
        base_res = AUDIT.load(AUDIT.RESOURCE_PATH)

        # Verify clean baseline passes and Part 1 paraphrase stays deliberately uninstrumented
        clean_errors, clean_stats = AUDIT.audit_mapping_data(base_map, base_reg, base_res)
        self.assertEqual(clean_errors, [])
        self.assertEqual(clean_stats["verified"], 1163)
        self.assertNotIn("listening-part-1-paraphrase-recognition", base_map["mappingCountsByCriterion"])

        # 1. Duplicate (objectiveId, criterionId, questionKey) tuple rejected
        dup_map = copy.deepcopy(base_map)
        dup_map["mappings"].append(dict(dup_map["mappings"][0]))
        dup_errors, _ = AUDIT.audit_mapping_data(dup_map, base_reg, base_res)
        self.assertTrue(any("duplicate objective/criterion/question tuple" in e for e in dup_errors))

        # 2. Missing stable questionKey rejected
        no_key_map = copy.deepcopy(base_map)
        bad_row = dict(no_key_map["mappings"][0])
        bad_row["questionKey"] = ""
        no_key_map["mappings"][0] = bad_row
        no_key_errors, _ = AUDIT.audit_mapping_data(no_key_map, base_reg, base_res)
        self.assertTrue(any("missing stable questionKey" in e for e in no_key_errors))

        # 3. Mapping any Listening reserve item fails closed
        l_res_map = copy.deepcopy(base_map)
        listening_row = next(r for r in l_res_map["mappings"] if r["objectiveId"].startswith("listening-"))
        def inject_listening_reserve(rel):
            data = AUDIT.load(rel)
            if rel == "data/listening/listening-library.json":
                for item in data.get("listening", []):
                    if item.get("id") == listening_row["resourceId"]:
                        item["editorialStatus"] = "reserve-pending-independent-review"
            return data
        l_res_errors, _ = AUDIT.audit_mapping_data(l_res_map, base_reg, base_res, loader=inject_listening_reserve)
        self.assertTrue(any("Listening reserve" in e or "reserve resource" in e for e in l_res_errors))

        # 4. Mapping any Reading reserve item outside information-location fails closed
        r_para_row = next(r for r in base_map["mappings"] if r["criterionId"] == "reading-part-7-paraphrase-inference")
        def inject_reading_reserve(rel):
            data = AUDIT.load(rel)
            if rel == "data/readings/reading-library.json":
                for item in data.get("readings", []):
                    if item.get("id") == r_para_row["resourceId"]:
                        item["editorialStatus"] = "reserve-pending-independent-review"
            return data
        r_res_errors, _ = AUDIT.audit_mapping_data(copy.deepcopy(base_map), base_reg, base_res, loader=inject_reading_reserve)
        self.assertTrue(any("reserve" in e for e in r_res_errors))

        # 5. Mapping onto deliberately uninstrumented listening-part-1-paraphrase-recognition fails closed
        p1_map = copy.deepcopy(base_map)
        p1_existing = next(r for r in p1_map["mappings"] if r["criterionId"] == "listening-part-1-visual-audio-match")
        p1_map["mappings"].append(dict(p1_existing, criterionId="listening-part-1-paraphrase-recognition"))
        p1_errors, _ = AUDIT.audit_mapping_data(p1_map, base_reg, base_res)
        self.assertTrue(any("uninstrumented criterion" in e for e in p1_errors))


if __name__ == "__main__":
    unittest.main()
