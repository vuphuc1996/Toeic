"""Guard against mixed HTML/JavaScript/CSS releases in a cache-first PWA."""
from __future__ import annotations
import hashlib
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
APP = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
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
        self.assertIn(f"const APP_RELEASE_VERSION = '{version}'", APP)
        self.assertIn(f"const VERSION = '{version}'", SW)
        self.assertIn(f'<meta name="app-release" content="{version}">', HTML)

    def test_entry_document_uses_release_keyed_module_styles_and_manifest(self):
        version = MANIFEST["version"]
        for asset in (
            "./manifest.webmanifest",
            "./assets/css/app.css",
            "./assets/css/design-system.css",
            "./assets/js/app.js",
        ):
            self.assertIn(f'{asset}?__release={version}', HTML, asset)

    def test_every_local_module_edge_is_release_keyed_and_precached(self):
        version = MANIFEST["version"]
        imports = re.findall(r"""\bfrom\s*['\"](\./[^'\"]+\.js)\?__release=([0-9.]+)['\"]""", APP)
        self.assertGreaterEqual(len(imports), 15)
        required = set(read_array("REQUIRED"))
        shell = set(read_array("APP_SHELL"))
        for path, import_version in imports:
            self.assertEqual(import_version, version, path)
            asset_path = "./assets/js/" + path.removeprefix("./")
            versioned = f"{asset_path}?__release={version}"
            self.assertIn(versioned, required, f"not required at install: {versioned}")
            self.assertIn(versioned, shell, f"not in offline app shell: {versioned}")
            self.assertTrue((ROOT / asset_path.removeprefix("./")).is_file(), asset_path)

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
            "./assets/css/app.css",
            "./assets/css/design-system.css",
            "./assets/js/app.js",
        ):
            versioned = f"{path}?__release={version}"
            self.assertIn(versioned, required)
            self.assertIn(versioned, shell)
            self.assertTrue((ROOT / path.removeprefix("./")).is_file())

    def test_release_data_urls_have_legacy_and_current_worker_cache_keys(self):
        self.assertIn("url.searchParams.set('__release', version)", APP)
        self.assertIn("url.searchParams.set('__shell', version)", APP)
        # The old worker strips only __release, leaving __shell to bypass its
        # stale unversioned data cache. The current worker strips both keys to
        # reuse its own precached canonical data files.
        self.assertIn("cacheUrl.searchParams.delete('__release')", SW)
        self.assertIn("cacheUrl.searchParams.delete('__shell')", SW)

    def test_startup_checks_html_javascript_release_alignment(self):
        self.assertIn('document.querySelector(\'meta[name="app-release"]\')?.content', APP)
        self.assertIn("HTML/JavaScript release mismatch", APP)
        init_start = APP.index("async function init()")
        init_end = APP.index("init();", init_start)
        init = APP[init_start:init_end]
        self.assertLess(init.index("shellRelease!==APP_RELEASE_VERSION"), init.index("bindEvents()"))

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
        self.assertIn("async function fetchReleaseResponse", APP)
        self.assertIn("async function fetchFreshReleaseResponse", APP)
        self.assertIn("async function fetchReleaseResponseWithRetry", APP)
        self.assertIn("async function readReleaseJson", APP)
        self.assertIn("fetchReleaseResponseWithRetry('./data/manifest.json'", APP)
        self.assertIn("if(manifest.version!==APP_RELEASE_VERSION)", APP)
        self.assertIn("const freshManifest=await fetchFreshReleaseResponse('./data/manifest.json'", APP)
        self.assertIn("if(!isSyncedLetter(payload))", APP)
        self.assertIn("Dữ liệu từ vựng chữ ${entry.letter} vẫn chưa đồng bộ sau khi tải mới", APP)

    def test_forced_release_sync_bypasses_and_repairs_service_worker_cache(self):
        self.assertIn("url.searchParams.set('__sync'", APP)
        self.assertIn("const forceReleaseSync = requestUrl.searchParams.has('__sync')", SW)
        self.assertIn("cacheUrl.searchParams.delete('__sync')", SW)
        self.assertRegex(
            SW,
            r"if\s*\(!forceReleaseSync\)\s*\{\s*const cached\s*=\s*await cache\.match\(cacheKey\)",
        )
        self.assertRegex(SW, r"const UI_CACHE_REVISION = 'friendly-study-v\d+'")

    def test_practice_mode_availability_uses_iterable_dom_collections(self):
        start = APP.index("function refreshPracticeModeAvailability()")
        end = APP.index("\n}", start)
        function = APP[start:end]
        self.assertIn("const tiles=" + "$" * 2 + "('#practiceModeGrid [data-practice-mode]')", function)
        self.assertIn("hasAvailableMore=" + "$" * 2 + "('#practiceMoreModes [data-practice-mode]').some", function)
        self.assertNotIn("const tiles=" + "$" + "('#practiceModeGrid [data-practice-mode]')", function)
        self.assertNotIn("hasAvailableMore=" + "$" + "('#practiceMoreModes [data-practice-mode]').some", function)

    def test_startup_error_reports_the_failed_initialization_stage_and_offers_retry(self):
        self.assertIn("let startupStage='kiểm tra phiên bản giao diện'", APP)
        self.assertIn("startupStage='đồng bộ manifest và dữ liệu từ vựng A–Z'", APP)
        self.assertIn("KHỞI TẠO CHƯA HOÀN TẤT · ${startupError}", APP)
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
        self.assertIn("async function gitBlobSha1", APP)
        self.assertIn("globalThis.crypto?.subtle", APP)
        self.assertIn("digest('SHA-1'", APP)
        self.assertIn("manifest?.integrity?.[path]", APP)
        self.assertIn("verifyReleaseResponse(path, response, version, manifest)", APP)
        self.assertIn("readReleaseJson(manifest.categories,categoryResponse,manifest.version,manifest)", APP)
        self.assertIn("readReleaseJson(entry.file,response,manifest.version,manifest)", APP)


if __name__ == "__main__":
    unittest.main(verbosity=2)
