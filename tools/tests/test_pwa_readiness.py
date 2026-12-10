import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

class PWAReadinessTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sw = (ROOT / "sw.js").read_text(encoding="utf-8")
        cls.manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
        cls.web_manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))

    def array(self, name):
        match = re.search(rf"const {name} = (\[.*?\]);", self.sw, re.S)
        self.assertIsNotNone(match, f"{name} array missing")
        return json.loads(match.group(1))

    def test_installed_pwa_allows_portrait_and_landscape(self):
        self.assertEqual(
            self.web_manifest.get("orientation"), "any",
            "installed PWA must allow both portrait and landscape responsive layouts",
        )

    def test_required_and_app_shell_resources_exist(self):
        required = self.array("REQUIRED")
        shell = self.array("APP_SHELL")
        self.assertTrue(set(required).issubset(set(shell)))
        missing = [p for p in shell if p != "./" and not (ROOT / p.split("?", 1)[0].removeprefix("./")).is_file()]
        self.assertEqual(missing, [])
        self.assertIn("./data/listening/listening-library.json", required)
        version = self.manifest["version"]
        self.assertIn(f"./assets/js/mock-engine.js?__release={version}", required)
        self.assertIn(f"./assets/js/practice-progress.js?__release={version}", required)
        self.assertIn(f"./assets/js/sentence-completion.js?__release={version}", required)
        self.assertIn("./data/practice/part5-sentence-completion.json", required)
        self.assertIn("./data/learning-path/foundation-reading-extended.json", required)

    def test_precache_has_one_canonical_entry_per_resource(self):
        for name in ("REQUIRED", "APP_SHELL"):
            resources = self.array(name)
            canonical = [path.split("?", 1)[0] for path in resources]
            self.assertEqual(len(canonical), len(set(canonical)),
                             f"{name} contains duplicate resource URLs with different queries")

    def test_vocabulary_batch_031_is_provenance_not_runtime_precache(self):
        batch = ROOT / "data/vocabulary/batch-031.json"
        self.assertTrue(batch.is_file(), "Batch 031 source ledger should remain in the repository")
        for name in ("REQUIRED", "APP_SHELL"):
            canonical = {path.split("?", 1)[0].removeprefix("./") for path in self.array(name)}
            self.assertNotIn("data/vocabulary/batch-031.json", canonical)
        app = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
        self.assertNotIn("batch-031.json", app)
        required = {path.split("?", 1)[0].removeprefix("./") for path in self.array("REQUIRED")}
        for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
            self.assertIn(f"data/vocabulary/{letter}.json", required)

    def test_ipa_review_release_shards_are_required_in_cache_and_integrity_map(self):
        required = {p.split("?", 1)[0] for p in self.array("REQUIRED")}
        shell = {p.split("?", 1)[0] for p in self.array("APP_SHELL")}
        integrity = self.manifest.get("integrity", {})
        for letter in "ABCDEGHIMOPRSTU":
            path = f"./data/vocabulary/{letter}.json"
            self.assertIn(path, required)
            self.assertIn(path, shell)
            self.assertIn(path, integrity)
        self.assertRegex(self.sw, r"const UI_CACHE_REVISION = '(?:rebuild-v\d+|friendly-study-v\d+)'")
    def test_topic_illustrations_are_not_precached_after_inline_svg_migration(self):
        for name in ("OPTIONAL", "APP_SHELL"):
            topic_assets = [path for path in self.array(name) if path.startswith("./assets/topics/")]
            self.assertEqual(topic_assets, [], f"{name} must not precache legacy topic illustrations")
        app = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
        self.assertNotIn("./assets/topics/", app)
    def test_part1_uses_jpg_only_and_has_no_svg_fallback_assets(self):
        required = self.array("REQUIRED")
        shell = self.array("APP_SHELL")
        optional = self.array("OPTIONAL")
        part1 = [item for item in json.loads((ROOT / "data/listening/listening-library.json").read_text(encoding="utf-8"))["listening"] if item.get("part") == "Part 1"]
        self.assertEqual(len(part1), 12)
        photo_paths = {item.get("photo") for item in part1}
        self.assertEqual(len(photo_paths), len(part1))
        self.assertTrue(all(path and path.startswith("./assets/listening/") and path.endswith(".jpg") for path in photo_paths))
        self.assertTrue(photo_paths.issubset(set(optional)))
        self.assertTrue(all(not item.get("image") for item in part1))
        for resources in (required, shell, optional):
            self.assertFalse([path for path in resources if path.startswith("./assets/listening/part1-") and path.endswith(".svg")])
        listening_assets = ROOT / "assets/listening"
        self.assertEqual(list(listening_assets.glob("part1-*.svg")), [])

    def test_cache_version_matches_data_manifest(self):
        version = self.manifest["version"]
        self.assertIn(f"const VERSION = '{version}'", self.sw)
        self.assertIn("const OLD_CACHE_PREFIX = 'toeic-vocab-github-only-v'", self.sw)
        self.assertIn(f"toeic-vocab-github-only-v${{VERSION}}", self.sw)
        self.assertIn("key.startsWith(OLD_CACHE_PREFIX) && key !== CACHE_NAME", self.sw)

        pkg = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
        self.assertEqual(pkg["version"], version)
        index_html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn(f"?__release={version}", index_html)
        app_js = (ROOT / "assets/js/app.js").read_text(encoding="utf-8")
        self.assertIn(f"?__release={version}", app_js)
        mock_engine_js = (ROOT / "assets/js/mock-engine.js").read_text(encoding="utf-8")
        self.assertIn(f"?__release={version}", mock_engine_js)

    def test_optional_assets_exist_and_active_data_files_are_required(self):
        optional = self.array("OPTIONAL")
        required_base = {p.split("?", 1)[0].removeprefix("./") for p in self.array("REQUIRED")}
        missing_optional = [p for p in optional if not (ROOT / p.split("?", 1)[0].removeprefix("./")).is_file()]
        self.assertEqual(missing_optional, [])

        excluded = {"data/verbs/irregular-verbs.json"}
        for path in sorted((ROOT / "data").rglob("*.json")):
            rel = path.relative_to(ROOT).as_posix()
            if rel.startswith("data/vocabulary/batch-") or rel in excluded:
                continue
            self.assertIn(rel, required_base, f"Active runtime data file missing from sw.js REQUIRED: {rel}")


if __name__ == "__main__":
    unittest.main()
