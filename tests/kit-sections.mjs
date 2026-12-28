#!/usr/bin/env node
// The kit sections' own marks (assets/sections): what a dealt section says about itself, each read both ways by
// consistency.mjs in a real browser on fixture pages.
//   data-figure="giant"   a section[data-pattern] whose one picture is a figure set nearly as wide as the page
//                         (sec-figures-one-giant-counted-figure): no-visual takes the number as the picture, as a
//                         statement's sentence; a sentence, a small figure, a second giant or no pattern still FAIL
//   data-cards="goods"    a section[data-pattern] of a shop's goods (the product-grid sections): tiles that each show
//                         their own photograph and a price are no copies of one card (card-layout); a photograph used
//                         twice, a tile with no price or a section without the mark still FAIL
//   the audit             every kit section (assets/sections/manifest.json) read for the skill's bans, no browser: no
//                         check-icon list, no kicker above a heading, no small label in capitals or a monospace face, one
//                         .wrap a section, an h2 of 8 words at most, icons in one hue, no coloured glow (fix-19: r11
//                         builders copied a pricing section with check icons and a giant-word section with two .wrap)
//   the close and the wide rows, in a browser: the wordmark close keeps its bottom air (cramped), and the giant-word,
//                         edge-split and closing-band sections hold one .wrap (container-edges)
//   node tests/kit-sections.mjs [--no-browser]   (scratch in $TASTE_SKILL_TMP when set, else the OS temp folder; one
//   headless Chrome at a time)
import { withoutCode } from '../skills/taste-skill/scripts/lib/source-markup.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';
import { kitManifest as kitManifestAll } from '../skills/taste-skill/scripts/lib/kit-manifest.mjs';   // manifest.json and its manifest-*.json fragments

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '';

