#!/usr/bin/env node
/*
  taste-skill blocks-index.mjs - write library/blocks.json, the index of the small building blocks the skill ships,
  from the files themselves, so a section or an attribute merged later appears by running it again. Never edit
  blocks.json by hand. idea-check.mjs reads it to name the blocks that build an own idea; library.mjs blocks lists it.

  node scripts/blocks-index.mjs [--check]

  Each block: id, type, does (one line), keywords (its craft words first, then what it is about), where (the file or
  the attribute), fits (the kinds of page), with form and needs where the source gives them. The sources:
    section    assets/sections/manifest.json and its manifest-*.json fragments (the kit's finished sections; its form, else
               library.mjs's table)
    recipe     references/sections-library.md, one "## <id>" recipe each        (id recipe:<id>)
    scene      assets/scenes/index.json, the ones not retired                   (id scene:<id>)
    moment     assets/moments/index.json                                        (id moment:<id>)
    part       assets/motion/parts/<id>/meta.json                               (id part:<id>)
    attribute  the table in references/motion.md                                (id attr:<attribute>)
    own        assets/own/README.md and the gallery table in references/layouts.md (id own:<file>)
    tool       the table in references/tools.md                                 (id tool:<name>)
  --check writes nothing and exits 1 when blocks.json differs from what the files say.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeJson } from './lib/files.mjs';
import { CRAFT, craftTerms, nounsOf, KINDS, normKind } from './lib/idea.mjs';
import { KIT_FORMS } from './library.mjs';
import { kitManifest } from './lib/kit-manifest.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.join(here, '..');
const at = (...p) => path.join(SKILL, ...p);
const text = f => fs.readFileSync(at(f), 'utf8').replace(/\r\n/g, '\n');
const json = f => JSON.parse(text(f));
const clean = s => String(s || '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').replace(/\s+/g, ' ').trim();
const oneLine = s => { const t = clean(s); const m = t.match(/^(.{20,180}?[.;])(?:\s|$)/); return m ? m[1].replace(/;$/, '.') : t.length > 180 ? t.slice(0, 177).replace(/[\s,;:]+\S*$/, '') + '...' : t; };
const CRAFT_IDS = new Set(CRAFT.map(([t]) => t));
// the craft words first, then up to ten words of what it is about, from its id and its description
function keywords(id, ...texts) {
  const all = [id.replace(/^[a-z]+:/, '').replace(/[-_=".]+/g, ' '), ...texts].join(' ');
  const craft = [...craftTerms(all)];
  const counts = new Map();
  for (const w of nounsOf(all)) if (!CRAFT_IDS.has(w)) counts.set(w, (counts.get(w) || 0) + 1);
  const idWords = new Set(nounsOf(id.replace(/^[a-z]+:/, '').replace(/[-_]+/g, ' ')));
  const nouns = [...counts.keys()].sort((a, b) => (idWords.has(b) - idWords.has(a)) || 0).slice(0, 10);
  return [...craft, ...nouns];
}
const kindsOf = list => { const k = [...new Set((list || []).map(normKind).filter(Boolean))]; return k.length ? KINDS.filter(x => k.includes(x)) : [...KINDS]; };
const kindsIn = s => { const t = String(s || '').toLowerCase(); const k = KINDS.filter(x => new RegExp('\\b' + x).test(t)); if (/\bstudios?\b|\bagenc/.test(t)) k.push('service'); if (/\bcaf[eé]s?\b|\bshops?\b|\bhotels?\b|\brestaurants?\b|\bbakery\b/.test(t)) k.push('place'); if (/\bb2b\b|\bsaas\b/.test(t)) k.push('software'); return kindsOf(k); };
// a recipe fits every kind unless its job says otherwise: "tech only", "on a tech page", or two kinds or more named
const KIND_WORD = '(?:software|gaming|tech|product|service|place|studio)';
const ONLY = new RegExp('\\b' + KIND_WORD + '\\w* (?:pages? )?only\\b|\\bonly (?:on |for )?(?:an? )?' + KIND_WORD + '|\\bon an? ' + KIND_WORD + ' page\\b', 'i');
const recipeKinds = job => { const k = kindsIn(job); return ONLY.test(job) || k.length >= 2 && k.length < KINDS.length ? k : [...KINDS]; };
const blocks = [];
const add = b => { if (!blocks.some(x => x.id === b.id)) blocks.push(b); };

// the kit's finished sections
for (const m of kitManifest()) {
  if (!m || !m.id) continue;
  const n = m.needs || {};
  const needs = [...(n.photos ? ['photos'] : []), ...(n.ui ? ['ui'] : []), ...(n.logos ? ['logos'] : []), ...(n.figures ? ['figures'] : [])];
  const motion = (m.motion || []).map(x => String(x).replace(/^[a-z]+:/, '')).join(' ');
  add({ id: m.id, type: 'section', does: oneLine(m.summary), keywords: keywords(m.id, m.summary, motion, (m.motion || []).some(x => /^scroll:/.test(x)) ? 'with the scroll' : ''), where: m.file || 'assets/sections/' + m.id + '.html', fits: kindsOf(m.kinds), form: m.form || KIT_FORMS[m.id] || null, needs });
}
// the recipes of the section library (a "## id" under a group; the page plans and the worked families are no recipe)
{
  const src = text('references/sections-library.md');
  let group = '';
  for (const part of src.split(/^(?=#{1,2} )/m)) {
    const h1 = part.match(/^# (.+)$/m); if (h1 && !part.startsWith('## ')) { group = h1[1].trim(); continue; }
    const m = part.match(/^## ([a-z0-9]+(?:-[a-z0-9]+)*)\s*\n([\s\S]*)$/);
    if (!m || /page plans|worked families/i.test(group)) continue;
    const body = m[2];
    const job = (body.match(/\*\*Job and use\.\*\*\s*([\s\S]*?)(?:\n\n|$)/) || [])[1] || body.split(/\n\n/)[0];
    const needs = [...(/photograph/i.test(job) ? ['photos'] : []), ...(/\bproduct'?s? (?:own )?(?:ui|screen|window)\b|app window/i.test(job) ? ['ui'] : [])];
    add({ id: 'recipe:' + m[1], type: 'recipe', does: oneLine(job), keywords: keywords(m[1], job, body.slice(0, 1600)), where: 'references/sections-library.md#' + m[1], fits: recipeKinds(job), group, needs });
  }
}
// the big scenes still dealt
for (const s of json('assets/scenes/index.json').scenes || []) {
  if (!s || !s.id || s.retired) continue;
  add({ id: 'scene:' + s.id, type: 'scene', does: oneLine(s.look), keywords: keywords(s.id, s.name, s.look, s.family || '', s.trigger === 'scroll' ? 'with the scroll' : ''), where: 'assets/scenes/' + s.id + '/', fits: kindsOf(s.kinds || s.types), slots: (s.fits || []).map(x => x === 'closing' ? 'close' : x), intensity: s.intensity || null });
}
// the moments
for (const m of json('assets/moments/index.json').moments || []) {
  if (!m || !m.id) continue;
  add({ id: 'moment:' + m.id, type: 'moment', does: oneLine(m.look || m.name), keywords: keywords(m.id, m.name, m.look, m.kind, m.trigger === 'scroll' ? 'with the scroll' : ''), where: 'assets/moments/' + m.id + '/', fits: kindsOf(m.kinds || m.pages), slots: (m.fits || []).map(x => x === 'closing' ? 'close' : x), intensity: m.intensity || null });
}
// the motion parts (content-led interactions: interactions.md); any kind of page may take one
for (const d of fs.readdirSync(at('assets/motion/parts'), { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  let m; try { m = json(path.join('assets/motion/parts', d.name, 'meta.json')); } catch { continue; }
  add({ id: 'part:' + (m.id || d.name), type: 'part', does: oneLine((m.what ? m.what[0].toUpperCase() + m.what.slice(1) : d.name) + ' ' + [m.where, m.contentNeeded].filter(Boolean).map(s => s.toLowerCase()).join(': ') + '.'), keywords: keywords(m.id || d.name, m.what, m.where, m.contentNeeded), where: 'assets/motion/parts/' + d.name + '/', fits: [...KINDS] });
}
// the motion.js attributes, from the table in motion.md (a row added there appears here); a value whose word is not
// its craft word gets it here (turn is a colour turn, grow a scale, pan a sideways move)
const HINT = { turn: 'colour turn', grow: 'it grows', pan: 'sideways', stack: 'stacked', words: 'words light up', lines: 'by line' };
for (const line of text('references/motion.md').split('\n')) {
  const m = line.match(/^\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|\s*$/);
  if (!m || /^attribute$/i.test(m[1])) continue;
  const attr = m[1].trim();
  const id = 'attr:' + attr.replace(/^\./, 'class-').replace(/"/g, '').replace(/\s+/g, '');
  const value = attr.replace(/^data-(?:scroll|reveal|hover|enter)="?/, '').replace(/"$/, '');
  add({ id, type: 'attribute', does: oneLine(m[3]), keywords: keywords(value, HINT[value] || '', 'on ' + m[2], m[3]), where: attr + ' on ' + clean(m[2]), fits: [...KINDS] });
}
// and the data-m-* helpers motion.md names in its prose (data-m-draw, data-m-progress), with the sentence that says how
{
  const prose = text('references/motion.md').split('\n').filter(l => !l.startsWith('|')).join(' ');
  for (const m of prose.matchAll(/`(data-m-[a-z]+)(?:="[^"`]*")?`/g)) {
    const name = m[1], id = 'attr:' + name;
    if (blocks.some(b => b.id === id || b.id.startsWith(id + '='))) continue;
    const sentence = (prose.slice(0, m.index).match(/[^.]*$/) || [''])[0] + prose.slice(m.index).match(/^[^.]*\.?/)[0];
    add({ id, type: 'attribute', does: oneLine(sentence), keywords: keywords(name.replace(/^data-m-/, ''), { draw: 'line draws, a stroke', progress: 'a slider, a range input', count: 'counts up' }[name.replace(/^data-m-/, '')] || '', sentence), where: name + ' in a data-own section', fits: [...KINDS] });
  }
}
// the worked own sections: the README's tables and the gallery table in layouts.md
{
  const rows = [];
  for (const line of text('assets/own/README.md').split('\n')) {
    const m = line.match(/^\|\s*\[([^\]]+)\]\(([\w-]+)\.html\)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
    if (m) rows.push({ file: m[2], name: m[1], suits: m[3], change: m[4] });
  }
  for (const line of text('references/layouts.md').split('\n')) {
    const m = line.match(/^\|\s*\[([^\]]+)\]\(\.\.\/assets\/own\/([\w-]+)\.html\)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
    if (m) rows.push({ file: m[2], name: m[1], suits: m[1] + ': ' + m[3].toLowerCase() + ', ' + m[4].toLowerCase() + '.', change: m[3] });
  }
  for (const r of rows) {
    const id = r.file === 'index.fragment' ? 'own:index' : 'own:' + r.file;
    if (!fs.existsSync(at('assets/own', r.file + '.html'))) continue;
    add({ id, type: 'own', does: oneLine(r.name + ': ' + r.suits), keywords: keywords(r.file, r.name, r.suits, r.change), where: 'assets/own/' + r.file + '.html', fits: [...KINDS] });
  }
}
// the tools, from the table in tools.md
for (const line of text('references/tools.md').split('\n')) {
  const m = line.match(/^\|\s*([A-Z][a-z]+)\s*\|\s*([^|]+?)\s*\|\s*`node tools\/([\w-]+)\.mjs[^`]*`\s*\|\s*([^|]+?)\s*\|/);
  if (!m) continue;
  add({ id: 'tool:' + m[3], type: 'tool', does: oneLine(m[1] + ': ' + m[2]), keywords: keywords(m[3], m[2], m[4]), where: 'tools/' + m[3] + '.mjs', fits: [...KINDS] });
}

const out = { note: 'The small building blocks the skill ships, one line each, for an own idea (idea-check.mjs, library.mjs blocks). Written by scripts/blocks-index.mjs from the files themselves; never edit by hand, run it again after a section, attribute, part or example is added.', count: blocks.length, types: Object.fromEntries([...new Set(blocks.map(b => b.type))].map(t => [t, blocks.filter(b => b.type === t).length])), blocks };
const file = at('library', 'blocks.json');
if (process.argv.includes('--check')) {
  let was = null; try { was = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* none */ }
  const same = was && JSON.stringify(was.blocks) === JSON.stringify(blocks);
  console.log(same ? `blocks.json is current (${blocks.length} blocks)` : 'blocks.json differs from the files: run node scripts/blocks-index.mjs');
  process.exit(same ? 0 : 1);
}
writeJson(file, out);
console.log(`wrote library/blocks.json: ${blocks.length} blocks (${Object.entries(out.types).map(([t, n]) => n + ' ' + t).join(', ')})`);
