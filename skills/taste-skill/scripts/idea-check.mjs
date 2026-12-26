#!/usr/bin/env node
/*
  taste-skill idea-check.mjs - your idea first, then the library. Reads the section plan (.taste-skill/sections.txt),
  the Signature line of the copy notes (.taste-skill/copy.md) and your idea in your own words (.taste-skill/idea.md,
  optional), and says of every row and of the signature whether it is generic or your own:

    generic  the row is a form that was ordinary on the studied sites (library/generic.json): its share of the sites,
             and two to four alternatives that fit the page's kind and material, studied moves and kit sections, each
             with its id and one line. Take one (name its id in the row, or "Take: #id -> <id>" in idea.md), or keep
             the form with one line on what makes yours unlike the common form ("Unlike: #id | <why>" in idea.md).
    own      no generic match: the blocks that build it, chosen by the idea's craft words (pin, scrub, mask, letters,
             count, horizontal, sticky, draw, parallax, map, timeline, compare, 3D ...) from library/blocks.json, and
             the studied moves whose mechanics are closest, as references for the craft.

  It writes .taste-skill/idea.json (each row: id, verdict, the generic form it matched, the alternatives or blocks)
  and exits 0; it never edits the plan. The gate FAILs idea-missing without a current idea.json and idea-generic when
  the signature is not own or more than a third of the rows stay generic.

  node <skill>/scripts/idea-check.mjs [--dir .taste-skill] [--kind <kind>] [--json]
      --dir   the notes folder (default .taste-skill in the current folder)
      --kind  software | gaming | tech | product | service | place (default: idea.md's Kind: line, else plan.json)
      --json  print idea.json instead of the report

  idea.md, in your own words, before the deal (references/kit.md step 3):
    Kind: place
    Idea: <the concept in one sentence>
    #room | form: <what you would build> | motion: <how it moves>      (one line a row)
    Unlike: #menu | <what makes yours unlike the common form>           (a generic row you keep)
    Take: #reviews -> <studied move or kit id>                          (a generic row you change)
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeJson } from './lib/files.mjs';
import { parseRows, parseSignature, parseIdea, checkIdea, ideaVerdicts, loadIdeaLibrary, normKind, hashOf, KINDS } from './lib/idea.mjs';
import { rowForms } from './library.mjs';

const SKILL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = k => { const i = argv.indexOf('--' + k); return i < 0 ? undefined : argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : true; };
const die = msg => { console.error('idea-check: ' + msg); process.exit(2); };

const dot = path.resolve(typeof opt('dir') === 'string' ? opt('dir') : '.taste-skill');
const read = f => { try { return fs.readFileSync(path.join(dot, f), 'utf8'); } catch { return null; } };
const sections = read('sections.txt');
if (sections === null) die('no section plan: ' + path.join(dot, 'sections.txt') + ' (write it in step 3, one row a section)');
const rows = parseRows(sections);
if (!rows.length) die('sections.txt holds no "#id | ..." row');
const copy = read('copy.md') || '';
const ideaText = read('idea.md');
const signature = parseSignature(copy);
const idea = parseIdea(ideaText || '');
let kind = opt('kind');
if (kind !== undefined && !normKind(kind)) die('--kind needs one of ' + KINDS.join(', '));
kind = normKind(kind) || idea.kind;
if (!kind) { try { kind = normKind(JSON.parse(read('plan.json') || '{}').kind); } catch { /* no plan yet */ } }
let lib;
try { lib = loadIdeaLibrary(SKILL); } catch (e) { die('the library is incomplete (' + e.message.split('\n')[0] + '): run blocks-index.mjs'); }

const result = checkIdea({ rows, signature, idea, lib, kind, rowForms });
const verdicts = ideaVerdicts(result);
const record = {
  version: 1,
  kind: result.kind,
  concept: result.concept,
  inputs: { sections: hashOf(sections), idea: ideaText === null ? null : hashOf(ideaText), signature: signature ? hashOf(signature.text) : null },
  counts: result.counts,
  signature: result.signature,
  rows: result.rows.map(r => ({
    id: r.id, verdict: r.verdict,
    ...(r.generic ? { generic: r.generic, share: r.share } : {}),
    ...(r.took ? { took: r.took } : {}), ...(r.ownTake ? { ownTake: r.ownTake } : {}), ...(r.unlike ? { unlike: r.unlike } : {}),
    ...(r.alternatives ? { alternatives: r.alternatives.map(a => a.id) } : {}),
    ...(r.blocks ? { blocks: r.blocks.map(b => b.id), moves: r.moves.map(m => m.id) } : {}),
    ...(r.motion ? { motion: { verdict: r.motion.verdict, generic: r.motion.generic, alternatives: r.motion.alternatives.map(a => a.id) } } : {}),
  })),
  open: verdicts.map(v => v.msg),
};
writeJson(path.join(dot, 'idea.json'), record);
if (opt('json')) { console.log(JSON.stringify(record, null, 1)); process.exit(0); }