// ---------------------------------------------------------------- the audit of every kit section (no browser)
// capitals or a monospace face on a small label are banned (SKILL.md, Never); a rule set only on a lively or loud page
// (:root[data-temper]) is that temper's, and stand-in wordmarks in a logo row are logos, which keep their own look
const LOGO_ROWS = new Set(['sec-centred-line-over-logo-marquee']);
// (a builder's section letters each stand-in logo by a numbered class, as the marquee does: .n3, .w2, .m5. Such a rule
// styles one firm's name as its wordmark, wherever the logos stand: a logo wall, a client's mark on a quote card)
// code is set in the code face: a rule on a pre, code, kbd or samp element, or on the box of a drawn terminal or code
// window (.term, .terminal, .code, .cmd). The ban is the monospace label.
const CODE_FACE = /(?:^|[\s>+~])(?:[\w-]*\.(?:term|terminal|code|cmd)|pre|code|kbd|samp)(?:[.:\[][^\s,{}]*)?$/;
const WORDMARK = /^(?:&\s*)?(?:[\w.\-\[\]="]+\s+)*\.[nwm]\d\b[^,{}]*$/;
export function auditSection(id, html) {
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((x) => x[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const body = withoutCode((html.match(/<body[^>]*>([\s\S]*)<\/body>/i) || [, html])[1]);
  const words = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter((w) => /\p{L}|\d/u.test(w));
  const hits = [];
  for (const sec of body.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/gi)) {
    const wraps = [...sec[1].matchAll(/class\s*=\s*"([^"]*)"/g)].filter((c) => c[1].split(/\s+/).includes('wrap')).length;
    if (wraps > 1) hits.push(`${wraps} .wrap in one section (one holds everything; a row to the screen's edges runs out of it)`);
  }
  for (const h of body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)) { const n = words(h[1]).length; if (n > 8) hits.push(`an h2 of ${n} words`); }
  for (const k of body.matchAll(/<(p|span|div|small|strong|b|em)\b[^>]*>([^<]{1,48})<\/\1>\s*<h2\b/gi)) hits.push(`a kicker above a heading: "${k[2].trim()}"`);
  // a list whose items open with a check mark: an svg path of two strokes down and up, a check glyph, or a check class
  const CHECK = /<li\b[^>]*>\s*(?:<svg\b[^>]*>\s*<path d="[Mm]\s*[\d.]+[ ,][\d.]+\s*[lL]\s*[\d.]+[ ,][\d.]+\s*[lL]\s*[\d.]+[ ,-][\d.-]+"|<[^>]+class="[^"]*\b(?:check|tick)\b|[✓✔☑])/i;
  if (CHECK.test(body) || /li::(?:before|marker)\s*\{[^}]*content\s*:\s*["'][✓✔☑]/i.test(css)) hits.push('a check-icon list');
  for (const r of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const [, sel, decl] = r;
    if (/:root\s*:is\(\s*\[data-temper/.test(sel) || LOGO_ROWS.has(id) || WORDMARK.test(sel.trim())) continue;
    if (/text-transform\s*:\s*uppercase/i.test(decl)) hits.push(`capitals on "${sel.trim()}"`);
    if (/font(?:-family)?\s*:[^;]*(?:--font-mono|monospace)/i.test(decl) && !sel.split(',').every((x) => CODE_FACE.test(x.trim()))) hits.push(`a monospace face on "${sel.trim()}"`);
    for (const g of decl.matchAll(/box-shadow\s*:\s*([^;]*)/gi)) {
      const blur = Math.max(0, ...[...g[1].matchAll(/-?[\d.]+(?:px)?\s+-?[\d.]+(?:px)?\s+([\d.]+)px/g)].map((x) => +x[1]));
      if (blur >= 24 && /accent|--brand|#(?!0{3,6}\b)[0-9a-f]{3,6}\b|rgba?\(\s*(?!0\s*[, ]\s*0\s*[, ]\s*0|20 21 25)/i.test(g[1])) hits.push(`a coloured glow on "${sel.trim()}": ${g[1].trim().slice(0, 60)}`);
    }
    if (/(?:radial-gradient|drop-shadow)\([^;]*(?:accent|--brand)/i.test(decl)) hits.push(`a coloured glow on "${sel.trim()}"`);
  }
  // icons in one hue: the colours an inline svg sets on itself (currentColor and none aside)
  const hues = new Set();
  for (const sv of body.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)) if (!/data-logo/.test(sv[0])) for (const c of sv[0].matchAll(/(?:fill|stroke|stop-color|color)\s*[=:]\s*"?\s*(#[0-9a-f]{3,8}|rgb[^)"]*\)|var\(--[a-z-]+\))/gi)) hues.add(c[1].toLowerCase());
  if (hues.size >= 3) hits.push('icons in ' + hues.size + ' hues: ' + [...hues].join(' '));
  return hits;
}
{
  const manifest = kitManifestAll();
  const found = manifest.map((m) => [m.id, auditSection(m.id, fs.readFileSync(path.join(SKILL, m.file), 'utf8'))]).filter(([, h]) => h.length);
  assert.deepEqual(found, [], 'kit sections against the skill\'s bans:\n' + found.map(([id, h]) => id + ': ' + h.join('; ')).join('\n'));
  // the other way: each ban is seen
  const bad = {
    'a check-icon list': '<section><div class="wrap"><h2>Plans</h2><ul><li><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Ten calls</li></ul></div></section>',
    '.wrap in one section': '<section><div class="wrap"><h2>Plans</h2></div><div class="wrap"><p>More</p></div></section>',
    'kicker': '<section><div class="wrap"><p class="eyebrow">Pricing</p><h2>Plans</h2></div></section>',
    'h2 of 9': '<section><div class="wrap"><h2>One two three four five six seven eight nine</h2></div></section>',
    'capitals': '<style>[data-pattern="x"] { & .label { font-size: 13px; text-transform: uppercase; } }</style><section><div class="wrap"><h2>Plans</h2></div></section>',
    'monospace': '<style>[data-pattern="x"] .tag { font-family: var(--font-mono); }</style><section><div class="wrap"><h2>Plans</h2></div></section>',
    'glow': '<style>[data-pattern="x"] .view { box-shadow: 0 30px 80px color-mix(in oklab, var(--accent) 40%, transparent); }</style><section><div class="wrap"><h2>Plans</h2></div></section>',
    'hues': '<section><div class="wrap"><h2>Plans</h2><svg><path stroke="#e11"/></svg><svg><path stroke="#1e1"/></svg><svg><path stroke="#11e"/></svg></div></section>',
  };
  for (const [ban, html] of Object.entries(bad)) assert.ok(auditSection('x', html).length === 1, ban + ': ' + JSON.stringify(auditSection('x', html)));
  assert.deepEqual(auditSection('x', '<style>:root:is([data-temper="lively"], [data-temper="loud"]) [data-pattern="x"] .w { text-transform: uppercase; }</style><section><div class="wrap"><h2>Plans</h2><ul><li>Ten calls</li></ul></div></section>'), [], 'capitals set for a lively page only');
  ok(`the audit: ${manifest.length} kit sections carry no check-icon list, kicker, small label in capitals or monospace, second .wrap, long h2, rainbow of icons or glow; each ban is seen on a bad section`);
}
// ---------------------------------------------------------------- kit section classes against the kit's own (no browser)
// r11 Tempo, Ostra: a copied kit section's .stage took ui/cards.css's .stage (its children turned absolute) and its .n met
// a code fragment's .n. A kit section never styles a class the kit's stylesheets lay out at the top level for another
// part: the card stage, panel and plan (ui/cards.css) and the fragments' one-letter token classes
{
  const TAKEN = ['stage', 'n', 'c', 'f', 'k', 's', 'ln'];
  const manifest = kitManifestAll();
  const hits = [];
  for (const m of manifest) {
    const css = ((fs.readFileSync(path.join(SKILL, m.file), 'utf8').match(/<style data-section>([\s\S]*?)<\/style>/) || [, ''])[1]).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const c of TAKEN) if (new RegExp('\\.' + c + '(?![\\w-])').test(css)) hits.push(m.id + ' .' + c);
  }
  assert.deepEqual(hits, [], 'kit sections style a class the kit lays out for another part: ' + hits.join(', '));
  assert.ok(/^\.stage > \* \{ position: absolute/m.test(fs.readFileSync(path.join(SKILL, 'assets/ui/cards.css'), 'utf8')), 'the card stage rule moved: check the list of taken classes');
  ok('kit section classes: none styles .stage, .n or another class the kit lays out for another part (the r11 collisions)');
}
// ---------------------------------------------------------------- the dealt scene's stage (no browser)
// r11 Pebble, Tempo, Ostra waived no-visual, empty-band, empty-area, one-section and cramped on the scene they were dealt;
// Fika, Kanto and Lumen built the relay and the window scene. On a section that holds a kit scene those checks are a
// WARN (lib/scene-stage.mjs); on any other section, or a scene id the kit does not ship, they stay FAILs
{
  const { sceneStage, STAGE_CHECKS } = await import(new URL('../skills/taste-skill/scripts/lib/scene-stage.mjs', import.meta.url).href);
  for (const scene of ['dot-becomes-the-full-stop', 'letter-bar-floods-the-ground', 'window-relay-with-stamps', 'window-names-its-parts']) {
    const html = `<main><section id="work"><div class="wrap"><h2>Work</h2></div></section><section class="sc scene" id="stage" data-big-scene="${scene}"><div class="scene-stage"></div></section><section id="next"><div class="wrap"><h2>Next</h2></div></section></main>`;
    const f = [...STAGE_CHECKS].map((check) => ({ check, sev: 'FAIL', sel: check === 'empty-band' ? 'section#stage / section#next' : 'section#stage', msg: 'r11' }));
    const out = sceneStage([...f, { check: 'no-visual', sev: 'FAIL', sel: 'section#work', msg: 'plain' }, { check: 'links', sev: 'FAIL', sel: 'section#stage', msg: 'a dead link' }], html);
    assert.ok(out.slice(0, f.length).every((x) => x.sev === 'WARN' && x.msg.includes(scene)), scene + ': ' + JSON.stringify(out));
    assert.deepEqual(out.slice(f.length).map((x) => x.sev), ['FAIL', 'FAIL'], scene + ': a plain section or another check lost its FAIL');
    const own = sceneStage(f, html.replace(`data-big-scene="${scene}"`, 'data-big-scene="my-own-scene"'));
    assert.ok(own.every((x) => x.sev === 'FAIL'), scene + ': a scene id the kit does not ship lost its FAILs');
  }
  // fix-20: a big kit section (manifest big: true) is the page's held stage as the kit ships it, as a kit scene is; a
  // pattern that does not hold its stage keeps its FAILs
  {
    const html = (id) => `<main><section class="section" id="night" data-pattern="${id}" data-align="centre"><div class="wrap"><h2>One night</h2></div></section></main>`;
    const f = [{ check: 'no-visual', sev: 'FAIL', sel: 'section#night', msg: 'type only' }, { check: 'section-height', sev: 'FAIL', sel: 'section#night', msg: 'held' }, { check: 'links', sev: 'FAIL', sel: 'section#night', msg: 'a dead link' }];
    assert.deepEqual(sceneStage(f, html('sec-pinned-giant-word-sequence')).map((x) => x.sev), ['WARN', 'WARN', 'FAIL'], 'the giant word sequence is no held stage to scene-stage');
    assert.deepEqual(sceneStage(f, html('sec-sticky-notched-media-beside-text-steps')).map((x) => x.sev), ['FAIL', 'FAIL', 'FAIL'], 'a pattern that holds no stage lost its FAILs');
  }
  ok('the dealt scene\'s stage: no-visual, empty-band, empty-area, one-section, cramped and section-height are a WARN on a kit scene\'s section (the four r11 scenes), FAILs on a plain section, another check or a scene of the builder\'s own');
}
// ---------------------------------------------------------------- a kit section copied into a page (no browser)
// r12 Oriel: the menu section's selected dot grew from scale 0, so its CSS FAILed motion-scale-zero once it stood in a
// page (the kit's own files are skipped by the gate, a copy is not). Every kit section, read as a page's copy, keeps
// that rule; the same dot written from scale 0 again FAILs
{
  const { spawnSync } = await import('node:child_process');
  const dir = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'kit-copied-'));
  // the copies stand where a page keeps the kit (assets/sections, assets/parts), so their links to the kit's motion.css
  // resolve as on a page
  const into = path.join(dir, 'assets', 'sections'), intoParts = path.join(dir, 'assets', 'parts');
  fs.mkdirSync(into, { recursive: true }); fs.mkdirSync(intoParts, { recursive: true });
  const src = path.join(SKILL, 'assets', 'sections');
  const names = fs.readdirSync(src).filter((n) => /^sec-.*\.html$/.test(n));
  for (const n of names) fs.writeFileSync(path.join(into, n), fs.readFileSync(path.join(src, n), 'utf8') + '\n<!-- copied into a page -->\n');
  const menu = 'sec-menu-offer-serif-category-words-photo-cards.html';
  const old = fs.readFileSync(path.join(src, menu), 'utf8').replace('scale: .6; opacity: 0;', 'scale: 0;');
  assert.ok(old.includes('scale: 0;'), 'the menu section no longer holds the dot this test rewrites');
  fs.writeFileSync(path.join(into, 'old-menu.html'), old + '\n<!-- copied into a page -->\n');
  // (in batches: one command line holds about 32k characters on Windows)
  const lint = (files) => { const out = { files: [] }; for (let i = 0; i < files.length; i += 60) { const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts/motion-lint.mjs'), ...files.slice(i, i + 60), '--json'], { encoding: 'utf8', windowsHide: true, timeout: 240000, maxBuffer: 64 * 1024 * 1024 }); assert.ok(r.stdout, 'motion-lint did not run: ' + (r.error || r.stderr)); out.files.push(...JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).files); } return out; };
  const rep = lint([...names, 'old-menu.html'].map((n) => path.join(into, n)));
  const zero = rep.files.filter((x) => x.findings.some((y) => y.id === 'motion-scale-zero')).map((x) => path.basename(x.file));
  assert.deepEqual(zero, ['old-menu.html'], 'kit sections that grow something from scale 0 once copied: ' + zero.join(', '));
  // r13 Seamline, Osteria Lume (notes 4, 17): no kit section and no part (nav, footer, close) FAILs motion-lint once
  // copied into a page
  const failing = (files) => files.filter((x) => path.basename(x.file) !== 'old-menu.html' && x.findings.some((y) => y.sev === 'FAIL')).map((x) => path.basename(x.file) + ' ' + x.findings.filter((y) => y.sev === 'FAIL').map((y) => y.id).join(','));
  assert.deepEqual(failing(rep.files), [], 'kit sections that FAIL motion-lint once copied: ' + failing(rep.files).join('; '));
  const partsSrc = path.join(SKILL, 'assets', 'parts');
  const parts = fs.readdirSync(partsSrc).filter((n) => /^(nav|footer|close)-.*\.html$/.test(n));
  for (const n of parts) fs.writeFileSync(path.join(intoParts, n), fs.readFileSync(path.join(partsSrc, n), 'utf8') + '\n<!-- copied into a page -->\n');
  const repParts = lint(parts.map((n) => path.join(intoParts, n)));
  assert.deepEqual(failing(repParts.files), [], 'parts that FAIL motion-lint once copied: ' + failing(repParts.files).join('; '));
  fs.rmSync(dir, { recursive: true, force: true });
  ok(names.length + ' kit sections and ' + parts.length + ' parts copied into a page pass motion-lint with no FAIL; the menu dot written from scale 0 FAILs motion-scale-zero');
}
// ---------------------------------------------------------------- a kit section's own heading alignment (no browser)
// r13 Seamline (note 2): the plan said "heading on the left" for a kit section whose own style centres its heading, so
// the builder's data-align="centre" FAILed pattern-align. A kit section whose style centres its h2 or its head block
// says so on its <section> (data-align="centre"), and the plan deals it centred
{
  const { patternAlign } = await import('../skills/taste-skill/scripts/lib/pattern-check.mjs');
  const off = [];
  for (const m of kitManifestAll()) {
    if (!m.id.startsWith('sec-')) continue;
    let src = ''; try { src = fs.readFileSync(path.join(SKILL, m.file || ('assets/sections/' + m.id + '.html')), 'utf8'); } catch { continue; }
    const style = (src.match(/<style data-section>([\s\S]*?)<\/style>/) || ['', ''])[1];
    const centres = [...style.matchAll(/([^{};]+)\{([^{}]*)\}/g)].some((r) => /text-align:\s*center/.test(r[2]) && /(^|[\s.&>])(h2|\.head\b|\.section-head|[\w-]*head[\w-]*|\.wrap\b|__title|__heading)/.test(r[1]) && !/h3|h4|figcaption|button|\.btn|li\b|small|label|td|th\b|@media/.test(r[1]));
    if (centres && patternAlign(m.id) !== 'centre') off.push(m.id);
  }
  assert.deepEqual(off, [], 'kit sections that centre their heading and are dealt with the page\'s alignment: ' + off.join(', '));
  ok('a kit section whose style centres its heading carries data-align="centre" and is dealt centred (the r13 stepper)');
}
// r13 Osteria Lume (note 19): the booking bar that rides under the nav covered the scene's names. While a scene's stage
// is held, scenes/lib.js sets <html data-sc-held> (and clears it at rest and out of range), and scenes.css lets the
// riding bar step aside
{
  const lib = fs.readFileSync(path.join(SKILL, 'assets/scenes/lib.js'), 'utf8'), css = fs.readFileSync(path.join(SKILL, 'assets/scenes/scenes.css'), 'utf8');
  assert.match(lib, /toggleAttribute\('data-sc-held', on\)/, 'lib.js no longer marks the held stage');
  assert.match(lib, /const toRest = \(\) => \{\s*held\(false\);/, 'a scene at rest leaves the mark on');
  assert.match(lib, /else held\(false\)/, 'a scene out of range leaves the mark on');
  assert.match(css, /html\[data-sc-held\] main > \.book-ride \{ opacity: 0;[^}]*pointer-events: none;/, 'scenes.css does not move the riding bar aside');
  ok('a held scene marks <html data-sc-held> and the riding booking bar steps aside (no bar over the scene\'s words)');
}
// r13 Kessler (note 26): the type-flip scene set capitals on a quiet page. scenes.css keeps every scene's words in the
// page's own case unless the page is lively or loud; seven scenes still write capitals for those pages
{
  const css = fs.readFileSync(path.join(SKILL, 'assets/scenes/scenes.css'), 'utf8');
  assert.match(css, /html:not\(\[data-temper="lively"\], \[data-temper="loud"\]\) \[data-big-scene\] \* \{ text-transform: none !important; \}/, 'scenes.css lets a scene set capitals on a quiet page');
  ok('a scene sets no capitals on a quiet page (scenes.css): its words keep the page\'s case');
}
// r13 Osteria Lume (note 18): the visit sign-off's giant h2 (up to 240px) FAILed heading-scale against the h1. A kit
// section whose h2 is its giant display line (a size that can pass 160px) says so, data-heading="giant" on its section,
// and the gate sets that line at its own size
{
  const off = [];
  for (const m of kitManifestAll()) {
    if (!m.id.startsWith('sec-')) continue;
    let src = ''; try { src = fs.readFileSync(path.join(SKILL, m.file || ('assets/sections/' + m.id + '.html')), 'utf8'); } catch { continue; }
    const style = (src.match(/<style data-section>([\s\S]*?)<\/style>/) || ['', ''])[1];
    const giant = [...style.matchAll(/(?:^|[\s&>])h2\s*\{[^}]*font-size:\s*clamp\([^,]+,[^,]+,\s*(\d+)px\)/g)].some((x) => Number(x[1]) >= 160);
    const sec = (src.match(new RegExp('<section[^>]*data-pattern="' + m.id + '"[^>]*>')) || [''])[0];
    if (giant && !/data-heading="giant"/.test(sec)) off.push(m.id);
  }
  assert.deepEqual(off, [], 'kit sections with a giant h2 and no data-heading="giant": ' + off.join(', '));
  assert.ok(/data-heading=\\?"giant\\?"/.test(fs.readFileSync(path.join(SKILL, 'scripts/consistency.mjs'), 'utf8')), 'heading-scale no longer reads data-heading="giant"');
  ok('a kit section whose h2 is a giant display line says data-heading="giant", and heading-scale sets it at its own size');
}
// ---------------------------------------------------------------- numbered cards and the kit's h3 (no browser)
// r12 Pebble: three cards numbered 1, 2, 3 read as a stat strip (copy-stat-strip; only 01, 02 were step numbers), and
// the 52px h3 of two kit sections stood over a lively page's 48px h2. A run of plain numbers counting up from 1 is step
// numbers; three figures are still a strip. A kit h3 that can pass 44px is bound to the page's h2 (--t-h2)
{
  const { spawnSync } = await import('node:child_process');
  const dir = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'kit-cards-'));
  const strip = (name, nums) => {
    const f = path.join(dir, name + '.html');
    fs.writeFileSync(f, `<!doctype html><html lang="en"><head><title>Pebble habits</title></head><body><main><section><h1>Habits in one tap</h1><p>Log a habit with one tap and see the week on one screen.</p></section>
<section id="how"><h2>Three taps a day</h2><ol>${nums.map((n, i) => `<li><b>${n}</b><h3>${['Pick', 'Tap', 'Rest'][i]}</h3></li>`).join('')}</ol></section></main></body></html>`);
    const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts/copy-lint.mjs'), f, '--json'], { encoding: 'utf8', windowsHide: true, timeout: 120000 });
    return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).files[0].findings.filter((x) => x.id === 'copy-stat-strip').length;
  };
  assert.equal(strip('steps', ['1', '2', '3']), 0, 'cards numbered 1, 2, 3 read as a stat strip');
  assert.equal(strip('steps-dot', ['1.', '2.', '3.']), 0, 'cards numbered 1., 2., 3. read as a stat strip');
  assert.equal(strip('stats', ['98%', '12k', '4.9']), 1, 'three figures are a stat strip');
  assert.equal(strip('counts', ['3', '7', '12']), 1, 'three counts that do not count up from 1 are a stat strip');
  fs.rmSync(dir, { recursive: true, force: true });
  const big = (css) => [...css.matchAll(/&\s*h3\s*\{[^}]*font-size:\s*([^;]+);/g)].map((m) => m[1]).filter((v) => Math.max(0, ...[...v.matchAll(/(\d+(?:\.\d+)?)px/g)].map((x) => +x[1])) > 44 && !/var\(--t-h2\)/.test(v));
  const src = path.join(SKILL, 'assets', 'sections');
  const over = fs.readdirSync(src).filter((n) => /^sec-.*\.html$/.test(n)).filter((n) => big(fs.readFileSync(path.join(src, n), 'utf8')).length);
  assert.deepEqual(over, [], 'kit sections whose h3 can stand over a lively h2 (48px): ' + over.join(', '));
  assert.equal(big('x { & h3 { font-size: clamp(36px, 3.6vw, 52px); } }').length, 1);
  ok('numbered cards (1, 2, 3) are step numbers to copy-stat-strip, three figures still a strip; no kit h3 can pass 44px unless it is bound to --t-h2');
}
if (process.argv.includes('--no-browser')) { console.log('kit-sections: browser checks skipped (--no-browser)'); process.exit(0); }
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'kit-sections-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');

const page = (body) => `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Halde: coffee roasted in Leipzig</title><link rel="stylesheet" href="assets/system.css">
<style>.giant{font:900 400px/.8 Georgia,serif;white-space:nowrap;margin-top:56px}.small{font:400 60px/1 Georgia,serif;margin-top:56px}
.goods{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;list-style:none;padding:0;margin:0}.tile img{display:block;width:100%;height:280px;object-fit:cover}</style></head><body><main>
<section class="hero section"><div class="wrap"><h1>Coffee roasted in Leipzig every Tuesday</h1><img src="assets/layout/img/photo-1068.jpg" alt="The roastery" style="display:block;width:100%;height:420px;object-fit:cover;margin-top:40px"></div></section>
${body}
<section class="section" id="visit"><div class="wrap"><h2>Visit the bar</h2><p>Open from eight, Tuesday to Sunday.</p><img src="assets/layout/img/photo-465.jpg" alt="The bar" style="display:block;width:100%;height:360px;object-fit:cover"></div></section></main></body></html>`;
async function check(name, body) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, page(body));
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--no-rules', '--no-motion', '--profile', profile, '--out', path.join(TMP, name)], TMP, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).widths.flatMap((w) => w.findings);
}
const show = (f) => JSON.stringify(f.map((x) => `${x.check} ${x.sev} ${x.sel}: ${x.msg}`), null, 1);
const at = (f, check, id) => f.filter((x) => x.check === check && x.sev === 'FAIL' && (x.sel || '').includes('#' + id));

