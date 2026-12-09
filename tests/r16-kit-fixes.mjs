#!/usr/bin/env node
// r16-kit-fixes (v2.5.5, gate-35 item 2: fix-33b items 1 and 3 to 6): what round 16's builders hit as shipped.
//   - the email-draft wording ("Pre-order Brisa by email") is the main action plus the forms rule's tail: the closing
//     action matches it and copy-buttons does not count the tail (unit)
//   - the kit's folder-tab prices (sec-pricing-folder-tabs-rate-rows) and the photo band (sec-photo-band) pass the
//     layout check as shipped at 1440 and 390 (check.mjs, one headless Chrome each)
//   TASTE_SKILL_TMP=<dir> node tests/r16-kit-fixes.mjs [--unit]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { draftless, closingActionMatches } from '../skills/taste-skill/scripts/heading-copy.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);

assert.equal(draftless('Pre-order Brisa by email'), draftless('Pre-order Brisa'));
assert.equal(draftless('Book a beginner course by e-mail').split(' ').length, 4);
assert(closingActionMatches('Pre-order Brisa', [{ label: 'Pre-order Brisa by email' }]), 'the closing email-draft button is the main action');
assert(!closingActionMatches('Pre-order Brisa', [{ label: 'Write to us' }]), 'another wording is not');
ok('the email-draft tail: the same action in the close, not counted in a button\'s words');


if (!process.argv.includes('--unit')) {
  const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'r16-kit-fixes-'));
  for (const id of ['sec-pricing-folder-tabs-rate-rows', 'sec-photo-band']) {
    const r = await runCheck([path.join(SKILL, 'assets', 'layout', 'check.mjs'), '--url', path.join(SKILL, 'assets', 'sections', id + '.html'), '--profile', path.join(tmp, 'p-' + id), '--sizes', '1440x900,390x844', '--json', '--no-stress'], tmp, 300000);
    const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('[')));
    const fails = rep.flatMap((s) => (s.findings || []).filter((f) => f.sev !== 'WARN').map((f) => `${s.size} ${f.rule} ${f.where} ${f.detail}`));
    assert.deepEqual(fails, [], id + ' passes the layout check as shipped');
  }
  ok('the folder-tab prices (one-sided: the tab set holds the right line opposite the photograph) and the photo band pass the layout check as shipped');
  fs.rmSync(tmp, { recursive: true, force: true });
}
