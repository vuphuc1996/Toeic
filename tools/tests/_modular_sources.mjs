import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');

export function readRepo(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

export function listRepoFiles(dirRel, ext = '.js') {
  const results = [];
  function walk(absDir, relPrefix) {
    const abs = path.join(ROOT, relPrefix);
    if (!fs.existsSync(abs)) return;
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const nextRel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(path.join(abs, entry.name), nextRel);
      else if (!ext || entry.name.endsWith(ext)) results.push(nextRel);
    }
  }
  walk(path.join(ROOT, dirRel), dirRel);
  return results.sort();
}

export function readAllJs({ includeSw = false } = {}) {
  const files = listRepoFiles('assets/js', '.js');
  if (includeSw && fs.existsSync(path.join(ROOT, 'sw.js'))) files.push('sw.js');
  return files.map(file => `/* FILE: ${file} */\n${readRepo(file)}`).join('\n');
}

export function readAllCss() {
  const order = [
    'assets/css/tokens.css',
    'assets/css/layout.css',
    'assets/css/components.css',
    'assets/css/modules.css',
    'assets/css/app.css'
  ];
  return order
    .filter(file => fs.existsSync(path.join(ROOT, file)))
    .map(file => `/* FILE: ${file} */\n${readRepo(file)}`)
    .join('\n');
}

export function stripModuleSyntax(code = '') {
  return String(code)
    .replace(/^\s*import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+\{[\s\S]*?\}\s+from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+\{[^}]*\};?\s*$/gm, '')
    .replace(/^\s*export\s+default\s+/gm, '')
    .replace(/^\s*export\s+(?=(?:async\s+)?function\b|const\b|let\b|var\b|class\b)/gm, '');
}
