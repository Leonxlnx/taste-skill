#!/usr/bin/env node
// What the round-9 builders ran into (2.5.4: r9 Fika Nord, r9 Haus Alma), each fault both ways: the dealer or the check
// that caused it, and what it must still catch.
//   node tests/round-9.mjs [--no-browser] [--only <group>]   (scratch in $TASTE_SKILL_TMP when set, else the OS temp
//   folder; the browser part runs consistency.mjs on fixture pages, one headless Chrome at a time)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'round-9-'));
const browser = !process.argv.includes('--no-browser');
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '';
const want = (group) => !only || only === group;
const ok = (m) => console.log('ok - ' + m);
const node = (args, cwd = TMP) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true, timeout: 120000 });
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
if (browser) fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');

// copy-lint.mjs --json on a page and its notes: the first file's report
function copyLint(name, html, notes) {
  const dir = fs.mkdtempSync(path.join(TMP, name + '-'));
  fs.mkdirSync(path.join(dir, '.taste-skill'));
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  fs.writeFileSync(path.join(dir, '.taste-skill', 'copy.md'), notes);
  const r = node([path.join(SKILL, 'scripts/copy-lint.mjs'), path.join(dir, 'index.html'), '--json'], dir);
  assert.ok([0, 1].includes(r.status), name + ': ' + r.stderr);
  return JSON.parse(r.stdout).files[0];
}

// ---------------------------------------------------------------- 7: a service named to avoid
// r9 Haus Alma: "book direct instead of through booking.com" read booking.com as the booking service the action had
// to link to (ask-outcome: "the action needs a destination link"), so the builder reworded the brief's own ask.
if (want('avoided-service')) {
  const { inferOutcome } = await import('../skills/taste-skill/scripts/ask-outcome.mjs');
  for (const ask of ['Book direct instead of through booking.com', 'Book a room direct, not through booking.com', 'Book a room rather than via Expedia', 'Book a stay without going through a portal'])
    assert.equal(inferOutcome(ask), 'send', ask);
  for (const ask of ['Book a room through Airbnb', 'Book a table via OpenTable', 'Book a room through Airbnb, not booking.com', 'Book via Calendly'])
    assert.equal(inferOutcome(ask), 'go', ask);
  const form = (id) => `<section id="${id}"><h2>Book a room</h2><form action="/api/book" method="post"><input name="name" autocomplete="name"><input name="email" type="email">` +
    '<input name="arrival" type="date"><input name="departure" type="date"><select name="guests"><option>2</option></select><button type="submit">Book a room</button></form></section>';
  const html = `<!doctype html><html lang="en"><head><title>Haus Alma</title></head><body><main>${form('direct')}${form('portal')}</main></body></html>`;
  const rep = copyLint('avoided', html, '# Copy notes: Haus Alma\n\nAsks:\n- Book a room direct instead of through booking.com -> #direct : send\n- Book a room through Airbnb -> #portal : send\n');
  const row = (id) => rep.asks.find((a) => a.id === id);
  assert.notEqual(row('direct').state, 'pretends', 'an ask that names a service to avoid is a send: ' + JSON.stringify(row('direct')));
  assert.ok(!rep.findings.some((f) => f.id === 'ask-outcome' && f.sev === 'FAIL' && f.hits.some((h) => h.match.includes('#direct '))), 'no FAIL on the direct booking');
  assert.equal(row('portal').state, 'pretends', 'a booking through a named service still needs its link');
  assert.match(row('portal').detail || '', /destination link/);
  ok('a service the ask names to avoid is not the service to use; "through Airbnb" still needs its link');
}

if (browser) {
  // the kit link first, alone (a non-recursive rmdir removes a junction, never what it points at), then the scratch
  try { fs.rmdirSync(path.join(TMP, 'assets')); } catch { try { fs.unlinkSync(path.join(TMP, 'assets')); } catch { /* gone */ } }
}
if (!fs.existsSync(path.join(TMP, 'assets'))) fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3 });
console.log('round-9: all passed');
