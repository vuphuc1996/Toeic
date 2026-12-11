"""Regression hardening tests for startup sync, IndexedDB v1, navigation, and PWA shell (v2.95.97)."""
from __future__ import annotations

import hashlib
import json
import re
import unittest
from pathlib import Path

from helpers import read_all_js

ROOT = Path(__file__).resolve().parents[2]


def read_json(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def read_sw_array(sw_source: str, name: str) -> list[str]:
    match = re.search(rf"const {name} = (\[.*?\]);", sw_source, re.S)
    if not match:
        raise AssertionError(f"Service Worker {name} array missing")
    return json.loads(match.group(1))


def git_blob_sha1(raw: bytes) -> str:
    return hashlib.sha1(b"blob " + str(len(raw)).encode("ascii") + b"\0" + raw).hexdigest()


class RegressionHardeningV29597Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = read_json("data/manifest.json")
        cls.app = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
        cls.all_js = read_all_js(ROOT)
        cls.state_js = (ROOT / "assets/js/core/state.js").read_text(encoding="utf-8")
        cls.loader_js = (ROOT / "assets/js/core/release-loader.js").read_text(encoding="utf-8")
        cls.storage_js = (ROOT / "assets/js/core/storage.js").read_text(encoding="utf-8")
        cls.shell_js = (ROOT / "assets/js/ui/shell.js").read_text(encoding="utf-8")
        cls.sw = (ROOT / "sw.js").read_text(encoding="utf-8")
        cls.workflow = (ROOT / ".github/workflows/validate-data.yml").read_text(encoding="utf-8")

    def test_startup_load_data_guards_version_mismatch_and_integrity(self):
        version = self.manifest["version"]
        self.assertRegex(version, r"^\d+\.\d+\.\d+$")
        self.assertIn(f"export const APP_RELEASE_VERSION = '{version}';", self.state_js)
        load_start = self.app.index("async function loadData() {")
        load_end = self.app.index("\nfunction bindEvents(", load_start)
        load_body = self.app[load_start:load_end]
        self.assertIn("fetchReleaseResponseWithRetry('./data/manifest.json', APP_RELEASE_VERSION)", load_body)
        self.assertIn("if (manifest.version !== APP_RELEASE_VERSION)", load_body)
        self.assertIn("fetchFreshReleaseResponse('./data/manifest.json', APP_RELEASE_VERSION)", load_body)
        self.assertIn(
            "Lệch phiên bản dữ liệu sau khi đồng bộ lại: giao diện ${APP_RELEASE_VERSION}, manifest ${manifest.version || 'không xác định'}. Hãy tải lại toàn bộ bản phát hành.",
            load_body,
        )
        self.assertIn("readReleaseJson(manifest.categories, categoryResponse, manifest.version, manifest)", load_body)
        self.assertIn("readReleaseJson(entry.file, response, manifest.version, manifest)", load_body)
        self.assertIn("export async function gitBlobSha1", self.loader_js)
        self.assertIn("manifest?.integrity?.[path]", self.loader_js)

    def test_indexeddb_v1_schema_remains_unchanged(self):
        self.assertIn("export const DB_NAME = 'toeic-vocabulary-phase1';", self.state_js)
        self.assertIn("indexedDB.open(DB_NAME, 1);", self.storage_js)
        open_versions = re.findall(r"indexedDB\.open\([^,]+,\s*(\d+)\)", self.all_js)
        self.assertEqual(open_versions, ["1"])

    def test_navigation_scroll_reset_and_aria_sync_contracts(self):
        nav_start = self.shell_js.index("export function navigate(page")
        nav_end = self.shell_js.index("export function openMobileGroupMenu(", nav_start)
        nav_body = self.shell_js[nav_start:nav_end]
        self.assertIn("$$('[data-page]').forEach", nav_body)
        self.assertIn("setAttribute('aria-current', 'page')", nav_body)
        self.assertIn("removeAttribute('aria-current')", nav_body)
        self.assertRegex(nav_body, r"if\s*\(pageChanged\)\s*\{[\s\S]*?resetMainNavigationScroll\(page\);[\s\S]*?requestAnimationFrame\(")
        self.assertIn("navigationScrollResetToken", self.shell_js)
        self.assertIn("applyMainNavigationScrollReset", self.shell_js)
        self.assertIn("behavior: 'instant'", self.shell_js)
        self.assertNotIn("behavior: 'smooth'", nav_body)

    def test_service_worker_precache_and_cache_lifecycle_invariants(self):
        version = self.manifest["version"]
        self.assertIn(f"const VERSION = '{version}';", self.sw)
        self.assertRegex(self.sw, r"const UI_CACHE_REVISION = '(?:figma-desktop-v\d+|rebuild-v\d+|friendly-study-v\d+)';")
        self.assertIn("const OLD_CACHE_PREFIX = 'toeic-vocab-github-only-v';", self.sw)
        self.assertIn("key.startsWith(OLD_CACHE_PREFIX) && key !== CACHE_NAME", self.sw)

        required = read_sw_array(self.sw, "REQUIRED")
        app_shell = read_sw_array(self.sw, "APP_SHELL")
        self.assertTrue(set(required).issubset(set(app_shell)))
        for asset in app_shell:
            if asset == "./":
                continue
            rel = asset.split("?", 1)[0].removeprefix("./")
            self.assertTrue((ROOT / rel).is_file(), f"Missing app-shell resource: {rel}")
        release_keys = re.findall(r"__release=([0-9.]+)", self.sw)
        self.assertTrue(release_keys)
        self.assertEqual(set(release_keys), {version})

    def test_manifest_44_key_integrity_matches_git_blob_sha1(self):
        required = set(read_sw_array(self.sw, "REQUIRED"))
        runtime_json = {
            path for path in required
            if path.startswith("./data/") and path.endswith(".json") and path != "./data/manifest.json"
        }
        integrity = self.manifest["integrity"]
        self.assertEqual(len(runtime_json), 44)
        self.assertEqual(set(integrity), runtime_json)
        for path, expected in integrity.items():
            raw = (ROOT / path.removeprefix("./")).read_bytes()
            self.assertEqual(git_blob_sha1(raw), expected, path)

    def test_regression_hardening_suite_is_registered_in_candidate_ci(self):
        self.assertIn("-p 'test_regression_hardening_v29597.py'", self.workflow)


if __name__ == "__main__":
    unittest.main(verbosity=2)
