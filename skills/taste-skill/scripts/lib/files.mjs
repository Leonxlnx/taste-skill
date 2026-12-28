// taste-skill lib/files.mjs - every file the skill writes goes through this file (SECURITY.md, "What it writes").
//
// A write never follows a symbolic link or a Windows junction, so a link committed in a project (at report.json,
// .taste-skill, shots/ or the output folder itself) can never make a script write outside it:
//   - a folder is made one level at a time with a plain (non-recursive) mkdir, and every level that already exists
//     below the anchor is looked at with lstat: a link or a file where a folder should be is refused;
//   - the folder's real path, taken from the anchor's real path, must be the path as written (no link on the way);
//   - the file itself must not be a link (lstat); it is written to a new temporary file in the same folder (opened with
//     "wx": created, never followed, never an existing file) and renamed over the name, so a link put there meanwhile
//     is replaced, never written through.
// The anchor is the folder the path is checked from: the current folder (the project), the OS temp folder,
// $TASTE_SKILL_TMP or a folder a script names with trustRoot (the page's own folder, the session's folder),
// whichever holds the path (the deepest); a path outside all of them is one the user named, and is checked from its
// deepest folder that already exists (the levels made here, and the file).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// $TASTE_SKILL_TMP names the scratch folder (Chrome profiles, temp files): made here, on the first import, when it does
// not exist yet, so no script stops on a missing one (fix-31; r14: GATE: ERROR twice when the folder was not made first).
// Every script that reads it imports this module (tests/gate-flow.mjs holds them to it).
if (process.env.TASTE_SKILL_TMP) { try { fs.mkdirSync(path.resolve(process.env.TASTE_SKILL_TMP), { recursive: true }); } catch { /* a write there says why */ } }

const WIN = process.platform === 'win32';
const same = (a, b) => (WIN ? a.toLowerCase() === b.toLowerCase() : a === b);
const realOf = (p) => { try { return fs.realpathSync.native(p); } catch { return null; } };
const rel = (from, to) => path.relative(from, to);
const isInside = (p, dir) => { const r = rel(dir, p); return r === '' || (r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r)); };
const wait = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

export class LinkError extends Error {
  constructor(p, what) { super(`refusing to write through ${what}: ${p}`); this.code = 'ELINK'; this.path = p; }
}

const trusted = [];
// a folder the following writes are checked from as well (the page's folder, the hook's project folder)
export function trustRoot(dir) { if (dir) trusted.push(path.resolve(dir)); }
function anchors(extra = []) {
  const list = [process.cwd(), os.tmpdir(), process.env.TASTE_SKILL_TMP, ...trusted, ...extra].filter((x) => typeof x === 'string' && x);
  return [...new Set(list.map((x) => path.resolve(x)))];
}
// the anchor of an absolute path: the deepest of the anchors holding it, else its deepest folder that exists
function anchorOf(abs, extra) {
  const held = anchors(extra).filter((a) => isInside(abs, a)).sort((a, b) => b.length - a.length);
  if (held.length) return held[0];
  let d = path.dirname(abs);
  while (!lstatOrNull(d)) { const up = path.dirname(d); if (up === d) break; d = up; }
  return d;
}
function lstatOrNull(p) { try { return fs.lstatSync(p); } catch (e) { if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return null; throw e; } }

// the folder, made level by level from its anchor, with no link on the way. Returns its absolute path.
export function ensureDir(dir, { roots = [] } = {}) {
  const abs = path.resolve(dir);
  const anchor = anchorOf(path.join(abs, 'x'), roots);
  const steps = rel(anchor, abs).split(path.sep).filter(Boolean);
  let at = anchor;
  for (const name of steps) {
    at = path.join(at, name);
    let st = lstatOrNull(at);
    if (!st) {
      try { fs.mkdirSync(at); } catch (e) { if (e.code !== 'EEXIST') throw e; }
      st = lstatOrNull(at);
    }
    if (!st) throw new Error(`could not make the folder ${at}`);
    if (st.isSymbolicLink()) throw new LinkError(at, 'a link');
    if (!st.isDirectory()) throw new Error(`not a folder: ${at}`);
  }
  // no link anywhere below the anchor: the real path is the anchor's real path and the same names
  const ra = realOf(anchor), rd = realOf(abs);
  if (ra && rd && !same(rel(ra, rd), rel(anchor, abs))) throw new LinkError(abs, 'a linked folder');
  return abs;
}

