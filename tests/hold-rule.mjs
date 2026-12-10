#!/usr/bin/env node
// One rule for how long a stage holds, in every place that states it (gate-41 item 6; r20 Saal 4: house rule 5 said
// the experience holds 4 to 8 screens while references/motion.md capped a pin at 3, and the builder had to pick).
// The rule: a pinned move or scene holds 1 to 3 screens; the dealt architecture's held stage (or the big piece's track)
// holds 2 to 4 with a new beat about every screen (3 or 4 beats), its picture in the grid, the big moment a stretch of
// those screens, never extra (clean-4 item 1, r22: Feld's brewhouse held 5 screens for two photos, Osteria 5 screens of
// pasta at nearly full width; it was 4 to 8 with a beat every 1.5). The gate's half below follows in the kit's worktree.
// Static: SKILL.md rule 5, references/motion.md (How long a stage holds and Never), references/architecture.md,
// references/gate.md and the gate's motion-hold check (its text and its thresholds) say the same.
//   node tests/hold-rule.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SK = path.join(root, 'skills', 'taste-skill');
const read = (p) => fs.readFileSync(path.join(SK, p), 'utf8').replace(/\r\n/g, '\n');
const ok = (m) => console.log('ok - ' + m);

// SKILL.md, house rule 5 (clean-2: the short SKILL.md states the numbers in one rule; motion.md below holds the full text)
const skill = read('SKILL.md');
const r5 = skill.slice(skill.indexOf('5. **One motion idea'), skill.indexOf('6. **One picture language'));
assert.ok(r5.length > 100, 'SKILL.md: rule 5 not found');
assert.match(r5, /holds 2 to 4 screens with a new beat about every screen \(3 or 4 beats\)/, 'SKILL.md rule 5: the held stage');
assert.match(r5, /its picture in the grid \(a held column of 6 or 7 of the 12 columns, at most 55% of the screen, or the product window at its own width\), never edge to edge for the whole hold \(a picture wider than 55% holds 1\.5 screens at most\)/, 'SKILL.md rule 5: the held picture in the grid');
assert.match(r5, /the big moment inside it[^.]*over 1 to 3 screens of scroll/, 'SKILL.md rule 5: the big moment inside the held stage');
assert.match(r5, /A pinned move or scene outside a held stage holds 1 to 3 screens \(`motion\.md`, How long a stage holds\)/, 'SKILL.md rule 5: a pinned move');
ok('SKILL.md rule 5: the held stage 2 to 4 screens, a beat about every screen, its picture in the grid; the big moment 1 to 3 of those; a pinned move 1 to 3');

