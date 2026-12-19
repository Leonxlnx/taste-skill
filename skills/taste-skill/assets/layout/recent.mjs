// The recent deals shared between projects on this machine, so two sites built one after the other (or a minute apart,
// in two folders) do not start from the same deal: palettes, type pairings, hero templates, booking-bar places, the big
// moment (a scene or a kit section), the library's section patterns, the nav, footer and close parts and the page's move (its id, a
// short hash of the client's name and its axis's figures: clock|4a58e422|18:00>21:00, never a word of the brief). The deal keeps the recent ones behind fresh
// ones while others fit. On by default, in one small file in the skill's own state folder,
// <skill>/.taste-skill/recent.json: ids only, never a project's name, path or words. TASTE_SKILL_RECENT=<file> or
// --recent <file> names another file (--recent wins); --no-recent or TASTE_SKILL_RECENT=off turns it off (a script this
// one starts inherits the setting). When the file cannot be written the deal goes on without it, silently. The folder's
// own history (--history, .taste-skill/history.json) works without it.
import '../../scripts/lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFile, ensureDir, lockDir } from '../../scripts/lib/files.mjs';

const argv = process.argv;
// the skill's own state folder: <skill>/.taste-skill (the installer links the skill, so it stays across updates)
export const DEFAULT_RECENT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '.taste-skill', 'recent.json');
// the file a run reads and writes: --recent <file>, else TASTE_SKILL_RECENT, else the default; null when off
export function recentPath(args = process.argv, env = process.env) {
  const at = args.indexOf('--recent');
  const named = at >= 0 && args[at + 1] && !args[at + 1].startsWith('--') ? args[at + 1] : null;
  const setting = named || env.TASTE_SKILL_RECENT || null;
  if (setting === 'off' || args.includes('--no-recent')) return null;
  return path.resolve(setting || DEFAULT_RECENT);
}
// read at each use, so a caller that sets TASTE_SKILL_RECENT after importing this file is followed
const current = () => recentPath();
// a script this one starts (start.mjs plan runs deal.mjs, moments.mjs and photos.mjs) keeps the file named here, or none
{ const at = argv.indexOf('--recent'); if (at >= 0 && argv[at + 1] && !argv[at + 1].startsWith('--')) process.env.TASTE_SKILL_RECENT = path.resolve(argv[at + 1]); }
if (argv.includes('--no-recent')) process.env.TASTE_SKILL_RECENT = 'off';
// how many of each the deal keeps behind fresh ones: a page deals one palette, pairing, hero, big moment and booking
// place, and up to six section patterns
const limits = { palettes: 12, types: 6, heroes: 6, bookPlaces: 2, bigs: 6, patterns: 18, navs: 6, footers: 6, closes: 6, pictures: 3, architectures: 3, moves: 6 };

function read(file = current()) {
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
export const recentFile = () => current();

// choices: { key: id or [ids] }; recorded at deal time under the lock, so two builds planned a minute apart see each other
export function recordIds(choices) {
  const file = current();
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
    const state = read(file);
    for (const [key, id] of Object.entries(choices)) {
      const add = [].concat(id).filter((x) => typeof x === 'string' && x);
      if (limits[key] && add.length) state[key] = [...ids(state, key), ...add].slice(-limits[key]);
    }
    // a new file beside it, renamed over it; never through a link (lib/files.mjs)
    writeFile(file, JSON.stringify(state) + '\n');
  } catch (err) { if (process.env.TASTE_SKILL_RECENT_DEBUG) console.error('recent deals: ' + err.message); /* the deal goes on without it */ }
  finally { if (held) { try { fs.rmdirSync(lock); } catch { /* gone */ } } }
}
