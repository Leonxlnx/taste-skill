#!/usr/bin/env node
// node tests/motion-css.mjs: the kit's motion rules that a reading of the stylesheet can hold (no browser).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const css = fs.readFileSync(path.join(SKILL, 'assets/motion/motion.css'), 'utf8');
const rule = sel => { const i = css.indexOf(sel + ' {'); assert.ok(i >= 0, 'no rule for ' + sel); return css.slice(i, css.indexOf('}', i) + 1); };

// motion-fix item 15: a line mask clips only the block axis, so an italic or a swash is not cut mid-rise
// (overflow: clip on both axes cut the overhang of the last letter of every masked line)
{
  const r = rule('.m-split .m-w');
  assert.match(r, /overflow-x:\s*visible/, 'the line mask clips its italic overhang: ' + r);
  assert.match(r, /overflow-y:\s*clip/, 'the line mask no longer clips the rise: ' + r);
  assert.doesNotMatch(r, /[^-]overflow:\s*clip/, r);
  console.log('ok - a line mask clips the rise only, never an italic overhang');
}

// motion-fix item 12: the plan's colour-turn line names data-wipe="up" (a rising edge), so the kit draws it; and the
// turn's 900ms colour transition waits for the section's first state (m-turn-ready), so arming it at load starts none
{
  assert.match(css, /\[data-scroll="wipe"\]\[data-wipe="up"\]\s*\{\s*clip-path:\s*inset\(calc\(\(1 - var\(--m-p\)\) \* 100%\) 0 0 0\)/, 'no rising edge for data-wipe="up"');
  const lib = fs.readFileSync(path.join(SKILL, 'scripts/library.mjs'), 'utf8');
  assert.match(lib, /data-wipe="up" as a rising edge/, 'the colour-turn line no longer names the rising edge it is checked for');
  const at = css.indexOf('transition: background-color 900ms');
  assert.ok(at > 0);
  const head = css.slice(css.lastIndexOf('\n', css.lastIndexOf('{', at)), at);
  assert.match(head, /m-turn-ready/, 'the turn transitions while it is armed at load: ' + head);
  assert.doesNotMatch(head, /m-turn-on/, head);
  const js = fs.readFileSync(path.join(SKILL, 'assets/motion/motion.js'), 'utf8');
  assert.match(js, /classList\.add\('m-turn-ready'\)/, 'motion.js never marks the turn ready');
  console.log('ok - data-wipe="up" draws a rising edge; the colour turn eases only after its first state');
}

// motion-fix item 16: a hero demo's steps (layout.js, [data-ly-steps]) play once when they come on screen and only
// their last step arrives; they never empty the box (it emptied and refilled itself every few seconds, forever)
{
  const js = fs.readFileSync(path.join(SKILL, 'assets/layout/layout.js'), 'utf8');
  const fn = js.slice(js.indexOf('function steps(box)'), js.indexOf('/* ----', js.indexOf('function steps(box)')));
  assert.ok(fn.length > 100, 'no steps() in layout.js');
  assert.doesNotMatch(fn, /set\(0\)/, 'the steps empty their box again');
  assert.match(fn, /cycles:\s*1\b/, 'the steps loop forever');
  console.log('ok - a hero demo\'s steps play once, the last step only, and never empty their box');
}

// motion-fix item 11: motion-lint FAILs a data-reveal and a data-scroll on one element (a count or a clip cover beside
// a scroll move passes: they move nothing), and a data-reveal inside a block that rises or staggers (a section's own
// reveal may hold its heading's; a count inside passes)
{
  const { execFileSync } = await import('node:child_process');
  const os = await import('node:os');
  const dir = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'motion-css-'));
  const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title><style>@media (prefers-reduced-motion: reduce){*{animation:none}}</style></head><body><main>${body}</main></body></html>`;
  const lint = (body) => { const f = path.join(dir, 'p' + Math.random().toString(36).slice(2) + '.html'); fs.writeFileSync(f, page(body)); let out; try { out = execFileSync(process.execPath, [path.join(SKILL, 'scripts/motion-lint.mjs'), f, '--json'], { encoding: 'utf8' }); } catch (e) { out = e.stdout; } return JSON.parse(out).files[0].findings.map((x) => x.id); };
  assert.ok(lint('<section><figure data-reveal="scale" data-scroll="parallax"><img alt="" src="a.jpg"></figure></section>').includes('motion-two-moves'));
  assert.ok(lint('<section><ul data-reveal="stagger" data-scroll="scrub"><li>a</li></ul></section>').includes('motion-two-moves'));
  assert.ok(!lint('<section><figure data-reveal="clip" data-scroll="parallax"><img alt="" src="a.jpg"></figure><p data-reveal="count" data-scroll="scrub">40</p></section>').includes('motion-two-moves'));
  assert.ok(lint('<section><div data-reveal="up"><ul><li><p data-reveal="up">a</p></li></ul></div></section>').includes('motion-nested-reveal'));
  assert.ok(lint('<section><div data-reveal="stagger"><figure data-reveal="scale"><img alt="" src="a.jpg"></figure></div></section>').includes('motion-nested-reveal'));
  const fine = lint('<section data-reveal="up"><h2 data-reveal="heading">a</h2><div data-reveal="stagger"><div><span data-reveal="count">4</span></div></div></section><div data-reveal="up"><p>a</p></div><p data-reveal="up">b</p>');
  assert.ok(!fine.includes('motion-nested-reveal') && !fine.includes('motion-two-moves'), fine.join(', '));
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('ok - motion-lint: one move on one element, no reveal inside a block that rises or staggers');
}

// fix-24: motion-lint lets a <details>'s ::details-content ease its block-size in any scope (a kit section's
// [data-pattern] list, a details of its own class), as motion.css does for .faq--fold; any other height still FAILs
{
  const { spawnSync } = await import('node:child_process');
  const os = await import('node:os');
  const dir = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'motion-css-'));
  const page = (css) => `<!doctype html><html lang="en"><head><style>${css}
@media (prefers-reduced-motion: reduce) { * { transition: none; } }</style></head><body><main><section><details><summary>Q</summary><p>A</p></details></section></main></body></html>`;
  const lint = (name, css) => { const f = path.join(dir, name); fs.writeFileSync(f, page(css)); const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts/motion-lint.mjs'), f, '--json'], { encoding: 'utf8' }); return JSON.parse(r.stdout).files.flatMap((x) => x.findings).map((x) => x.id); };
  try {
    assert.ok(!lint('a.html', '[data-pattern="sec-faq-x"] { & details::details-content { block-size: 0; overflow: clip; transition: block-size 300ms ease-out, content-visibility 300ms allow-discrete; } }').includes('motion-layout'), 'a kit section details disclosure FAILs motion-layout');
    assert.ok(!lint('b.html', '.fold::details-content { block-size: 0; transition: block-size 380ms ease-out; }').includes('motion-layout'), 'a classed details disclosure FAILs motion-layout');
    assert.ok(lint('c.html', '.panel { transition: height 300ms ease-out; }').includes('motion-layout'), 'a height transition no longer FAILs motion-layout');
    assert.ok(lint('d.html', '.box::details-content { transition: height 300ms ease-out; }').includes('motion-layout'), 'a height (not block-size) on details-content passes');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  console.log('ok - a details disclosure eases its block-size in any scope; other heights still FAIL motion-layout');
}
