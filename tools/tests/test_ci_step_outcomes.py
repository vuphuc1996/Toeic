from __future__ import annotations

import importlib.util
import io
import json
import os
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

    def test_main_returns_failure_when_any_step_failed(self):
        payload = {
            "batch_034": {"outcome": "failure", "conclusion": "success"},
            "batch_035": {"outcome": "success", "conclusion": "success"},
        }
        output = io.StringIO()
        with patch.dict(os.environ, {"CI_STEP_OUTCOMES": json.dumps(payload)}):
            with redirect_stdout(output):
                code = CHECK.main()
        self.assertEqual(code, 1)
        self.assertIn("batch_034", output.getvalue())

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
