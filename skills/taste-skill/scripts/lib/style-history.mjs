// Optional, local and bounded. A fresh copy of the skill can still avoid the
// previous project's direction. Keep only style, position, lead, size bucket, color role, font, weight and display IDs.
import './help.mjs';
import { lstatSync, readFileSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ensureDir, lockDir, writeJson } from './files.mjs';

const format = 'taste-style-1';
const sleep = n => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, n);
const stat = name => lstatSync(name, { throwIfNoEntry: false });
const fresh = () => ({ format, sites: [], dashboards: [] });

function load(file, valid) {
  const info = stat(file);
  if (!info) return fresh();
  if (!info.isFile() || info.size > 4096) throw Error();
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (data?.format !== format) throw Error();
  const result = fresh();
  for (const key of ['sites', 'dashboards']) {
    if (!Array.isArray(data[key])) throw Error();
    result[key] = data[key].slice(-10).filter(item => item && valid(item, key))
      .map(({ id, font, weight, display, position, lead, paint, bin }) => ({ id, ...(display && { display }), ...(bin && { bin }), ...(paint && { paint }), ...(lead && { lead }), ...(font && { font }), ...(weight && { weight }), ...(position && { position }) }));
  }
  return result;
}

// A read for the shortlist never reserves a style. Serialize read + draw + save,
// including across different projects. Contended or read-only caches are optional.
export function withHistory({ enabled, write, valid }, draw) {
  if (!enabled || process.env.TASTE_SKILL_RECENT === 'off') return draw(fresh());
  const uid = process.getuid?.();
  const dir = join(process.env.TASTE_SKILL_TMP || tmpdir(), 'taste-styles-26-' + (uid ?? 'local'));
  const file = join(dir, 'recent.json');
  const lock = join(dir, 'draw.lock');
  let held = false, history, available = false;
  try {
    try {
      if (write) ensureDir(dir);
      const info = stat(dir);
      if (info) {
        if (!info.isDirectory() || (uid !== undefined && info.uid !== uid)) throw Error();
        if (write) {
          for (let i = 0; i < 80; i++) {
            try { lockDir(lock); held = true; break; }
            catch (err) {
              if (err.code !== 'EEXIST') throw err;
              const old = stat(lock);
              if (old && !old.isDirectory()) throw Error();
              if (old && Date.now() - old.mtimeMs > 60000) {
                try { rmdirSync(lock); } catch { /* another process first */ }
              }
              sleep(10);
            }
          }
          if (!held) throw Error();
        }
        history = load(file, valid);
      }
      available = true;
    } catch { /* never follow or replace a foreign cache */ }
    const result = draw(history || fresh());
    if (available && write && held) {
      try { writeJson(file, history, 0, { mode: 0o600 }); }
      catch { available = false; }
    }
    if (!available) console.error('style: recent choices unavailable. The draw is local to this run.');
    return result;
  } finally {
    if (held) { try { rmdirSync(lock); } catch { /* stale lock expires */ } }
  }
}