// motion.md
const motion = read('references/motion.md');
const sec = motion.slice(motion.indexOf('### How long a stage holds'), motion.indexOf('## The attributes'));
assert.ok(sec.length > 100, 'motion.md: no "How long a stage holds"');
assert.match(sec, /\*\*A pinned move or scene\*\*[^\n]*holds 1 to 3 screens/, 'motion.md: a pinned move holds 1 to 3');
assert.match(sec, /\*\*The dealt architecture's held stage\*\*[^\n]*hold 2 to 4 screens, with a new beat[^\n]*about every screen: 3 or 4 beats/, 'motion.md: the held stage holds 2 to 4');
assert.match(sec, /a held column of 6 or 7 of the 12 columns \(at most 55% of the screen\) or the product window at its own width, never edge to edge for the whole hold: a picture wider than 55% holds 1\.5 screens at most/, 'motion.md: the held picture in the grid');
assert.match(sec, /never extra on top/, 'motion.md: the big moment inside the held stage');
assert.match(sec, /Nothing holds past 4 screens/, 'motion.md: the ceiling');
assert.ok(!/3 screens in all at most/.test(motion), 'motion.md still caps every pin at 3 screens in all');
assert.match(motion, /a pinned move or scene over 3 screens or a held architecture stage over 4/, 'motion.md Never: both limits');
assert.ok(!/4 to 8 screens|every 1\.5 screens/.test(motion), 'motion.md still says 4 to 8 screens or a beat every 1.5');
ok('references/motion.md: How long a stage holds (1 to 3 for a pinned move, 2 to 4 for the held stage, 4 at most, its picture in the grid), and Never says both');

// architecture.md
const arch = read('references/architecture.md');
assert.match(arch, /holds 2 to 4\s+screens of scroll with a new beat about every screen \(3 or 4 beats\), while a single pinned move or scene\s+holds 1 to 3/, 'architecture.md: the rule');
assert.match(arch, /The held picture stands in the grid \(a held column of\s+6 or 7 of the 12 columns, at most 55% of the screen, or the product window at its own width\), never edge to\s+edge for the whole hold: a picture wider than 55% of the screen holds 1\.5 screens at most/, 'architecture.md: the held picture in the grid');
// the deal says the same: the big line of a held piece and the plan's big moment line for a held architecture
const sdeal = read('scripts/scene-deal.mjs'), start = read('scripts/start.mjs');
assert.match(sdeal, /where it is held, 2 to 4 screens with a new beat about every screen \(3 or 4 beats\)/, 'scene-deal.mjs bigLines: the held piece');
assert.match(start, /held 2 to 4 screens with a new beat about every screen \(3 or 4 beats\), its picture in the grid/, 'start.mjs: the big moment line of a held architecture');
for (const [file, text] of [['SKILL.md', skill], ['references/architecture.md', arch], ['scripts/scene-deal.mjs', sdeal], ['scripts/start.mjs', start]]) assert.ok(!/4 to 8 screens|every 1\.5 screens/.test(text), file + ' still says 4 to 8 screens or a beat every 1.5');
ok('references/architecture.md and the deal (scene-deal.mjs, start.mjs): the held stage 2 to 4 screens, its picture in the grid, a single pinned move 1 to 3');

// gate.md and the check
const gate = read('references/gate.md');
const mh = gate.split('\n').find((l) => l.includes('`motion-hold`')) || '';
assert.match(mh, /a pinned move or the page's one scene holds 1 to 3/, 'gate.md motion-hold: 1 to 3');
assert.match(mh, /a hold of 4 to 8 screens passes when a new beat comes at least every 1\.5 screens/, 'gate.md motion-hold: 4 to 8');
const rc = read('scripts/rule-checks.mjs');
const what = (rc.match(/\{ id: 'motion-hold', sev: 'WARN', what: '([^']+)' \}/) || [])[1] || '';
assert.match(what, /a pinned move or the one scene holds 1 to 3; the dealt architecture track or the big piece 4 to 8 with a new beat at least every 1\.5 screens/, 'rule-checks motion-hold text: ' + what);
// the thresholds the check uses are the rule's: over 3 screens (3.25 with the reading's step) for a move, up to 8 (8.25)
// for the architecture track or the big piece, a beat every 1.5 screens
assert.match(rc, /B\.stages\.filter\(\(x\) => x\.screens > 3\.25\)/, 'rule-checks: the 3-screen threshold');
assert.match(rc, /if \(at\.own && s\.screens <= 8\.25\)/, 'rule-checks: the 8-screen threshold');
assert.match(rc, /beat\.longest <= 1\.5 \+ beat\.step/, 'rule-checks: the 1.5-screen beat');
assert.match(rc, /a pinned move or the page's one scene holds 1 to 3/, 'rule-checks: the message for a pinned move');
assert.ok(!/How long a stage holds/.test(rc) || /references\/motion\.md, How long a stage holds/.test(rc), 'rule-checks: the fix names the rule');
ok('references/gate.md and rule-checks.mjs motion-hold: 1 to 3 for a move or the one scene (over 3.25 WARNs), 4 to 8 for the track or the big piece (8.25, a beat every 1.5 screens)');
console.log('hold-rule: all passed');