function checkTarget(abs) {
  const st = lstatOrNull(abs);
  if (!st) return;
  if (st.isSymbolicLink()) throw new LinkError(abs, 'a link');
  if (!st.isFile()) throw new Error(`not a file: ${abs}`);
}
const tmpName = (abs) => path.join(path.dirname(abs), `.${path.basename(abs)}.${process.pid}.${Math.random().toString(36).slice(2, 10)}.tmp`);
function renameOver(from, to) {
  for (let i = 0; ; i++) {
    try { fs.renameSync(from, to); return; } catch (e) {
      // Windows: a reader holding the file for a moment
      if (i < 20 && /^(EPERM|EBUSY|EACCES)$/.test(e.code || '')) { wait(50); continue; }
      throw e;
    }
  }
}

// write data to file (string or Buffer); options: encoding, mode, roots (more anchors)
export function writeFile(file, data, options = {}) {
  const abs = path.resolve(String(file));
  ensureDir(path.dirname(abs), options);
  checkTarget(abs);
  const tmp = tmpName(abs);
  fs.writeFileSync(tmp, data, { flag: 'wx', ...(options.encoding ? { encoding: options.encoding } : {}), ...(options.mode ? { mode: options.mode } : {}) });
  try { renameOver(tmp, abs); } catch (e) {
    try { fs.rmSync(tmp, { force: true }); } catch { /* left */ }
    throw e;
  }
  return abs;
}
export const writeJson = (file, value, indent = 1, options = {}) => writeFile(file, JSON.stringify(value, null, indent) + '\n', options);
// a file that must be new: "wx" never follows a link at the name and never replaces a file (EEXIST)
export function writeNew(file, data, options = {}) {
  const abs = path.resolve(String(file));
  ensureDir(path.dirname(abs), options);
  fs.writeFileSync(abs, data, { flag: 'wx' });
  return abs;
}
// a copy of a file (the source is read as it is; only the destination is checked)
export const copyFile = (from, to, options = {}) => writeFile(to, fs.readFileSync(from), options);
// a rename inside a checked folder: never through a link at either name
export function moveFile(from, to, options = {}) {
  const a = path.resolve(from), b = path.resolve(to);
  ensureDir(path.dirname(a), options); ensureDir(path.dirname(b), options);
  const st = lstatOrNull(a);
  if (st && st.isSymbolicLink()) throw new LinkError(a, 'a link');
  checkTarget(b);
  renameOver(a, b);
  return b;
}
// a lock: a new folder at the name (a plain mkdir: EEXIST when it is there, never made through a link at the name)
export function lockDir(dir, options = {}) {
  const abs = path.resolve(dir);
  ensureDir(path.dirname(abs), options);
  fs.mkdirSync(abs);
  return abs;
}
// keep a file's times after a write (gate.json's trace entry keeps the build's own last change); never through a link
export function keepTimes(file, atime, mtime) {
  const st = lstatOrNull(file);
  if (st && !st.isSymbolicLink()) fs.utimesSync(file, atime, mtime);
}
// a new folder of its own in the OS temp folder ($TASTE_SKILL_TMP when set), for a program that must write a file
// (ffmpeg's WebP): mkdtemp makes a folder that did not exist, with a random name, so nothing put there before is used
export function makeTempDir(prefix) {
  const base = ensureDir(process.env.TASTE_SKILL_TMP || os.tmpdir());
  return fs.mkdtempSync(path.join(base, String(prefix).replace(/[^\w.-]/g, '')));
}