// ---------------------------------------------------------------- data-figure="giant"
const giant = (id, attrs, fig, cls = 'giant') => `<section class="section" id="${id}"${attrs}><div class="wrap"><h2>Sunday was our busiest night</h2><div class="${cls}"${fig}>64,112</div><p>Commanders in orbit at once, without a queue.</p></div></section>`;
if (!ONLY || ONLY === 'giant') {
  const PAT = ' data-pattern="sec-figures-one-giant-counted-figure"';
  const f = await check('giant', giant('g1', PAT, ' data-figure="giant"') + giant('g2', PAT, ' data-figure="giant"'));
  assert.deepEqual(at(f, 'no-visual', 'g1').map((x) => x.msg), [], 'the first giant figure in its pattern is the picture: ' + show(at(f, 'no-visual', 'g1')));
  assert.ok(at(f, 'no-visual', 'g2').length === 1, 'a second giant figure on the page: ' + show(f.filter((x) => x.check === 'no-visual')));
  const g = await check('giant-not', giant('g1', '', ' data-figure="giant"') + giant('g2', PAT, '')
    + `<section class="section" id="g3"${PAT}><div class="wrap"><h2>Sunday was our busiest night</h2><div class="giant" data-figure="giant" style="font-size:120px">Busy night</div><p>Commanders in orbit at once.</p></div></section>`
    + giant('g4', PAT, ' data-figure="giant"', 'small'));
  for (const [id, why] of [['g1', 'no data-pattern'], ['g2', 'no data-figure'], ['g3', 'words, not a figure'], ['g4', 'a figure under twice the h2']])
    assert.ok(at(g, 'no-visual', id).length === 1, `${why}: ` + show(g.filter((x) => x.check === 'no-visual')));
  ok('no-visual: a data-figure="giant" figure in a section[data-pattern] is its picture; a second one, no pattern, no mark, words or a small figure still FAIL');
}

