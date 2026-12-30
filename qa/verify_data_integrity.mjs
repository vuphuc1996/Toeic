// Deterministic Data Tree & Manifest Integrity Verifier (Phase 6C.3.8.7 Workstream G)
// Separates physical data tree file count (92) from manifest integrity entry count (91)
// because data/manifest.json resides under data/** and is excluded from self-integrity.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const EXPECTED_DATA_TREE_FILE_COUNT = 92;
export const EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT = 91;
export const EXPECTED_MANIFEST_INTEGRITY_MATCH_COUNT = 91;
export const EXPECTED_DATA_TREE_SHA256 = '7c504d41f4e4128541ac176e91df65fe7fe67121fd6fe38e7c27e78d99030ae1';
export const EXPECTED_AUDIO_COUNT = 13;
export const EXPECTED_AUDIO_SHA256 = 'e332389dcda53c9f0e96f09ae988a3179cb6b1d469a62bafbc06ed3a140d92d1';

function toPosixRel(rootDir, absPath) {
  return path.relative(rootDir, absPath).split(path.sep).join('/');
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(fp));
    else if (ent.isFile()) out.push(fp);
  }
  return out;
}

function sha1File(fp) {
  return crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex');
}

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

// Reproduces: find <dir> -type f | LC_ALL=C sort | xargs sha256sum | sha256sum
// Each entry line is formatted identically to coreutils sha256sum (`<sha256>  <relPath>\n`).
export function computeAggregateTreeSha256(rootDir, subDir) {
  const absSubDir = path.join(rootDir, subDir);
  const relPaths = walkFiles(absSubDir)
    .map(fp => toPosixRel(rootDir, fp))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const lines = relPaths.map(rel => `${sha256File(path.join(rootDir, rel))}  ${rel}\n`);
  const digest = crypto.createHash('sha256').update(lines.join(''), 'utf8').digest('hex');
  return { count: relPaths.length, relPaths, sha256: digest };
}

// Extracts top-level keys inside `"integrity": { ... }` directly from raw JSON text
// so duplicate JSON property names are caught before JSON.parse collapses them.
export function findRawIntegrityDuplicateKeys(rawManifestText) {
  const idx = rawManifestText.indexOf('"integrity"');
  if (idx === -1) return { foundBlock: false, duplicates: [], keys: [] };
  const braceStart = rawManifestText.indexOf('{', idx);
  if (braceStart === -1) return { foundBlock: false, duplicates: [], keys: [] };

  let depth = 0;
  let inStr = false;
  let escape = false;
  let braceEnd = -1;
  for (let i = braceStart; i < rawManifestText.length; i++) {
    const ch = rawManifestText[i];
    if (inStr) {
      if (escape) escape = false;
      else if (ch === '\\') escape = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) { braceEnd = i; break; }
    }
  }
  if (braceEnd === -1) return { foundBlock: false, duplicates: [], keys: [] };

  const inner = rawManifestText.slice(braceStart + 1, braceEnd);
  const keys = [];
  const seen = new Set();
  const duplicates = [];
  // Match property keys at top level of the integrity object
  let curDepth = 0;
  inStr = false;
  escape = false;
  let strStart = -1;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (inStr) {
      if (escape) { escape = false; continue; }
      if (ch === '\\') { escape = true; continue; }
      if (ch === '"') {
        const val = inner.slice(strStart + 1, i);
        inStr = false;
        if (curDepth === 0) {
          let j = i + 1;
          while (j < inner.length && /\s/.test(inner[j])) j++;
          if (inner[j] === ':') {
            keys.push(val);
            if (seen.has(val)) duplicates.push(val);
            seen.add(val);
          }
        }
      }
      continue;
    }
    if (ch === '"') { inStr = true; strStart = i; continue; }
    if (ch === '{' || ch === '[') curDepth++;
    else if (ch === '}' || ch === ']') curDepth--;
  }
  return { foundBlock: true, duplicates, keys };
}

function makeFailure(detail) {
  return { ok: false, ...detail };
}

