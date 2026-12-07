// The recent palette, type and hero ids shared between projects, so two sites built one after the other on this
// machine do not start from the same deal. Off by default: nothing is read or written outside the project unless the
// user names the file, with TASTE_SKILL_RECENT=<file> or --recent <file> (--recent wins; "off" or --no-recent turns it
// off). The folder's own history (--history, .taste-skill/history.json) works without it.
import '../../scripts/lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { writeFile, ensureDir, lockDir } from '../../scripts/lib/files.mjs';

const argv = process.argv;
const flagAt = argv.indexOf('--recent');
const named = flagAt >= 0 && argv[flagAt + 1] && !argv[flagAt + 1].startsWith('--') ? argv[flagAt + 1] : null;
const setting = named || process.env.TASTE_SKILL_RECENT || null;
const file = !setting || setting === 'off' || argv.includes('--no-recent') ? null : path.resolve(setting);
// a script this one starts (start.mjs plan runs photos.mjs) keeps the same file
if (file && named) process.env.TASTE_SKILL_RECENT = file;
const limits = { palettes: 12, types: 6, heroes: 6, bookPlaces: 2 };

function read() {
  if (file) try { return JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch { /* first deal */ }
  return {};
}
function ids(state, key) {
  const value = state[key];
  // Earlier files grouped palette IDs by trade.
  const list = Array.isArray(value) ? value : Object.values(value || {}).flat();
  return list.filter(id => typeof id === 'string').slice(-limits[key]);
}
export const recentIds = key => ids(read(), key);
export const recentFile = () => file;

export function recordIds(choices) {
  if (!file || argv.includes('--no-record')) return;
  const lock = file + '.lock';
  let held = false;
  try {
    ensureDir(path.dirname(file));
    for (let i = 0; i < 100; i++) {
      // a lock folder made fresh (mkdir never follows a link at its name)
      try { lockDir(lock); held = true; break; } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        try { if (Date.now() - fs.lstatSync(lock).mtimeMs > 60000) fs.rmdirSync(lock); } catch {}
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
      }
    }
    if (!held) return;
    const state = read();
    for (const [key,id] of Object.entries(choices)) if (limits[key] && id) state[key] = [...ids(state,key),id].slice(-limits[key]);
    // a new file beside it, renamed over it; never through a link (lib/files.mjs)
    writeFile(file, JSON.stringify(state) + '\n');
  } catch (err) { console.error('recent deals: ' + err.message); }
  finally { if (held) { try { fs.rmdirSync(lock); } catch { /* gone */ } } }
}