const pct = s => Math.round((s || 0) * 100) + '%';
const L = [];
const c = result.counts;
L.push(`IDEA CHECK  ${result.kind || 'no kind (pass --kind)'} Â· ${c.rows} rows: ${c.own} own, ${c.generic} generic${c.kept ? ', ' + c.kept + ' kept with an unlike line' : ''}${c.alternative ? ', ' + c.alternative + ' taken from the library' : ''}`);
if (result.concept) L.push('Idea: ' + result.concept);
else L.push('Idea: none written. Write it first in .taste-skill/idea.md (Idea: one sentence; one "#id | form | motion" line a row).');
const pad = s => s.padEnd(Math.max(...result.rows.map(r => r.id.length)) + 2);
for (const r of result.rows) {
  L.push('');
  if (r.verdict === 'own') {
    L.push(`#${pad(r.id)}OWN${r.signature ? ' (signature)' : ''}${r.ownTake ? ' (its own take on ' + r.ownTake + ')' : ''}${r.craft.length ? '  craft: ' + r.craft.join(', ') : ''}`);
    if (r.blocks.length) { L.push('  build it from:'); for (const b of r.blocks) L.push(`    ${b.id}  ${b.does}  [${b.where}]`); }
    else L.push(r.hero ? '  the hero: its layout and entrance are dealt in step 4; name a move in idea.md for a moment of its own' : '  no block shares its craft words: name the moves in idea.md (pin, scrub, mask, count, draw ...), or build it in own-css');
    if (r.moves.length) { L.push('  studied moves to learn the craft from (library.mjs moves <id>):'); for (const m of r.moves) L.push(`    ${m.id} (${m.level})  ${m.what}`); }
  } else {
    const tag = r.verdict === 'generic' ? 'GENERIC' : r.verdict === 'kept' ? 'GENERIC, KEPT' : 'GENERIC, ALTERNATIVE TAKEN';
    L.push(`#${pad(r.id)}${tag}${r.signature ? ' (signature)' : ''}  ${r.generic}: ${r.form.toLowerCase()}, on ${pct(r.share)} of studied sites`);
    if (r.verdict === 'kept') L.push('  unlike: ' + r.unlike);
    if (r.verdict === 'alternative') L.push('  took: ' + r.took);
    if (r.verdict === 'generic') {
      if (r.alternatives.length) { L.push('  instead:'); for (const a of r.alternatives) L.push(`    ${a.id}${a.type === 'move' ? ' (studied move, ' + a.level + ')' : ' (' + a.type + ')'}  ${a.does}`); }
      L.push(`  or keep it, in idea.md: Unlike: #${r.id} | <what makes yours unlike the common form>`);
    }
  }
  if (r.motion) L.push(`  motion: ${r.motion.generic} (a fade up alone is the common reveal); instead ${r.motion.alternatives.map(a => a.id).join(', ')}`);
}
L.push('');
if (result.signature) {
  const s = result.signature;
  L.push(`Signature #${s.id || '?'}: ${s.verdict === 'own' ? 'own' : s.verdict === 'generic' ? 'GENERIC (' + s.generic + ', ' + pct(s.share) + ' of studied sites): the signature is never generic' : 'NOT OWN (' + s.verdict + '): the signature is your own idea, never a library pick'}${s.missingRow ? ' (no row #' + s.id + ' in sections.txt)' : ''}`);
} else L.push('Signature: none in copy.md. Write "Signature: #<id> | <what they remember> | <how>" (references/kit.md step 3).');
const stay = result.rows.filter(r => r.verdict === 'generic').length;
L.push(`Rows that stay generic: ${stay} of ${c.rows} (at most ${Math.floor(c.rows / 3)}; the footer, a FAQ and the close may be among them).`);
for (const v of verdicts) L.push('OPEN: ' + v.msg + '. ' + v.fix + '.');
L.push('Wrote ' + path.relative(process.cwd(), path.join(dot, 'idea.json')).replace(/\\/g, '/') + '. The plan is unchanged.');
console.log(L.join('\n'));
