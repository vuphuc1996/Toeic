"""Guard against mixed HTML/JavaScript/CSS releases in a cache-first PWA."""
from __future__ import annotations

import hashlib
import json
import re
import unittest
from pathlib import Path

from helpers import read_all_js

ROOT = Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
APP = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
STATE_JS = (ROOT / "assets/js/core/state.js").read_text(encoding="utf-8")
LOADER_JS = (ROOT / "assets/js/core/release-loader.js").read_text(encoding="utf-8")
PRACTICE_JS = (ROOT / "assets/js/ui/practice.js").read_text(encoding="utf-8")
ALL_JS = read_all_js(ROOT)
SW = (ROOT / "sw.js").read_text(encoding="utf-8")
MANIFEST = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))


def read_array(name: str):
    match = re.search(rf"const {name} = (\[.*?\]);", SW, re.S)
    if not match:
        raise AssertionError(f"Service Worker {name} array missing")
    return json.loads(match.group(1))


def git_blob_sha1(raw: bytes) -> str:
    header = b"blob " + str(len(raw)).encode("ascii") + b"\0"
    return hashlib.sha1(header + raw).hexdigest()


class ReleaseShellCoherenceTests(unittest.TestCase):
    def test_manifest_html_javascript_and_worker_share_one_release(self):
        version = MANIFEST["version"]
        self.assertRegex(version, r"^\d+\.\d+\.\d+$")
        self.assertIn(f"export const APP_RELEASE_VERSION = '{version}'", STATE_JS)
        self.assertIn(f"const VERSION = '{version}'", SW)
        self.assertIn(f'<meta name="app-release" content="{version}">', HTML)

    def test_entry_document_uses_release_keyed_module_styles_and_manifest(self):
        version = MANIFEST["version"]
        for asset in (
            "./manifest.webmanifest",
            "./assets/css/tokens.css",
            "./assets/css/layout.css",
            "./assets/css/components.css",
            "./assets/css/modules.css",
            "./assets/css/app.css",
            "./assets/js/app.js",
        ):
            self.assertIn(f'{asset}?__release={version}', HTML, asset)

    def test_every_local_module_edge_is_release_keyed_and_precached(self):
        version = MANIFEST["version"]
        js_files = sorted(p for p in (ROOT / "assets/js").rglob("*.js") if p.is_file())
        required = set(read_array("REQUIRED"))
        shell = set(read_array("APP_SHELL"))
        total_edges = 0
        for js_file in js_files:
            rel_edges = re.findall(r"""\bfrom\s*['\"](\.[^'\"]+\.js)\?__release=([0-9.]+)['\"]""", js_file.read_text(encoding="utf-8"))
            for rel_path, import_version in rel_edges:
                total_edges += 1
                self.assertEqual(import_version, version, f"{js_file}: {rel_path}")
                resolved = (js_file.parent / rel_path).resolve()
                asset_path = "./" + resolved.relative_to(ROOT).as_posix()
                versioned = f"{asset_path}?__release={version}"
                self.assertIn(versioned, required, f"not required at install: {versioned}")
                self.assertIn(versioned, shell, f"not in offline app shell: {versioned}")
                self.assertTrue(resolved.is_file(), asset_path)
        self.assertGreaterEqual(total_edges, 20)

    def test_all_service_worker_precache_release_keys_match_manifest(self):
        version = MANIFEST["version"]
        keys = re.findall(r"__release=([0-9.]+)", SW)
        self.assertGreaterEqual(len(keys), 30, "expected versioned REQUIRED/APP_SHELL URLs")
        self.assertEqual(set(keys), {version}, "stale or mixed Service Worker precache cache keys")

    def test_versioned_core_assets_are_required_and_offline_available(self):
        version = MANIFEST["version"]
        required = set(read_array("REQUIRED"))
        shell = set(read_array("APP_SHELL"))
        for path in (
            "./manifest.webmanifest",
            "./assets/css/tokens.css",
            "./assets/css/layout.css",
            "./assets/css/components.css",
            "./assets/css/modules.css",
            "./assets/css/app.css",
            "./assets/js/app.js",
            "./assets/js/core/state.js",
            "./assets/js/core/release-loader.js",
        ):
            versioned = f"{path}?__release={version}"
            self.assertIn(versioned, required)
            self.assertIn(versioned, shell)
            self.assertTrue((ROOT / path.removeprefix("./")).is_file())

    def test_release_data_urls_have_legacy_and_current_worker_cache_keys(self):
        self.assertIn("url.searchParams.set('__release', version)", LOADER_JS)
        self.assertIn("url.searchParams.set('__shell', version)", LOADER_JS)
        self.assertIn("cacheUrl.searchParams.delete('__release')", SW)
        self.assertIn("cacheUrl.searchParams.delete('__shell')", SW)

    def test_startup_checks_html_javascript_release_alignment(self):
        self.assertIn('document.querySelector(\'meta[name="app-release"]\')?.content', APP)
        self.assertIn("HTML/JavaScript release mismatch", APP)
        init_start = APP.index("async function init()")
        init_end = APP.index("init();", init_start)
        init = APP[init_start:init_end]
        self.assertLess(init.index("shellRelease !== APP_RELEASE_VERSION"), init.index("bindEvents()"))

    def test_every_visible_version_label_in_index_matches_manifest(self):
        version = MANIFEST["version"]
        visible_versions = re.findall(r"\bv(\d+\.\d+\.\d+)\b", HTML)
        self.assertTrue(visible_versions, "expected at least one visible vX.Y.Z label in index.html")
        self.assertEqual(set(visible_versions), {version}, "stale vX.Y.Z release label in index.html")

    def test_mock_engine_module_import_is_release_keyed(self):
        version = MANIFEST["version"]
        mock_engine = (ROOT / "assets/js/mock-engine.js").read_text(encoding="utf-8")
        self.assertIn(f"./mock-flow.js?__release={version}", mock_engine)

    def test_startup_recovers_from_mixed_release_manifest_and_vocabulary_shards(self):
        self.assertIn("async function fetchReleaseResponse", LOADER_JS)
        self.assertIn("export async function fetchFreshReleaseResponse", LOADER_JS)
        self.assertIn("export async function fetchReleaseResponseWithRetry", LOADER_JS)
        self.assertIn("export async function readReleaseJson", LOADER_JS)
        self.assertIn("fetchReleaseResponseWithRetry('./data/manifest.json'", APP)
        self.assertIn("if (manifest.version !== APP_RELEASE_VERSION)", APP)
        self.assertIn("const freshManifest = await fetchFreshReleaseResponse('./data/manifest.json'", APP)
        self.assertIn("if (!isSyncedLetter(payload))", APP)
        self.assertIn("Dữ liệu từ vựng chữ ${entry.letter} vẫn chưa đồng bộ sau khi tải mới", APP)

    def test_forced_release_sync_bypasses_and_repairs_service_worker_cache(self):
        self.assertIn("url.searchParams.set('__sync'", LOADER_JS)
        self.assertIn("const forceReleaseSync = requestUrl.searchParams.has('__sync')", SW)
        self.assertIn("cacheUrl.searchParams.delete('__sync')", SW)
        self.assertRegex(
            SW,
            r"if\s*\(!forceReleaseSync\)\s*\{\s*const cached\s*=\s*await cache\.match\(cacheKey\)",
        )
        self.assertRegex(SW, r"const UI_CACHE_REVISION = '(?:figma-desktop-v\d+|rebuild-v\d+|friendly-study-v\d+)'")

    def test_practice_mode_availability_uses_iterable_dom_collections(self):
        start = PRACTICE_JS.index("export function refreshPracticeModeAvailability()")
        end = PRACTICE_JS.index("\n}", start)
        function = PRACTICE_JS[start:end]
        self.assertIn("const tiles = " + "$" * 2 + "('#practiceModeGrid [data-practice-mode]')", function)
        self.assertIn("const hasAvailableMore = " + "$" * 2 + "('#practiceMoreModes [data-practice-mode]').some", function)

    def test_startup_error_reports_the_failed_initialization_stage_and_offers_retry(self):
        self.assertIn("let startupStage = 'kiểm tra phiên bản giao diện'", APP)
        self.assertIn("startupStage = 'đồng bộ manifest và dữ liệu từ vựng A–Z'", APP)
        self.assertIn("${startupError}", APP)
        self.assertIn("Tải lại và đồng bộ", APP)

    def test_manifest_integrity_covers_every_required_runtime_json_payload(self):
        required = set(read_array("REQUIRED"))
        runtime_json = {
            path for path in required
            if path.startswith("./data/") and path.endswith(".json")
            and path != "./data/manifest.json"
        }
        integrity = MANIFEST.get("integrity")
        self.assertIsInstance(integrity, dict)
        self.assertEqual(len(runtime_json), 44)
        self.assertEqual(set(integrity), runtime_json)
        for path, expected in integrity.items():
            self.assertRegex(expected, r"^[a-f0-9]{40}$", path)
            raw = (ROOT / path.removeprefix("./")).read_bytes()
            self.assertEqual(git_blob_sha1(raw), expected, path)

    def test_git_blob_integrity_detects_same_length_payload_mutation(self):
        path = next(iter(MANIFEST["integrity"]))
        raw = (ROOT / path.removeprefix("./")).read_bytes()
        offset = raw.index(b'"')
        mutated = bytearray(raw)
        mutated[offset] = ord("!")
        self.assertEqual(len(raw), len(mutated))
        self.assertNotEqual(git_blob_sha1(raw), git_blob_sha1(bytes(mutated)))

    def test_runtime_json_is_verified_against_manifest_before_parsing(self):
        self.assertIn("async function gitBlobSha1", LOADER_JS)
        self.assertIn("globalThis.crypto?.subtle", LOADER_JS)
        self.assertIn("digest('SHA-1'", LOADER_JS)
        self.assertIn("manifest?.integrity?.[path]", LOADER_JS)
        self.assertIn("verifyReleaseResponse(path, response, version, manifest)", LOADER_JS)
        self.assertIn("readReleaseJson(manifest.categories, categoryResponse, manifest.version, manifest)", APP)
        self.assertIn("readReleaseJson(entry.file, response, manifest.version, manifest)", APP)


if __name__ == "__main__":
    unittest.main(verbosity=2)