// ---------------------------------------------------------------- data-cards="goods"
const tile = (img, name, price) => `<li class="tile"><img src="assets/layout/img/photo-${img}.jpg" alt="${name}"><h3>${name}</h3>${price ? `<p>${price}</p>` : '<p>Roasted on Tuesday</p>'}</li>`;
const goods = (id, attrs, imgs, priced = true) => `<section class="section" id="${id}"${attrs}><div class="wrap"><h2>Roasted this week</h2><ul class="goods">${imgs.map((n, i) => tile(n, ['Kenya Kiambu', 'Peru Cajamarca', 'Brazil Mogiana', 'Ethiopia Guji'][i], priced ? `€${14 + i}` : '')).join('')}</ul></div></section>`;
if (!ONLY || ONLY === 'goods') {
  const PAT = ' data-pattern="sec-product-grid-mood-photo-break" data-cards="goods"';
  const f = await check('goods', goods('c1', PAT, [1068, 1081, 559, 509]) + goods('c2', ' data-pattern="sec-product-grid-mood-photo-break"', [650, 855, 887, 923])
    + goods('c3', PAT, [949, 954, 949, 954]) + goods('c4', PAT, [1068, 1081, 559, 509], false));
  const copies = (id) => at(f, 'card-layout', id).filter((x) => /copies of one card/.test(x.msg));
  assert.deepEqual(copies('c1').map((x) => x.msg), [], 'four goods, each its own photograph and price: ' + show(copies('c1')));
  for (const [id, why] of [['c2', 'no data-cards'], ['c3', 'a photograph used twice'], ['c4', 'no prices']])
    assert.ok(copies(id).length === 1, `${why}: ` + show(f.filter((x) => x.check === 'card-layout')));
  ok('card-layout: goods in a section[data-pattern][data-cards="goods"] with their own photographs and prices are no copies; without the mark, a photograph twice or no prices still FAIL');
}
// ---------------------------------------------------------------- the wordmark close and the wide rows, mounted
// a kit section copied as a builder copies it: its <style data-section> in the head, its <section> in main after a hero
// and a plain section (the close last), its pictures from assets/
const mount = (id, tweak = (x) => x) => {
  const html = fs.readFileSync(path.join(SKILL, 'assets/sections', id + '.html'), 'utf8');
  return { style: tweak((html.match(/<style data-section>([\s\S]*?)<\/style>/) || [, ''])[1]), section: tweak(html.match(/<section\b[\s\S]*<\/section>/)[0].replace(/\.\.\//g, 'assets/')) };
};
// rules: the rule checks at 1440 (cramped); without them the layout's own tests run as the gate's quick check does
// (the rule flags leave out the container tests, which read the one .wrap of a section)
async function mounted(name, parts, rules = true) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, `<!doctype html><html lang="en" data-type="service"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Field Office: buildings and brands</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css"><style>${parts.map((x) => x.style).join('\n')}</style></head><body><main>
<section class="hero section"><div class="wrap"><h1>Buildings and brands from Leipzig</h1><img src="assets/layout/img/photo-1068.jpg" alt="The studio" style="display:block;width:100%;height:420px;object-fit:cover;margin-top:40px"></div></section>
<section class="section" id="work"><div class="wrap"><h2>Four projects a year</h2><p>We take on four new projects a year, each from the first sketch to the opening.</p></div></section>
${parts.map((x) => x.section).join('\n')}</main><footer class="footer"><div class="wrap"><p>Field Office</p></div></footer></body></html>`);
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--no-motion', ...(rules ? ['--rules-widths', '1440', '--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-story', '--no-choices'] : []), '--profile', profile, '--out', path.join(TMP, name)], TMP, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).widths.flatMap((w) => w.findings);
}
// ---------------------------------------------------------------- a heading with inline icon tiles is no zigzag
// r11 Tempo: sec-statement-inline-icon-tiles-over-app-window's heading (icon tiles set in its lines, taller than the
// words) FAILed stagger as "a headline broken across columns"; a heading whose lines really start apart still FAILs
if (!ONLY || ONLY === 'tiles') {
  const tile = '<span style="display:inline-flex;align-items:center;justify-content:center;width:84px;height:84px;vertical-align:middle;margin-inline:12px;border-radius:16px;background:#e7e5df"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M4 4h16v16H4z" fill="#333"/></svg></span>';
  const head = (id, h2) => `<section class="section" id="${id}"><div class="wrap"><h2 style="font-size:64px;line-height:1.1;max-width:900px">${h2}</h2><p>Edit the ranges and the page follows.</p></div></section>`;
  const f = await check('tiles', head('t1', `Edit ${tile} the ranges, then ${tile} scroll the preview`) + head('t2', '<span style="display:block">Edit the ranges</span><span style="display:block;margin-left:360px">then scroll</span><span style="display:block">the preview</span>'));
  assert.deepEqual(at(f, 'stagger', 't1').map((x) => x.msg), [], 'a heading with inline icon tiles read as a zigzag: ' + show(at(f, 'stagger', 't1')));
  assert.ok(f.some((x) => x.check === 'stagger' && x.sev === 'FAIL' && /t2|then scroll/.test((x.sel || '') + (x.text || '') + x.msg)), 'a heading broken across columns passed: ' + show(f.filter((x) => x.check === 'stagger')));
  ok('stagger: a heading with icon tiles set in its lines passes; one whose lines start apart still FAILs');
}
if (!ONLY || ONLY === 'wide') {
  const CLOSE = 'sec-close-cta-wordmark-rises-under-action';
  const pad = (f) => f.filter((x) => x.check === 'cramped' && x.sev === 'FAIL' && /padded bottom/.test(x.msg) && /Have a building in mind/.test(x.sel || ''));
  const now = await mounted('close-word', [mount(CLOSE)]);
  assert.deepEqual(pad(now).map((x) => x.msg), [], 'the wordmark close is cramped at its foot: ' + show(pad(now)));
  // the other way: the r11 file set its bottom padding to 0
  const was = await mounted('close-word-0', [mount(CLOSE, (x) => x.replace(/(\[data-pattern="sec-close-cta-wordmark-rises-under-action"\] \{)/, '$1\n  padding-bottom: 0 !important;'))]);
  assert.ok(pad(was).length === 1, 'a wordmark close with no bottom padding passed: ' + show(was.filter((x) => x.check === 'cramped')));
  ok('cramped: the wordmark close keeps the page\'s bottom air; with its padding at 0 (r11) it FAILs');
  const WIDE = ['sec-pinned-giant-word-sequence', 'sec-edge-split-title-above-full-width-media', 'sec-split-title-closing-on-growing-media'];
  const twoWraps = (f) => f.filter((x) => x.check === 'container-edges' && x.sev === 'FAIL' && /wraps and needs one child/.test(x.msg));
  const wide = await mounted('one-wrap', WIDE.map((id) => mount(id)), false);
  assert.deepEqual(twoWraps(wide).map((x) => x.msg), [], 'a wide kit section with more than one .wrap: ' + show(twoWraps(wide)));
  // the other way: the giant-word section as r11 copied it, its heading and its steps in two .wrap
  const old = mount(WIDE[0], (x) => x.replace(/<div data-scroll="steps">\s*<div class="verbs">/, '</div>\n  <div data-scroll="steps">\n    <div class="wrap verbs">').replace(/<\/div>\s*<\/div>\s*<\/section>$/, '</div>\n</section>'));
  assert.ok(/<\/div>\s*<div data-scroll="steps">\s*<div class="wrap verbs">/.test(old.section), 'the r11 markup was not rebuilt: ' + old.section.slice(0, 400));
  const two = await mounted('two-wraps', [old], false);
  assert.ok(twoWraps(two).length === 1, 'two .wrap in the giant-word section passed: ' + show(two.filter((x) => /wrap|container/.test(x.check + x.msg))));
  ok('container-edges: the giant-word, edge-split and closing-band sections hold one .wrap with their wide rows inside it; the r11 giant-word markup (two .wrap) FAILs');
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log('kit-sections: all checks passed');
