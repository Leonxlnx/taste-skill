#!/usr/bin/env node
// One rule for how long a stage holds, in every place that states it (gate-41 item 6; r20 Saal 4: house rule 5 said
// the experience holds 4 to 8 screens while references/motion.md capped a pin at 3, and the builder had to pick).
// The rule: a pinned move or scene holds 1 to 3 screens; the dealt architecture's held stage (or the big piece's track)
// holds 2 to 4 with a new beat about every screen (3 or 4 beats), its picture in the grid, the big moment a stretch of
// those screens, never extra (clean-4 item 1, r22: Feld's brewhouse held 5 screens for two photos, Osteria 5 screens of
// pasta at nearly full width; it was 4 to 8 with a beat every 1.5). The gate's motion-hold reads the same (clean-4 kit).
// Static: references/kit.md rule 5, references/motion.md (How long a stage holds and Never), references/architecture.md,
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

// references/kit.md, house rule 5 (clean-2: the short references/kit.md states the numbers in one rule; motion.md below holds the full text)
const skill = read('references/kit.md');
const r5 = skill.slice(skill.indexOf('5. **One motion idea'), skill.indexOf('6. **One picture language'));
assert.ok(r5.length > 100, 'references/kit.md: rule 5 not found');
assert.match(r5, /holds 2 to 4 screens with a new beat about every screen \(3 or 4 beats\)/, 'references/kit.md rule 5: the held stage');
assert.match(r5, /its picture in the grid \(a held column of 6 or 7 of the 12 columns, at most 55% of the screen, or the product window at its own width\), never edge to edge for the whole hold \(a picture wider than 55% holds 1\.5 screens at most\)/, 'references/kit.md rule 5: the held picture in the grid');
assert.match(r5, /the big moment inside it[^.]*over 1 to 3 screens of scroll/, 'references/kit.md rule 5: the big moment inside the held stage');
assert.match(r5, /A pinned move or scene outside a held stage holds 1 to 3 screens \(`motion\.md`, How long a stage holds\)/, 'references/kit.md rule 5: a pinned move');
ok('references/kit.md rule 5: the held stage 2 to 4 screens, a beat about every screen, its picture in the grid; the big moment 1 to 3 of those; a pinned move 1 to 3');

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
for (const [file, text] of [['references/kit.md', skill], ['references/architecture.md', arch], ['scripts/scene-deal.mjs', sdeal], ['scripts/start.mjs', start]]) assert.ok(!/4 to 8 screens|every 1\.5 screens/.test(text), file + ' still says 4 to 8 screens or a beat every 1.5');
ok('references/architecture.md and the deal (scene-deal.mjs, start.mjs): the held stage 2 to 4 screens, its picture in the grid, a single pinned move 1 to 3');

// gate.md and the check
const gate = read('references/gate.md');
const mh = gate.split('\n').find((l) => l.includes('`motion-hold`')) || '';
assert.match(mh, /a pinned move or the page's one scene holds 1 to 3/, 'gate.md motion-hold: 1 to 3');
assert.match(mh, /holds 2 to 4 screens with a new beat about every screen \(a beat: a quarter of the screen changes since the last one/, 'gate.md motion-hold: 2 to 4');
assert.match(mh, /a hold over 4, or a stretch over 1\.25 screens with no beat, WARNs/, 'gate.md motion-hold: the limits');
assert.ok(!/4 to 8|every 1\.5 screens/.test(mh), 'gate.md motion-hold still says 4 to 8 or a beat every 1.5');
const rc = read('scripts/rule-checks.mjs');
const what = (rc.match(/\{ id: 'motion-hold', sev: 'WARN', what: '([^']+)' \}/) || [])[1] || '';
assert.match(what, /a pinned move or the one scene holds 1 to 3; the dealt architecture track or the big piece 2 to 4 with a new beat about every screen/, 'rule-checks motion-hold text: ' + what);
// the thresholds the check uses are the rule's: over 3 screens (3.25 with the reading's step) for a move, up to 4 (4.25)
// for the architecture track or the big piece, its beats read from 2 screens on, a beat about every screen (1.25 with
// the step's slack), a beat a quarter of the screen (lib/motion-stage.mjs BEAT_MIN)
assert.match(rc, /if \(!at\.own && s\.screens <= 3\.25\) continue;/, 'rule-checks: the 3-screen threshold');
assert.match(rc, /if \(at\.own && s\.screens <= 4\.25\)/, 'rule-checks: the 4-screen threshold');
assert.match(rc, /if \(s\.screens < 1\.9\) continue;/, 'rule-checks: beats read from 2 screens on');
assert.match(rc, /beat\.longest <= 1\.25 \+ beat\.step/, 'rule-checks: a beat about every screen');
assert.ok(!/8\.25|4 to 8/.test(rc), 'rule-checks still holds to 8 screens');
assert.match(read('scripts/lib/motion-stage.mjs'), /export const BEAT_MIN = 0\.25;/, 'motion-stage: a beat is a quarter of the screen');
assert.match(rc, /a pinned move or the page's one scene holds 1 to 3/, 'rule-checks: the message for a pinned move');
assert.ok(!/How long a stage holds/.test(rc) || /references\/motion\.md, How long a stage holds/.test(rc), 'rule-checks: the fix names the rule');
ok('references/gate.md and rule-checks.mjs motion-hold: 1 to 3 for a move or the one scene (over 3.25 WARNs), 2 to 4 for the track or the big piece (4.25, a beat about every screen, a quarter of the screen)');
console.log('hold-rule: all passed');