export function verifyDataIntegrity(options = {}) {
  const rootDir = path.resolve(options.rootDir || process.cwd());
  const expectedDataTreeCount = options.expectedDataTreeFileCount ?? EXPECTED_DATA_TREE_FILE_COUNT;
  const expectedManifestCount = options.expectedManifestIntegrityEntryCount ?? EXPECTED_MANIFEST_INTEGRITY_ENTRY_COUNT;
  const expectedManifestMatches = options.expectedManifestIntegrityMatchCount ?? EXPECTED_MANIFEST_INTEGRITY_MATCH_COUNT;
  const expectedDataSha = options.expectedDataTreeSha256 ?? EXPECTED_DATA_TREE_SHA256;
  const expectedAudioCount = options.expectedAudioCount ?? EXPECTED_AUDIO_COUNT;
  const expectedAudioSha = options.expectedAudioSha256 ?? EXPECTED_AUDIO_SHA256;

  // 1. Physical data/** scan & aggregate SHA-256
  const dataTree = computeAggregateTreeSha256(rootDir, 'data');
  if (dataTree.count !== expectedDataTreeCount) {
    return makeFailure({
      stage: 'DATA_TREE_FILE_COUNT_CHECK',
      failedVariable: 'DATA_TREE_FILE_COUNT',
      actualValue: dataTree.count,
      expectedValue: expectedDataTreeCount,
      failedPath: 'data/**',
      failedManifestEntry: null,
      failedHash: dataTree.sha256,
      message: `DATA_TREE_FILE_COUNT mismatch: actual=${dataTree.count}, expected=${expectedDataTreeCount}`
    });
  }

  if (dataTree.sha256 !== expectedDataSha) {
    return makeFailure({
      stage: 'DATA_TREE_SHA256_CHECK',
      failedVariable: 'DATA_TREE_SHA256',
      actualValue: dataTree.sha256,
      expectedValue: expectedDataSha,
      failedPath: 'data/**',
      failedManifestEntry: null,
      failedHash: dataTree.sha256,
      message: `DATA_TREE_SHA256 mismatch: actual=${dataTree.sha256}, expected=${expectedDataSha}`
    });
  }

  // 2. Parse manifest & check raw duplicate keys
  const manifestRel = 'data/manifest.json';
  const manifestAbs = path.join(rootDir, manifestRel);
  if (!fs.existsSync(manifestAbs)) {
    return makeFailure({
      stage: 'MANIFEST_READ',
      failedVariable: 'MANIFEST_FILE',
      actualValue: 'MISSING',
      expectedValue: manifestRel,
      failedPath: manifestRel,
      failedManifestEntry: null,
      failedHash: null,
      message: `Missing manifest file: ${manifestRel}`
    });
  }

  const rawManifest = fs.readFileSync(manifestAbs, 'utf8');
  const rawScan = findRawIntegrityDuplicateKeys(rawManifest);
  if (rawScan.duplicates.length > 0) {
    return makeFailure({
      stage: 'MANIFEST_DUPLICATE_KEY_CHECK',
      failedVariable: 'MANIFEST_DUPLICATE_PATHS',
      actualValue: rawScan.duplicates,
      expectedValue: [],
      failedPath: rawScan.duplicates[0],
      failedManifestEntry: rawScan.duplicates[0],
      failedHash: null,
      message: `Duplicate manifest integrity path(s): ${rawScan.duplicates.join(', ')}`
    });
  }

  const manifest = JSON.parse(rawManifest);
  const integrity = manifest.integrity;
  if (!integrity || typeof integrity !== 'object' || Array.isArray(integrity)) {
    return makeFailure({
      stage: 'MANIFEST_SCHEMA_CHECK',
      failedVariable: 'MANIFEST_INTEGRITY_MAP',
      actualValue: typeof integrity,
      expectedValue: 'object',
      failedPath: manifestRel,
      failedManifestEntry: null,
      failedHash: null,
      message: 'Manifest integrity field must be a non-null object map'
    });
  }

  // 3. Explicitly verify data/manifest.json is NOT in its own integrity map
  if (Object.hasOwn(integrity, manifestRel)) {
    return makeFailure({
      stage: 'MANIFEST_SELF_EXCLUSION_CHECK',
      failedVariable: 'MANIFEST_SELF_REFERENCE',
      actualValue: manifestRel,
      expectedValue: 'EXCLUDED',
      failedPath: manifestRel,
      failedManifestEntry: manifestRel,
      failedHash: integrity[manifestRel],
      message: 'data/manifest.json must be excluded from its own integrity entries'
    });
  }

  const entries = Object.entries(integrity);
  if (entries.length !== expectedManifestCount) {
    return makeFailure({
      stage: 'MANIFEST_INTEGRITY_ENTRY_COUNT_CHECK',
      failedVariable: 'MANIFEST_INTEGRITY_ENTRY_COUNT',
      actualValue: entries.length,
      expectedValue: expectedManifestCount,
      failedPath: manifestRel,
      failedManifestEntry: null,
      failedHash: null,
      message: `MANIFEST_INTEGRITY_ENTRY_COUNT mismatch: actual=${entries.length}, expected=${expectedManifestCount}`
    });
  }

  // 4. Verify every manifest entry exists & matches its SHA-1 hash, and detect unexpected non-manifest data files
  const manifestSet = new Set(entries.map(([k]) => k));
  const nonManifestFiles = dataTree.relPaths.filter(rel => rel !== manifestRel && !manifestSet.has(rel));
  if (nonManifestFiles.length > 0) {
    return makeFailure({
      stage: 'UNEXPECTED_NON_MANIFEST_DATA_FILES_CHECK',
      failedVariable: 'UNEXPECTED_DATA_FILES',
      actualValue: nonManifestFiles,
      expectedValue: [],
      failedPath: nonManifestFiles[0],
      failedManifestEntry: null,
      failedHash: null,
      message: `Unexpected non-manifest file(s) under data/**: ${nonManifestFiles.join(', ')}`
    });
  }

  let matchCount = 0;
  for (const [relPath, expectedSha1] of entries) {
    const absFile = path.join(rootDir, relPath);
    if (!fs.existsSync(absFile) || !fs.statSync(absFile).isFile()) {
      return makeFailure({
        stage: 'MANIFEST_ENTRY_EXISTENCE_CHECK',
        failedVariable: 'MISSING_MANIFEST_FILE',
        actualValue: 'MISSING',
        expectedValue: relPath,
        failedPath: relPath,
        failedManifestEntry: relPath,
        failedHash: null,
        message: `Missing manifest-referenced file: ${relPath}`
      });
    }
    const actualSha1 = sha1File(absFile);
    if (actualSha1 !== expectedSha1) {
      return makeFailure({
        stage: 'MANIFEST_ENTRY_HASH_CHECK',
        failedVariable: 'MANIFEST_ENTRY_SHA1',
        actualValue: actualSha1,
        expectedValue: expectedSha1,
        failedPath: relPath,
        failedManifestEntry: relPath,
        failedHash: actualSha1,
        message: `Hash mismatch for ${relPath}: actual=${actualSha1}, expected=${expectedSha1}`
      });
    }
    matchCount++;
  }

  if (matchCount !== expectedManifestMatches) {
    return makeFailure({
      stage: 'MANIFEST_INTEGRITY_MATCH_COUNT_CHECK',
      failedVariable: 'MANIFEST_INTEGRITY_MATCH_COUNT',
      actualValue: matchCount,
      expectedValue: expectedManifestMatches,
      failedPath: manifestRel,
      failedManifestEntry: null,
      failedHash: null,
      message: `MANIFEST_INTEGRITY_MATCH_COUNT mismatch: actual=${matchCount}, expected=${expectedManifestMatches}`
    });
  }

  // 5. Listening audio check (13 files & aggregate SHA-256)
  const audioTree = computeAggregateTreeSha256(rootDir, 'assets/listening');
  if (audioTree.count !== expectedAudioCount) {
    return makeFailure({
      stage: 'AUDIO_COUNT_CHECK',
      failedVariable: 'AUDIO_COUNT',
      actualValue: audioTree.count,
      expectedValue: expectedAudioCount,
      failedPath: 'assets/listening/**',
      failedManifestEntry: null,
      failedHash: audioTree.sha256,
      message: `AUDIO_COUNT mismatch: actual=${audioTree.count}, expected=${expectedAudioCount}`
    });
  }
  if (audioTree.sha256 !== expectedAudioSha) {
    return makeFailure({
      stage: 'AUDIO_SHA256_CHECK',
      failedVariable: 'AUDIO_SHA256',
      actualValue: audioTree.sha256,
      expectedValue: expectedAudioSha,
      failedPath: 'assets/listening/**',
      failedManifestEntry: null,
      failedHash: audioTree.sha256,
      message: `AUDIO_SHA256 mismatch: actual=${audioTree.sha256}, expected=${expectedAudioSha}`
    });
  }

  return {
    ok: true,
    rootDir,
    DATA_TREE_FILE_COUNT: dataTree.count,
    DATA_TREE_SHA256: dataTree.sha256,
    MANIFEST_INTEGRITY_ENTRY_COUNT: entries.length,
    MANIFEST_INTEGRITY_MATCH_COUNT: matchCount,
    MANIFEST_SELF_EXCLUDED: true,
    AUDIO_COUNT: audioTree.count,
    AUDIO_SHA256: audioTree.sha256
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let rootDir = process.cwd();
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--root' && args[i + 1]) rootDir = args[++i];
  }
  const result = verifyDataIntegrity({ rootDir });
  if (!result.ok) {
    console.error('DATA_INTEGRITY_FAILED', JSON.stringify(result, null, 2));
    process.exit(1);
  }
  console.log(`DATA: count=${result.DATA_TREE_FILE_COUNT} sha256=${result.DATA_TREE_SHA256}`);
  console.log(`MANIFEST: entries=${result.MANIFEST_INTEGRITY_ENTRY_COUNT} matches=${result.MANIFEST_INTEGRITY_MATCH_COUNT} self_excluded=${result.MANIFEST_SELF_EXCLUDED}`);
  console.log(`AUDIO: count=${result.AUDIO_COUNT} sha256=${result.AUDIO_SHA256}`);
}
