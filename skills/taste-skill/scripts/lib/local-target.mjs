// Resolve a local page target that may carry a query string or fragment
// (e.g. "index.html?demo", "site/?demo#app", or "file:///path/index.html?demo#app").
// Preserves literal filenames that contain "?" or "#" when that exact file exists on disk,
// and handles Windows extended-length paths ("\\?\C:\...") without splitting on the prefix.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function resolveLocalTarget(raw, baseDir = process.cwd()) {
  const input = String(raw);
  if (/^file:/i.test(input)) {
    const u = new URL(input);
    return { file: path.resolve(fileURLToPath(u)), suffix: u.search + u.hash };
  }

  const exact = path.resolve(baseDir, input);
  if (fs.existsSync(exact)) return { file: exact, suffix: '' };

  // Skip a Windows extended-length prefix (\\?\ or //?/) before scanning for ? or #.
  const start = /^[\\/]{2}\?[\\/]/.test(input) ? 4 : 0;
  let firstCandidate = null;
  for (let i = start; i < input.length; i++) {
    const ch = input[i];
    if (ch !== '?' && ch !== '#') continue;
    const rawPath = input.slice(0, i);
    if (!rawPath) break;
    const candidate = path.resolve(baseDir, rawPath);
    const suffix = input.slice(i);
    if (!firstCandidate) firstCandidate = { file: candidate, suffix };
    if (fs.existsSync(candidate)) return { file: candidate, suffix };
  }

  return firstCandidate || { file: exact, suffix: '' };
}

export function localTargetUrl(port, root, file, suffix = '', { dirSlash = false } = {}) {
  const rel = path.relative(root, file);
  const encodedPath = rel ? rel.split(path.sep).map(encodeURIComponent).join('/') : '';
  const trailing = dirSlash && encodedPath ? '/' : '';
  const base = `http://127.0.0.1:${port}/${encodedPath}${trailing}`;
  if (!suffix || (suffix[0] !== '?' && suffix[0] !== '#')) return base;
  try {
    return new URL(suffix, base).href;
  } catch {
    return base + suffix;
  }
}
