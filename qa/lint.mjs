// Static lint suite for TOEIC Dictionary (zero external dependencies; preserves bun.lock).
// Checks: syntax (node --check), relative ES module import resolution, forbidden debug/unsafe patterns,
// JSON validity of app/data manifests, and duplicate top-level action names in screens.js.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const errors = [];
const warnings = [];

function walk(dir, pred) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'dist') continue;
    const fp = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(fp, pred));
    else if (pred(fp)) out.push(fp);
  }
  return out;
}

const runtimeJs = [
  path.join(ROOT, 'server.mjs'),
  path.join(ROOT, 'sw.js'),
  ...walk(path.join(ROOT, 'assets', 'js'), f => f.endsWith('.js'))
].filter(f => fs.existsSync(f));

const qaJs = walk(path.join(ROOT, 'qa'), f => f.endsWith('.mjs'));

// 1. Syntax check on all runtime JS + QA .mjs files
for (const fp of [...runtimeJs, ...qaJs]) {
  try {
    execFileSync(process.execPath, ['--check', fp], { stdio: 'pipe' });
  } catch (e) {
    errors.push(`[syntax] ${path.relative(ROOT, fp)}: ${String(e.stderr || e.message).trim()}`);
  }
}

// 2. Relative ES import resolution + unsafe/debug checks in runtime JS
const importRe = /\b(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"](\.[^'"]+)['"]/g;
const dynImportRe = /\bimport\s*\(\s*['"](\.[^'"]+)['"]\s*\)/g;
const badPatterns = [
  { name: 'debugger-stmt', re: /(^|[^.\w])debugger\s*;?/ },
  { name: 'window-alert', re: /(^|[^.\w$])(?:window\.)?(?:alert|confirm|prompt)\s*\(/ },
  { name: 'eval-call', re: /(^|[^.\w$])eval\s*\(/ },
  { name: 'new-function', re: /\bnew\s+Function\s*\(/ },
  { name: 'conflict-marker', re: /^(?:<{7}|={7}|>{7})\s/ }
];

for (const fp of runtimeJs) {
  const rel = path.relative(ROOT, fp);
  const src = fs.readFileSync(fp, 'utf8');
  const lines = src.split(/\r?\n/);

  // Relative import existence check
  for (const re of [importRe, dynImportRe]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(src)) !== null) {
      const spec = m[1].split('?')[0];
      const resolved = path.resolve(path.dirname(fp), spec);
      if (!fs.existsSync(resolved)) {
        errors.push(`[broken-import] ${rel}: '${m[1]}' does not exist`);
      }
    }
  }

  // Line-level unsafe/debug pattern scan (skip pure single-line comments)
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//')) return;
    for (const pat of badPatterns) {
      if (pat.re.test(line)) {
        // Ignore regex literal lines like /alert/
        if (pat.name === 'window-alert' && /\/[^/]*alert[^/]*\//.test(line)) continue;
        errors.push(`[${pat.name}] ${rel}:${idx + 1}: ${trimmed.slice(0, 120)}`);
      }
    }
  });
}

// 3. Check duplicate top-level keys inside actions = { ... } in assets/js/modules/screens.js
const screensPath = path.join(ROOT, 'assets', 'js', 'modules', 'screens.js');
if (fs.existsSync(screensPath)) {
  const src = fs.readFileSync(screensPath, 'utf8');
  const m = src.match(/const actions\s*=\s*\{([\s\S]*?)\n\};/);
  if (m) {
    const body = m[1];
    let depth = 0;
    let inStr = null;
    const seen = new Set();
    for (let i = 0; i < body.length; i++) {
      const ch = body[i];
      const prev = body[i - 1];
      if (inStr) {
        if (ch === inStr && prev !== '\\') inStr = null;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') {
        inStr = ch;
        continue;
      }
      if (ch === '/' && body[i + 1] === '/') {
        while (i < body.length && body[i] !== '\n') i++;
        continue;
      }
      if (ch === '{') { depth++; continue; }
      if (ch === '}') { depth = Math.max(0, depth - 1); continue; }
      if (depth === 0 && (i === 0 || /[\s,]/.test(prev))) {
        const rest = body.slice(i);
        const km = rest.match(/^(?:async\s+)?([a-zA-Z_][\w]*)\s*\(/);
        if (km) {
          const k = km[1];
          if (seen.has(k)) errors.push(`[dup-action] screens.js: duplicate action '${k}'`);
          seen.add(k);
          i += km[0].length - 1;
        }
      }
    }
  }
}

// 4. Validate core JSON files parse cleanly
const coreJson = [
  'package.json',
  'manifest.webmanifest',
  'data/manifest.json',
  'data/categories.json',
  'docs/reports/CHANGE_MANIFEST.json'
];
for (const rel of coreJson) {
  const fp = path.join(ROOT, rel);
  if (!fs.existsSync(fp)) continue;
  try {
    JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch (e) {
    errors.push(`[invalid-json] ${rel}: ${e.message}`);
  }
}

// 5. Verify Service Worker CACHE_VERSION is declared once
const swPath = path.join(ROOT, 'sw.js');
if (fs.existsSync(swPath)) {
  const swSrc = fs.readFileSync(swPath, 'utf8');
  const matches = swSrc.match(/const CACHE_VERSION\s*=\s*['"][^'"]+['"]/g) || [];
  if (matches.length !== 1) errors.push(`[sw-version] sw.js: expected 1 CACHE_VERSION declaration, found ${matches.length}`);
}

const summary = {
  runtimeFilesChecked: runtimeJs.length,
  qaFilesChecked: qaJs.length,
  coreJsonChecked: coreJson.length,
  warnings: warnings.length,
  errors: errors.length
};

if (warnings.length) {
  console.warn('LINT_WARNINGS:', warnings.slice(0, 10));
}
if (errors.length) {
  console.error('LINT_FAILED:', JSON.stringify(summary, null, 2));
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}
console.log('LINT_PASS', JSON.stringify(summary));
