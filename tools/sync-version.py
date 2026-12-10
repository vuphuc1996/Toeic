#!/usr/bin/env python3
"""Keep every version string in the project equal to data/manifest.json -> version.

  python tools/sync-version.py --check     list every place that disagrees (exit 1 if any)
  python tools/sync-version.py --dry-run   show the exact edits --apply would make (writes nothing)
  python tools/sync-version.py --apply     write the edits, then re-run --check
  python tools/sync-version.py --set 2.9.8 --apply   first set manifest version, then sync

Safety rules
  * Only the registered markers below are touched; no blind search/replace of version-like text.
  * Every marker must match EXACTLY once. A missing or duplicated marker stops the run (exit 2)
    before any file is written.
  * docs/CHANGELOG.md is check-only: the changelog must contain a heading for the current version, but
    its history is never rewritten.
Exit codes: 0 ok, 1 versions disagree (check) or post-apply check failed, 2 marker/structure problem.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

SEMVER = r"\d+\.\d+\.\d+"


@dataclass(frozen=True)
class Marker:
    name: str
    file: str
    patterns: tuple[str, ...]  # alternatives: exactly ONE must match, exactly once; group 1 = version
    apply: bool = True
    required: bool = True


MARKERS: tuple[Marker, ...] = (
    Marker("package.json version", "package.json", (rf'^[ \t]{{2}}"version"\s*:\s*"({SEMVER})",?\r?$',)),
    Marker("core/state.js release version", "assets/js/core/state.js", (rf"export const APP_RELEASE_VERSION = '({SEMVER})';",)),
    Marker("sw.js version", "sw.js", (
        rf"const VERSION = '({SEMVER})';",                              # v2.9.8+ layout
        rf"CACHE_NAME = 'toeic-vocab-github-only-v({SEMVER})';",         # v2.9.7 layout
    )),
    Marker("index.html <title>", "index.html", (rf"<title>TOEIC Dictionary v({SEMVER}) ",)),
    Marker("index.html og:title", "index.html", (rf'<meta property="og:title" content="TOEIC Dictionary v({SEMVER}) ',), required=False),
    Marker("index.html application release meta", "index.html", (rf'<meta name="app-release" content="({SEMVER})">',)),
    Marker("index.html tokens CSS cache key", "index.html", (rf'href="\./assets/css/tokens\.css\?__release=({SEMVER})"',)),
    Marker("index.html layout CSS cache key", "index.html", (rf'href="\./assets/css/layout\.css\?__release=({SEMVER})"',)),
    Marker("index.html components CSS cache key", "index.html", (rf'href="\./assets/css/components\.css\?__release=({SEMVER})"',)),
    Marker("index.html modules CSS cache key", "index.html", (rf'href="\./assets/css/modules\.css\?__release=({SEMVER})"',)),
    Marker("index.html app CSS cache key", "index.html", (rf'href="\./assets/css/app\.css\?__release=({SEMVER})"',)),
    Marker("index.html app module cache key", "index.html", (rf'src="\./assets/js/app\.js\?__release=({SEMVER})"',)),
    Marker("index.html manifest cache key", "index.html", (rf'href="\./manifest\.webmanifest\?__release=({SEMVER})"',)),
    Marker("index.html app information", "index.html", (rf"<strong>TOEIC Dictionary · Phase 5 · ({SEMVER}) · GitHub-only</strong>",), required=False),
    Marker("index.html phase-note", "index.html", (rf"<strong>TOEIC Dictionary · GitHub Pages product v({SEMVER}):</strong>",), required=False),
    Marker("index.html footer", "index.html", (
        rf"<span>GitHub Pages product · v({SEMVER})</span>",
        rf"<span>Phiên bản ({SEMVER})</span>",
    )),
    Marker("docs/README.md title", "docs/README.md", (rf"\A# TOEIC Dictionary v({SEMVER})",)),
    Marker("docs/README.md current release quality audit", "docs/README.md",
           (rf"- Current release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v({SEMVER})\.md`\.",)),
    Marker("docs/versions/CURRENT_VERSION.md source", "docs/versions/CURRENT_VERSION.md",
           (rf"- Current source: \*\*v({SEMVER})\*\*",)),
    Marker("docs/versions/CURRENT_VERSION.md release package", "docs/versions/CURRENT_VERSION.md",
           (rf"- Release package: `TOEIC_Dictionary_v({SEMVER})_FullSource\.zip`\.",)),
    Marker("docs/versions/CURRENT_VERSION.md quality audit", "docs/versions/CURRENT_VERSION.md",
           (rf"- Release quality audit: `reports/MAJOR_RELEASE_QUALITY_AUDIT_v({SEMVER})\.md`\.",)),
    Marker("docs/MASTER_STATUS.md version line", "docs/MASTER_STATUS.md",
           (rf"\*\*Phiên bản mã nguồn đang kiểm kê:\*\* v({SEMVER})",)),
)
CHANGELOG = "docs/CHANGELOG.md"


class StructureError(Exception):
    pass


def read_raw(path: Path) -> str:
    """Read without newline translation so CRLF/LF files are written back unchanged."""
    with open(path, encoding="utf-8", newline="") as handle:
        return handle.read()


def read_manifest_version(root: Path) -> str:
    path = root / "data" / "manifest.json"
    try:
        version = json.loads(path.read_text(encoding="utf-8"))["version"]
    except Exception as exc:  # noqa: BLE001
        raise StructureError(f"không đọc được version từ {path}: {exc}") from exc
    if not (isinstance(version, str) and re.fullmatch(SEMVER, version)):
        raise StructureError(f"manifest version phải dạng x.y.z, hiện là {version!r}")
    return version


def locate(root: Path, marker: Marker, texts: dict[str, str]) -> tuple[str, re.Match] | None:
    path = root / marker.file
    if not path.exists():
        if not marker.required:
            return None
        raise StructureError(f"{marker.name}: không có file {marker.file}")
    if marker.file not in texts:
        texts[marker.file] = read_raw(path)
    text = texts[marker.file]
    found: list[tuple[str, re.Match]] = []
    for pattern in marker.patterns:
        matches = list(re.finditer(pattern, text, re.M))
        if len(matches) > 1:
            raise StructureError(f"{marker.name}: marker xuất hiện {len(matches)} lần (cần đúng 1): {pattern}")
        found.extend((pattern, m) for m in matches)
    if not found:
        if not marker.required:
            return None
        raise StructureError(f"{marker.name}: không tìm thấy marker trong {marker.file}")
    if len(found) > 1:
        raise StructureError(f"{marker.name}: nhiều kiểu marker cùng khớp trong {marker.file}")
    return found[0]


def survey(root: Path, expected: str) -> tuple[list[dict], dict[str, str]]:
    texts: dict[str, str] = {}
    rows = []
    for marker in MARKERS:
        loc = locate(root, marker, texts)
        if loc is None:
            continue
        _, m = loc
        rows.append({"marker": marker, "found": m.group(1), "span": m.span(1), "ok": m.group(1) == expected})

    # Cache-busted module imports and Service Worker precache URLs are
    # intentionally repeated. Treat each file as a multi-match marker.
    cache_targets = [
        ("assets/js/app.js", "app.js local module import cache keys", True),
        ("sw.js", "sw.js release-keyed precache URLs", True),
        ("assets/js/mock-engine.js", "mock-engine.js local module import cache keys", False),
    ]
    for subdir in ("core", "ui"):
        dir_path = root / "assets" / "js" / subdir
        if dir_path.is_dir():
            for js_file in sorted(dir_path.glob("*.js")):
                rel = f"assets/js/{subdir}/{js_file.name}"
                cache_targets.append((rel, f"{rel} local module import cache keys", False))
    for cache_file, marker_name, required in cache_targets:
        cache_path = root / cache_file
        if not cache_path.exists():
            if required:
                raise StructureError(f"{marker_name}: không có file {cache_file}")
            continue
        cache_text = texts.get(cache_file)
        if cache_text is None:
            cache_text = read_raw(cache_path)
            texts[cache_file] = cache_text
        cache_key_matches = list(re.finditer(rf"__release=({SEMVER})", cache_text))
        cache_key_versions = sorted({match.group(1) for match in cache_key_matches})
        cache_key_marker = Marker(marker_name, cache_file, ())
        rows.append({
            "marker": cache_key_marker,
            "found": f"{len(cache_key_matches)} cache keys ({', '.join(cache_key_versions) if cache_key_versions else 'none'})",
            "spans": [match.span(1) for match in cache_key_matches],
            "ok": all(match.group(1) == expected for match in cache_key_matches),
        })
    return rows, texts


def check_changelog(root: Path, expected: str) -> tuple[bool, str]:
    path = root / CHANGELOG
    if not path.exists():
        return False, f"không có {CHANGELOG}"
    text = path.read_text(encoding="utf-8")
    versions = re.findall(rf"^##\s+v?({SEMVER})\b", text, re.M)
    if expected in versions:
        return True, f"{CHANGELOG}: có mục cho {expected}"
    return False, f"{CHANGELOG}: chưa có mục '## v{expected}' (các mục hiện có: {', '.join(versions) or 'không có'})"


def atomic_write(path: Path, text: str) -> None:
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=path.name + ".", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="") as handle:
            handle.write(text)
        os.replace(tmp, path)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def set_manifest_version(root: Path, new_version: str, write: bool) -> str:
    path = root / "data" / "manifest.json"
    text = read_raw(path)
    matches = list(re.finditer(rf'("version"\s*:\s*")({SEMVER})(")', text))
    if len(matches) != 1:
        raise StructureError(f'manifest.json: khóa "version" xuất hiện {len(matches)} lần (cần đúng 1)')
    m = matches[0]
    updated = text[:m.start(2)] + new_version + text[m.end(2):]
    if write:
        atomic_write(path, updated)
    return m.group(2)


def report(rows: list[dict], expected: str, changelog: tuple[bool, str]) -> int:
    bad = 0
    print(f"Phiên bản chuẩn (data/manifest.json): {expected}")
    for row in rows:
        mark = "OK  " if row["ok"] else "LỆCH"
        print(f"  [{mark}] {row['marker'].name}: {row['found']}" + ("" if row["ok"] else f"  (cần {expected})"))
        bad += not row["ok"]
    print(f"  [{'OK  ' if changelog[0] else 'LỆCH'}] {changelog[1]}")
    bad += not changelog[0]
    return bad


def run(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--dry-run", action="store_true")
    mode.add_argument("--apply", action="store_true")
    ap.add_argument("--set", metavar="X.Y.Z", help="đặt version trong manifest trước (cần --apply hoặc --dry-run)")
    args = ap.parse_args(argv)
    root = args.root.resolve()
    apply = args.apply
    dry = args.dry_run

    try:
        if args.set:
            if not re.fullmatch(SEMVER, args.set):
                raise StructureError(f"--set cần dạng x.y.z, nhận {args.set!r}")
            if not (apply or dry):
                raise StructureError("--set chỉ dùng cùng --apply hoặc --dry-run")
            old = read_manifest_version(root)
            # validate all markers BEFORE touching the manifest
            survey(root, args.set)
            set_manifest_version(root, args.set, write=apply)
            print(f"manifest version: {old} -> {args.set}" + ("" if apply else "  (dry-run, chưa ghi)"))
            expected = args.set
        else:
            expected = read_manifest_version(root)
        rows, texts = survey(root, expected)
    except StructureError as exc:
        print(f"ERROR: {exc}")
        print("Dừng: chưa ghi file nào.")
        return 2

    changelog = check_changelog(root, expected)
    if not (apply or dry):
        bad = report(rows, expected, changelog)
        print("RESULT: " + ("PASS — mọi vị trí đồng bộ" if not bad else f"FAILED — {bad} vị trí lệch"))
        return 0 if not bad else 1

    # dry-run / apply: compute edits (marker spans are non-overlapping per file)
    edits: dict[str, list[tuple[int, int, str]]] = {}
    for row in rows:
        if row["ok"]:
            continue
        if "spans" in row:
            text = texts[row["marker"].file]
            for s, e in row["spans"]:
                old = text[s:e]
                if old != expected:
                    edits.setdefault(row["marker"].file, []).append((s, e, old))
            continue
        s, e = row["span"]
        edits.setdefault(row["marker"].file, []).append((s, e, row["found"]))
    if not edits:
        print("Không có gì cần sửa.")
    for file, items in edits.items():
        for s, e, old in items:
            print(f"  {file}: {old} -> {expected}")
    if dry:
        print("DRY-RUN: chưa ghi file nào.")
        return 0
    for file, items in edits.items():
        text = texts[file]
        for s, e, _old in sorted(items, reverse=True):
            text = text[:s] + expected + text[e:]
        atomic_write(root / file, text)
    # re-check
    rows2, _ = survey(root, expected)
    bad = sum(not r["ok"] for r in rows2)
    print(f"Đã ghi {len(edits)} file." if edits else "Không ghi file nào.")
    if not changelog[0]:
        print(f"LƯU Ý: {changelog[1]} (CHANGELOG không được script sửa; thêm mục thủ công)")
    if bad:
        print(f"FAILED — sau apply còn {bad} vị trí lệch")
        return 1
    return 0 if changelog[0] else 1


if __name__ == "__main__":
    sys.exit(run(sys.argv[1:]))
