#!/usr/bin/env node
// No label above a heading (SKILL.md, Never; copy-tells.md): copy-lint FAILs a kicker class, a sticker or tag, a
// chapter-head, a world tag or a short line in capitals over a heading (copy-eyebrows), and WARNs any other short
// line set directly above an h1 or h2 (copy-heading-label). Both ways, on fixture pages; no browser.
//   node tests/heading-label.mjs   (scratch in $TASTE_SKILL_TMP when set, else the OS temp folder)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LINT = path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'copy-lint.mjs');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'heading-label-'));
const ok = (m) => console.log('ok - ' + m);

const lint = (body, temper = 'quiet') => {
  const f = path.join(TMP, 'page.html');
  fs.writeFileSync(f, `<html lang="en" data-temper="${temper}"><head><title>Fixture</title></head><body><main>${body}</main></body></html>`);
  const r = spawnSync(process.execPath, [LINT, f, '--json'], { encoding: 'utf8', windowsHide: true });
  const findings = JSON.parse(r.stdout).files[0].findings;
  return {
    fail: findings.filter((x) => x.id === 'copy-eyebrows' && x.sev === 'FAIL').flatMap((x) => x.examples),
    warn: findings.filter((x) => x.id === 'copy-heading-label' && x.sev === 'WARN').flatMap((x) => x.examples),
  };
};
const sec = (inner) => `<section class="section"><div class="wrap">${inner}</div></section>`;

// FAIL: the named kickers, with no exception left for a chapter or a loud game
for (const [label, body, temper] of [
  ['eyebrow class', sec('<p class="eyebrow">Our story</p><h2>Two ovens, one street</h2>')],
  ['chapter-head', '<nav class="chapter-nav"><a href="#plan">Planning</a></nav><section id="plan"><p class="chapter-head"><span>2</span> Planning</p><h2>Plan the route</h2></section>'],
  ['world tag on a loud game', sec('<p data-world-tag data-sticker="tag">Night shift</p><h2>The stall after dark</h2>'), 'loud'],
  ['capitals line', sec('<p>THE HOUSE</p><h2>Six rooms and a shed of bikes</h2>')],
]) {
  const r = lint(body, temper);
  assert.equal(r.fail.length, 1, label + ' FAILs: ' + JSON.stringify(r));
  assert.equal(r.warn.length, 0, label + ' is told once');
}
ok('copy-eyebrows FAILs a kicker class, a chapter-head, a world tag and a capitals line over a heading');

// WARN: a plain short line over an h1 or h2, however it is styled
for (const [label, body, words] of [
  ['small line over an h2', sec('<p class="t-label">Why we built it</p><h2>Month-end takes a week</h2>'), 'Why we built it'],
  ['tracked span over the h1', '<section class="hero"><div class="hero-copy"><span style="letter-spacing:.2em;font-size:12px">No. 6</span><h1>Kammlauf</h1></div></section>', 'No. 6'],
  ['wrapped line, told once', sec('<div class="head"><p>The inbox</p></div><h2>One queue, drafted before you open it</h2>'), 'The inbox'],
  ['announcement pill link over the h1', '<section class="hero"><div class="hero__c"><a class="pill" href="#news"><span>Relay 2 is here</span><span class="muted">Read the launch post</span></a><h1>Relay answers your inbox</h1></div></section>', 'Relay 2 is here Read the launch post'],
]) {
  const r = lint(body);
  assert.deepEqual(r.warn, [words], label + ': ' + JSON.stringify(r));
  assert.equal(r.fail.length, 0, label + ' is no FAIL');
}
ok('copy-heading-label WARNs a short plain line set directly above an h1 or h2, once');

// pass: the heading alone, a number in the heading's own line, a lead sentence, a caption, an icon's lettering
for (const [label, body] of [
  ['heading alone', sec('<h2>Two ovens, one street</h2><p>We bake from four.</p>')],
  ['chapter in the heading', '<nav class="chapter-nav"><a href="#plan">Planning</a></nav><section id="plan"><h2><span>2</span> Planning: the route</h2></section>'],
  ['a sentence above', sec('<p>We bake every morning in two wood ovens.</p><h2>Breads</h2>')],
  ['a figure caption', sec('<figure><img src="a.jpg" alt="The oven"><figcaption>The east oven</figcaption></figure><h2>Breads</h2>')],
  ['a link above', sec('<a href="#menu">Back to the menu</a><h2>Breads</h2>')],
  ['an icon with a file type', sec('<article><div class="paper-file"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1h2"/></svg><span>PDF</span></div><h3>Route sheet</h3></article>')],
  ['a label over an h3 card title', sec('<article class="card"><p>Tuesday</p><h3>Rye day</h3></article>')],
]) {
  const r = lint(body);
  assert.deepEqual(r, { fail: [], warn: [] }, label + ': ' + JSON.stringify(r));
}
ok('a heading alone, a number in its own line, a sentence, a caption, a link and an icon\'s lettering pass');

fs.rmSync(TMP, { recursive: true, force: true });
