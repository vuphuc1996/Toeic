from __future__ import annotations
import importlib.util
import io
import json
import os
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

SCRIPT = Path(__file__).resolve().parents[1] / "check-ci-step-outcomes.py"
SPEC = importlib.util.spec_from_file_location("check_ci_step_outcomes", SCRIPT)
CHECK = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CHECK)

class CiStepOutcomeTests(unittest.TestCase):
    def test_failed_continue_on_error_step_still_fails_final_gate(self):
        steps = {
            "browser": {"outcome": "success", "conclusion": "success"},
            "batch_034": {"outcome": "failure", "conclusion": "success"},
            "batch_035": {"outcome": "success", "conclusion": "success"},
        }
        self.assertEqual(CHECK.failed_step_ids(steps), ["batch_034"])

    def test_success_and_skipped_steps_do_not_fail_final_gate(self):
        steps = {
            "browser": {"outcome": "success", "conclusion": "success"},
            "optional": {"outcome": "skipped", "conclusion": "skipped"},
        }
        self.assertEqual(CHECK.failed_step_ids(steps), [])

    def test_workflow_step_names_are_mapped_from_stable_ids(self):
        workflow = (
            "      - name: Browser tests\n"
            "        id: ci_step_001\n"
            "        run: echo ok\n"
            "      - name: Batch 034 tests\n"
            "        id: ci_step_002\n"
            "        run: echo ok\n"
        )
        self.assertEqual(
            CHECK.parse_workflow_step_names(workflow),
            {"ci_step_001": "Browser tests", "ci_step_002": "Batch 034 tests"},
        )

    def test_report_contains_named_failed_steps_and_run_metadata(self):
        report = CHECK.build_report(
            {
                "ci_step_081": {"outcome": "failure", "conclusion": "success"},
                "ci_step_082": {"outcome": "success", "conclusion": "success"},
            },
            {"ci_step_081": "Vocabulary Batch 034"},
            {"runId": "123", "sha": "abc", "ref": "candidate"},
        )
        self.assertEqual(report["status"], "FAIL")
        self.assertEqual(report["failedCount"], 1)
        self.assertEqual(report["failedSteps"][0]["name"], "Vocabulary Batch 034")
        self.assertEqual(report["run"]["sha"], "abc")

    def test_read_step_log_returns_bounded_tail(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "ci_step_081.log"
            path.write_text("start\\n" + ("x" * 15000) + "\\nend", encoding="utf-8")
            result = CHECK.read_step_log("ci_step_081", Path(directory))
            self.assertTrue(result.endswith("end"))
            self.assertLessEqual(len(result), 12000)

    def test_main_returns_failure_when_any_step_failed_and_writes_json(self):
        payload = {
            "ci_step_034": {"outcome": "failure", "conclusion": "success"},
            "ci_step_035": {"outcome": "success", "conclusion": "success"},
        }
        output = io.StringIO()
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "report.json"
            with patch.object(CHECK, "REPORT_PATH", path), patch.dict(
                os.environ, {"CI_STEP_OUTCOMES": json.dumps(payload)}
            ):
                with redirect_stdout(output):
                    code = CHECK.main()
            self.assertEqual(code, 1)
            report = json.loads(path.read_text(encoding="utf-8"))
            self.assertEqual(report["failedSteps"][0]["id"], "ci_step_034")
            self.assertIn("::error", output.getvalue())

    def test_main_passes_only_when_all_recorded_steps_are_nonfailed(self):
        payload = {
            "browser": {"outcome": "success", "conclusion": "success"},
            "optional": {"outcome": "skipped", "conclusion": "skipped"},
        }
        output = io.StringIO()
        with patch.dict(os.environ, {"CI_STEP_OUTCOMES": json.dumps(payload)}):
            with redirect_stdout(output):
                code = CHECK.main()
        self.assertEqual(code, 0)
        self.assertIn("PASS", output.getvalue())

    def test_malformed_payload_is_an_error(self):
        output = io.StringIO()
        with patch.dict(os.environ, {"CI_STEP_OUTCOMES": "{bad json"}):
            with redirect_stdout(output):
                code = CHECK.main()
        self.assertEqual(code, 2)

if __name__ == "__main__":
    unittest.main()
