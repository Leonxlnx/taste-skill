#!/usr/bin/env node
/*
  taste-skill studied-import.mjs - copy the lab's studied moves and generic forms into the skill's library, run by the
  maintainers when the lab's study changes, never by a builder. It reads two draft files and writes two library files:

    <draft>/studied-moves.json  ->  library/studied-moves.json   (moves: id, area, level, fits, needs, what, why,
                                                                   mechanics, rebuild, seen)
    <draft>/generic.json        ->  library/generic.json         (forms: id, form, share, sites, keywords, pattern,
                                                                   alternatives)

  node scripts/studied-import.mjs --from <draft folder> --sites <the lab's card list, sites.json> [--check]

  The skill never ships an address or a studied site's name. Every text field is read for an address (http, www., a
  domain) and for each name on the card list (its "title" field). A name that is also a plain word (Calm, Column,
  Motion) counts only where it stands capitalised inside a sentence; a name the skill already prints (a framework it
  builds in) counts as a tool, never a site. A move that names a site or holds an address is left out, and so is every
  generic form's alternative that points to it; a generic form that does is left out whole. Each one left out is
  printed. --check writes nothing and exits 1 when anything would be left out.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeJson } from './lib/files.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.join(here, '..');
const argv = process.argv.slice(2);
const opt = k => { const i = argv.indexOf('--' + k); return i < 0 ? undefined : argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true; };
const die = msg => { console.error('studied-import: ' + msg); process.exit(2); };

const from = opt('from'), sitesFile = opt('sites');
if (typeof from !== 'string' || typeof sitesFile !== 'string') die('needs --from <draft folder> and --sites <sites.json>');
const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { die('cannot read ' + f + ': ' + e.message); } };
const movesIn = read(path.join(from, 'studied-moves.json'));
const genericIn = read(path.join(from, 'generic.json'));
const cards = read(sitesFile);
const names = [...new Set((Array.isArray(cards) ? cards : cards.sites || []).map(c => String(c.title || c.name || '').trim()).filter(n => n.length >= 2))];
if (!names.length) die(sitesFile + ' lists no site names');
if (!Array.isArray(movesIn.moves) || !Array.isArray(genericIn.forms)) die('the drafts need a "moves" and a "forms" list');

// what the skill already prints: a name found there is a tool the skill builds with (a framework), not a studied site
const shipped = [path.join(SKILL, 'SKILL.md'), ...fs.readdirSync(path.join(SKILL, 'references')).filter(f => f.endsWith('.md')).map(f => path.join(SKILL, 'references', f))]
  .map(f => fs.readFileSync(f, 'utf8')).join('\n');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const whole = (n, flags) => new RegExp('(?<![\\p{L}\\d])' + esc(n) + '(?![\\p{L}\\d])', flags);
const allText = JSON.stringify(movesIn) + JSON.stringify(genericIn);
// a capitalised word at the start of a sentence, a field, a table cell or a "Label:" is a plain word there
const atStart = (text, i) => i === 0 || /(?:[.!?:;|#*]\s*|["'(\[]\s*|\n\s*|^\s+)$/.test(text.slice(Math.max(0, i - 4), i));
const midSentence = (text, re) => [...text.matchAll(re)].some(m => !atStart(text, m.index));
const rules = names.map(n => {
  const plainWord = /^[A-Za-z]+$/.test(n) && whole(n.toLowerCase(), 'u').test(allText);
  const tool = midSentence(shipped, whole(n, 'gu'));
  return { n, cs: whole(n, 'gu'), ci: whole(n, 'giu'), plainWord, tool };
});
const ADDRESS = /https?:\/\/|\bwww\.[a-z]|\b[a-z0-9-]+\.(?:com|io|dev|app|co|net|org|ai|studio|design|so|xyz|gg|tv)\b/i;
function hits(text) {
  const out = [];
  const t = String(text || '');
  if (ADDRESS.test(t)) out.push('an address (' + t.match(ADDRESS)[0] + ')');
  for (const r of rules) {
    if (r.tool) continue;
    if (!r.plainWord) { if (r.ci.test(t)) out.push('the site name ' + r.n); r.ci.lastIndex = 0; continue; }
    for (const m of t.matchAll(r.cs)) if (!atStart(t, m.index)) { out.push('the site name ' + r.n); break; }
  }
  return out;
}
const fieldsOf = o => Object.values(o).flatMap(v => Array.isArray(v) ? v.map(String) : [String(v)]);

const left = [];
const moves = [];
for (const m of movesIn.moves) {
  if (!m || !m.id || !m.what) { left.push((m && m.id || '?') + ': no id or what'); continue; }
  const h = [...new Set(fieldsOf(m).flatMap(hits))];
  if (h.length) { left.push('move ' + m.id + ': ' + h.join(', ')); continue; }
  moves.push({ id: m.id, area: m.area, level: m.level, fits: m.fits || [], needs: m.needs || [], what: m.what, why: m.why || '', mechanics: m.mechanics || '', rebuild: m.rebuild || '', seen: m.seen || 1 });
}
const ids = new Set(moves.map(m => m.id));
const forms = [];
for (const f of genericIn.forms) {
  const h = [...new Set(fieldsOf({ ...f, alternatives: [] }).flatMap(hits))];
  if (h.length) { left.push('generic ' + f.id + ': ' + h.join(', ')); continue; }
  try { new RegExp(f.pattern, 'i'); } catch { left.push('generic ' + f.id + ': its pattern is no regular expression'); continue; }
  const alternatives = [];
  for (const a of f.alternatives || []) {
    const id = String(a).replace(/\s*\(.*$/, '').trim();
    if (id.startsWith('kit:') || ids.has(id)) alternatives.push(String(a));
    else left.push('generic ' + f.id + ': alternative ' + id + ' (no such move after the import)');
  }
  forms.push({ id: f.id, form: f.form, share: f.share, sites: f.sites, keywords: f.keywords || [], pattern: f.pattern, alternatives });
}

for (const l of left) console.log('left out: ' + l);
if (opt('check')) { console.log(`${moves.length} moves and ${forms.length} generic forms would be written; ${left.length} left out`); process.exit(left.length ? 1 : 0); }
const LIB = path.join(SKILL, 'library');
writeJson(path.join(LIB, 'studied-moves.json'), {
  version: String(movesIn.version || 'draft'),
  note: 'Moves read on studied professional sites, in our own words: what a visitor sees, why it works, the mechanics measured, and how to rebuild the principle with this kit. No site names, no addresses. Written by scripts/studied-import.mjs; never edit by hand. Browse with library.mjs moves.',
  count: moves.length,
  moves,
});
writeJson(path.join(LIB, 'generic.json'), {
  version: String(genericIn.version || 'draft'),
  note: 'Forms that were ordinary on the studied sites: share is the part of the sites that showed the form; pattern is a case-insensitive regular expression for a section plan line; alternatives are studied move ids (studied-moves.json) or kit sections and recipes (kit:<id>). Written by scripts/studied-import.mjs; never edit by hand. Read by idea-check.mjs.',
  count: forms.length,
  forms,
});
console.log(`wrote library/studied-moves.json (${moves.length} moves) and library/generic.json (${forms.length} generic forms); ${left.length} left out`);
