#!/usr/bin/env node
/*
  taste-skill inspect.mjs - the close look: every visual on the page cut out at 2x, with what can be measured in it.

    node <skill>/scripts/inspect.mjs <page.html | folder | http://localhost:5173/> [--out .taste-skill/inspect] [--round]
         [--strip] [--root <dir>] [--profile <chrome dir>] [--port 5300]

  The gate measures rules on the whole page, and a whole-page screenshot shrinks every drawing until a crude one looks
  acceptable. This renders the page in one headless Chrome at 1440x900 and at 390x844, both at device pixel ratio 2, and
  cuts out every visual: an inline svg larger than 48x48 css px, an img, picture, canvas or video (its poster), and
  every element the kit marks as a picture or a product view ([data-visual], [data-ui], [data-picture], [data-subject],
  [data-mascot], [data-object], [data-diagram], [data-chart], [data-figure], .hero__window, .ui-win, .ui-panel, the
  device frames, .frame, .ly-pic, a figure in a [data-own] section). A drawing that fills most of a marked frame is cut
  as the drawing, with the mark as its frame. The 24 largest per width are kept. A crop is the visual and its frame
  (the nearest panel, figure or card around it) with 24 css px around it, at 2x. Every section is also cut at 1x, at 1440.

  Writes to --out (default: .taste-skill/inspect in the project folder):
    visuals-1440.jpg, visuals-390.jpg   contact sheets, each crop labelled with its id (D1.. at 1440, M1.. at 390)
    d01.png .. m01.png ..               the crops at 2x: open each at full size
    sections-1440.jpg                   every section at 1x, labelled S1..
    moments-1440.jpg                    the filmed strip: with motion on, six frames across every stage the page holds
                                        on screen (F1..: how long it is held and how much of the screen changes in it)
                                        and across every other scroll part ([data-scroll], [data-moment]) as it passes
    strip-1440.jpg                      with --round (or --strip): the whole page scrolled by real wheel input (100px
                                        ticks) with motion on, a frame every half screen, numbered, 30 at most: the
                                        hand-overs between sections and the hero's exit, where the moments do not look
    inspect.md                          per visual: id, file, selector, kind, size and measured hints, then the finish
                                        questions of references/craft-checklist.json for the kinds on the page
    inspect.json                        the same, as data
  The hints are observations, never scores: the share of its frame the drawn content covers and the empty margin
  around it (the crop's pixels against the frame's ground colour; borders, rules and edge bars left out); for an svg its
  shapes, fills, gradients, filters, patterns, clips, stroke widths and shape sizes; for a raster its file against its
  drawn size at 2x and a placeholder (by name, mark or an empty picture); for a product view, diagram or figure its text
  items, rows, font sizes, saturated colours, a selected state and text cut by its edge; for each, its largest drawn
  tone against its ground and its frame against the page.

  --round also appends a round to .taste-skill/polish.md (made when missing): the time, the page's fingerprint (the
  gate's own: gate.mjs --fingerprint), the sheets and crops, and an empty **Changed** list for the builder to fill in
  after looking. A page whose fingerprint is the last round's is not a new round: --round says so, renders nothing,
  writes nothing and exits 1. .taste-skill/polish.json keeps a line snapshot of the page's own files (kit copies left out) for the
  gate's polish-stale test, and the round's sheets are copied to <out>/round-<n>/ so rounds can be compared. The gate
  reads the record once every other check passes (gate.mjs, the polish step): polish-missing (no round), polish-once
  (one round; no round before the last lists a change; or the page did not change after a round that lists one),
  polish-stale (the page changed after the last round by more than small edits: other sections, or more than 5% or 80
  of its own lines). The record functions are exported for the gate; importing this file runs nothing.

  One headless Chrome (WebGL on the CPU) over a pipe, a fresh profile under --profile (or the temp folder) removed when
  it closes (scripts/lib/browser.mjs); a file is served on 127.0.0.1 as shoot.mjs serves it (scripts/lib/serve.mjs),
  and so are the sheets, from --out; every file is written through scripts/lib/files.mjs (never through a link).
  Exit 0 when written, 1 on an error or a --round of the page unchanged since the last round (nothing written).
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { startChrome, CPU_GL } from './lib/browser.mjs';
import { serveFolder, pageRoot } from './lib/serve.mjs';
import { writeFile, ensureDir, copyFile } from './lib/files.mjs';
import { runNode } from './lib/proc.mjs';
import { FRAME_SHARE } from './craft-checks.mjs';
import { bigMoments, bigEnough, bigVerdict, stageLib, BIG, CHANGE_MIN, FRAMES } from './lib/motion-stage.mjs';

const SELF = fileURLToPath(import.meta.url);
const HERE = path.dirname(SELF);
const SKILL = path.join(HERE, '..');
const slash = (p) => p.split(path.sep).join('/');
const hash8 = (t) => crypto.createHash('sha1').update(t).digest('hex').slice(0, 8);

/* ================================================================ the polish record (read by gate.mjs) */
export const POLISH_FILE = 'polish.md', SNAP_FILE = 'polish.json';
// small edits after the last round: the same sections, and at most this share and number of the page's own lines
export const STALE = { share: 0.05, lines: 80 };
const BULLET = /^([-*+]|\d+[.)])\s+/;
const EMPTY_ITEM = /^(nothing|none|no changes?|n\/?a|tbd|todo|-+|<)/i;

// { text, rounds: [{ n, fp, changed: [lines] }] }: comments are not read, so the template's example is never a change
export function readPolish(file) {
  let text = '';
  try { text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); } catch { return { text: '', rounds: [] }; }
  const clean = text.replace(/<!--[\s\S]*?-->/g, '');
  const rounds = [];
  for (const part of clean.split(/^##[ \t]+Round[ \t]+/m).slice(1)) {
    const n = parseInt(part, 10);
    const fp = (part.match(/^Fingerprint:[ \t]*`?([0-9a-f]{8,40})\b/mi) || [])[1] || null;
    const tail = part.split(/^\*\*Changed\*\*.*$/m);
    const changed = tail.length > 1 ? tail.slice(1).join('\n').split(/\r?\n/).map((l) => l.trim()).filter((l) => BULLET.test(l))
      .map((l) => l.replace(BULLET, '').trim()).filter((l) => l.length >= 12 && !EMPTY_ITEM.test(l)) : [];
    rounds.push({ n: Number.isFinite(n) ? n : rounds.length + 1, fp, changed });
  }
  return { text, rounds };
}

// the section list of the page's source, in order: section and footer tags by id, else data-own, else position
export function sectionIds(html) {
  const t = String(html).replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|template|style)\b[\s\S]*?<\/\1>/gi, '');
  return [...t.matchAll(/<(section|footer)\b([^>]*)>/gi)].map((m, i) => {
    const id = (m[2].match(/\bid\s*=\s*["']?([^"'\s>]+)/i) || [])[1], own = (m[2].match(/\bdata-own\s*=\s*["']([^"']*)["']/i) || [])[1];
    return m[1].toLowerCase() + (id ? '#' + id : own ? `[${own}]` : `:${i + 1}`);
  });
}

// a project file that is a kit file as the skill ships it (by name, then by content, as gate.mjs kit-edited compares)
const normKit = (t) => t.replace(/^\uFEFF/, '').replace(/\s+/g, '').replace(/[`']/g, '"').replace(/[;,]/g, '');
let kitNames = null;
const kitHash = new Map();
function kitByName() {
  if (kitNames) return kitNames;
  kitNames = new Map();
  const go = (d, depth) => {
    let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of es) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (depth < 8 && e.name !== 'node_modules') go(p, depth + 1); }
      else { const k = e.name.toLowerCase(); if (!kitNames.has(k)) kitNames.set(k, []); kitNames.get(k).push(p); }
    }
  };
  go(path.join(SKILL, 'assets'), 0);
  return kitNames;
}
function isKitCopy(file, text) {
  const cands = kitByName().get(path.basename(file).toLowerCase()) || [];
  if (!cands.length) return false;
  const h = hash8(normKit(text));
  return cands.some((k) => { if (!kitHash.has(k)) { try { kitHash.set(k, hash8(normKit(fs.readFileSync(k, 'utf8')))); } catch { kitHash.set(k, null); } } return kitHash.get(k) === h; });
}

// the page's own files as line hashes (the kit's copies, node_modules and .taste-skill left out) and its sections
export function snapshotOf(files, dir, page) {
  const lines = {};
  for (const f of files || []) {
    if (!/\.(html?|css|m?js|cjs|jsx|tsx?|vue|svelte|astro|svg)$/i.test(f)) continue;
    const rel = path.relative(dir, f);
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel) || /(^|[\\/])(node_modules|\.taste-skill)([\\/]|$)/.test(rel)) continue;
    let t; try { if (fs.statSync(f).size > 2e6) continue; t = fs.readFileSync(f, 'utf8'); } catch { continue; }
    if (isKitCopy(f, t)) continue;
    lines[slash(rel)] = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map(hash8).join(' ');
  }
  let sections = [];
  if (page) { try { sections = sectionIds(fs.readFileSync(page, 'utf8')); } catch { /* gone */ } }
  return { sections, lines };
}
// lines changed from a to b: per file, the lines one has and the other lacks (a moved line is not a change); the larger
// of removed and added, so an edited line counts once
export function changeBetween(a, b) {
  const count = (s) => { const m = new Map(); for (const h of String(s || '').split(' ').filter(Boolean)) m.set(h, (m.get(h) || 0) + 1); return m; };
  let before = 0, removed = 0, added = 0;
  for (const f of new Set([...Object.keys(a.lines || {}), ...Object.keys(b.lines || {})])) {
    const A = count(a.lines?.[f]), B = count(b.lines?.[f]);
    for (const [k, v] of A) { before += v; removed += Math.max(0, v - (B.get(k) || 0)); }
    for (const [k, v] of B) added += Math.max(0, v - (A.get(k) || 0));
  }
  const changed = Math.max(removed, added);
  return { before, changed, share: changed / Math.max(1, before) };
}

// the round appended by --round; returns its number
export function appendRound(dot, r) {
  const file = path.join(dot, POLISH_FILE), rec = readPolish(file);
  const n = (rec.rounds.length ? Math.max(...rec.rounds.map((x) => x.n)) : 0) + 1;
  const head = '# Polish record\n\nThe close look at this page\'s own visuals, round by round. Each round, inspect.mjs --round wrote the sheets\n' +
    'and crops it names. Open them, then write under **Changed** one line per visual you changed (its id and what you\n' +
    'changed), rebuild, and run inspect.mjs --round again. The gate reads this file once every other check passes.\n';
  const body = `\n## Round ${n}, ${r.at}\n\nPage: ${r.page}\nFingerprint: ${r.fp || 'unknown'}\nSheets: ${r.sheets.join(', ')}\nCrops: ${r.crops.join(', ') || 'none'}\nNotes: ${r.notes}\n\n` +
    '**Changed**\n<!-- one line per visual you changed after looking, for example:\n- D3, the incident timeline: nine events in two lanes, the failed request selected in the accent\n- strip 7, the hand-over into the menu: the room photograph\'s foot cut where the next heading starts, so one picture at a time -->\n';
  writeFile(file, (rec.text ? rec.text.replace(/\s*$/, '\n') : head) + body);
  // the snapshot of this round's page, for the stale test (the last three rounds kept)
  const sf = path.join(dot, SNAP_FILE);
  let s = null; try { s = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch { /* the first */ }
  const rounds = [...(s && Array.isArray(s.rounds) ? s.rounds : []), { n, at: r.at, fp: r.fp || null, page: r.page, snapshot: r.snapshot }].slice(-3);
  writeFile(sf, JSON.stringify({ note: 'inspect.mjs --round: line snapshots of the page for the gate\'s polish-stale test', rounds }) + '\n');
  return n;
}

// the last round when the page is the one it looked at (the same fingerprint): --round then adds no round
export function sameAsLastRound(dot, fp) {
  if (!fp) return null;
  const R = readPolish(path.join(dot, POLISH_FILE)).rounds, last = R[R.length - 1];
  return last && last.fp === fp ? last : null;
}

// the gate's polish step: null (no record needed: nothing to say), { note } (passes, with a line to print), or a FAIL
// { check, where, msg, fix, key }. o: { dot, fp (the page's fingerprint now), current() (its snapshot now), run (the
// inspect command), open (the files to open), record (polish.md as the builder names it) }
export function polishVerdict(o) {
  const file = path.join(o.dot, POLISH_FILE), rec = readPolish(file), R = rec.rounds;
  const key = hash8(rec.text + '|' + (o.fp || ''));
  const where = o.record || '.taste-skill/polish.md';
  const fix = `run ${o.run}; open ${o.open.join(', ')} and each crop it lists at full size; under **Changed** in ${where} write one line per visual you changed (its id and what you changed); rebuild; run inspect.mjs --round again; then the quick check of the sections you changed (consistency.mjs index.html --quick --widths 1440,390) and only then the gate: a polish change that breaks a check costs a round`;
  const fail = (check, msg) => ({ check, where, msg, fix, widths: [], key, from: 'polish' });
  if (!R.length) return fail('polish-missing', `every other check passed, but this page's visuals were never looked at up close: ${where} has no round`);
  if (R.length < 2) return fail('polish-once', `${where} has one round: after looking, write under its **Changed** what you changed, rebuild, and run inspect.mjs --round again for a second look at the changed page`);
  const lists = R.slice(0, -1).map((r, i) => ({ r, next: R[i + 1] })).filter((x) => x.r.changed.length);
  if (!lists.length) return fail('polish-once', `${R.length} rounds, but no round before the last lists a change under **Changed**: write under round ${R[R.length - 2].n} what you changed for which visual, or change what its crops show and run another round`);
  if (lists.every((x) => x.r.fp && x.next.fp && x.r.fp === x.next.fp)) {
    const x = lists[lists.length - 1];
    return fail('polish-once', `round ${x.r.n} lists changes, but the page at round ${x.next.n} is the same (fingerprint ${x.r.fp}): rebuild the page with those changes, then run inspect.mjs --round again`);
  }
  const last = R[R.length - 1];
  if (last.fp && o.fp && last.fp === o.fp) return null;
  let snaps = null; try { snaps = JSON.parse(fs.readFileSync(path.join(o.dot, SNAP_FILE), 'utf8')); } catch { /* none */ }
  const s = (snaps && Array.isArray(snaps.rounds) ? snaps.rounds : []).filter((x) => x && x.snapshot && x.n === last.n && (!last.fp || x.fp === last.fp)).pop();
  if (!s) return fail('polish-stale', `the page changed after round ${last.n} (fingerprint ${last.fp || 'unknown'}, the page's now ${o.fp}), and ${SNAP_FILE} holds no snapshot of that round to measure the change: run one more round`);
  const now = o.current();
  const a = s.snapshot.sections || [], b = now.sections || [];
  if (a.join('|') !== b.join('|')) {
    const gone = a.filter((x) => !b.includes(x)), added = b.filter((x) => !a.includes(x));
    return fail('polish-stale', `the page's sections changed after round ${last.n} (${[added.length ? 'new: ' + added.slice(0, 4).join(', ') : '', gone.length ? 'gone: ' + gone.slice(0, 4).join(', ') : '', !added.length && !gone.length ? 'a new order' : ''].filter(Boolean).join('; ')}): look at the changed page in one more round`);
  }
  const ch = changeBetween(s.snapshot, now);
  if (ch.share > STALE.share || ch.changed > STALE.lines) return fail('polish-stale', `${ch.changed} of the page's ${ch.before} own lines changed after round ${last.n} (${Math.round(ch.share * 1000) / 10}%; small edits stay at ${STALE.share * 100}% and ${STALE.lines} lines or fewer): look at the changed page in one more round`);
  return { note: `the page changed a little after polish round ${last.n} (${ch.changed} of ${ch.before} own lines, the same sections): no new round needed` };
}

/* ================================================================ the CLI */
const isMain = (() => { try { const a = path.resolve(process.argv[1] || ''); return process.platform === 'win32' ? a.toLowerCase() === SELF.toLowerCase() : a === SELF; } catch { return false; } })();

async function main() {
  const args = process.argv.slice(2);
  const VALUED = new Set(['out', 'root', 'profile', 'port']);
  const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
  const target = args.find((a, i) => !a.startsWith('--') && !VALUED.has((args[i - 1] || '').replace(/^--/, '')));
  if (!target || args.includes('--help')) {
    console.error('usage: inspect.mjs <page.html | folder | http://localhost:5173/> [--out .taste-skill/inspect] [--round] [--root <dir>] [--profile <chrome dir>] [--port 5300]');
    return 1;
  }
  for (const k of VALUED) if (opt(k) === true) { console.error(`inspect: --${k} needs a value`); return 1; }
  const T0 = Date.now(), ROUND = args.includes('--round'), STRIP_ON = ROUND || args.includes('--strip'), rootArg = opt('root', null);
  const isUrl = /^https?:\/\//i.test(target);
  let file = null;
  if (isUrl) {
    let h = ''; try { h = new URL(target).hostname.toLowerCase(); } catch { /* bad */ }
    if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(h) && !/\.(localhost|test)$/.test(h)) { console.error('inspect: a local page or dev server only (localhost, 127.0.0.1, [::1], *.localhost, *.test)'); return 1; }
  } else {
    file = path.resolve(/^file:/i.test(target) ? fileURLToPath(target) : target);
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { console.error('inspect: no such page: ' + file); return 1; }
  }

  // the project and the page's fingerprint, as the gate computes them (gate.mjs --fingerprint writes nothing)
  const fpr = gateFingerprint(isUrl ? target : file, rootArg);
  const projDir = fpr && fpr.dir ? fpr.dir : file ? path.dirname(file) : process.cwd();
  const dot = path.join(projDir, '.taste-skill');
  const outArg = opt('out', null);
  const out = path.resolve(outArg || path.join(dot, 'inspect'));
  // a round of the page as it was at the last round is no new round: said before anything is rendered or removed
  const same = ROUND && fpr ? sameAsLastRound(dot, fpr.fp) : null;
  if (same) {
    const rel = (f) => slash(path.relative(process.cwd(), f)) || f;
    console.log(`inspect: the page has not changed since round ${same.n} (fingerprint ${fpr.fp}): this is not a new round, and ${rel(path.join(dot, POLISH_FILE))} is left as it is.`);
    console.log(`next: change the visuals you looked at (write under **Changed** of round ${same.n} what you change for which visual), rebuild, then run inspect.mjs --round again. Round ${same.n}'s sheets are in ${rel(path.join(out, `round-${same.n}`))}; inspect.mjs without --round looks again without a round.`);
    return 1;
  }
  ensureDir(out);
  for (const f of fs.readdirSync(out)) if (/^([dm]\d{2,}\.png|visuals-\d+\.jpg|sections-\d+\.jpg|moments-\d+\.jpg|strip-\d+\.jpg|inspect\.(md|json)|_sheet-[\w-]+\.html)$/.test(f)) fs.rmSync(path.join(out, f), { force: true });
  const tmp = path.join(out, '_tmp'); fs.rmSync(tmp, { recursive: true, force: true }); ensureDir(tmp);

  // --profile is the folder the run's profile goes in (lib/browser.mjs makes a fresh one there and removes it at close)
  const profArg = opt('profile', null);
  const profile = profArg ? inProject(String(profArg), 'inspect') : undefined;

  dbg('fingerprint', fpr && fpr.fp, 'project', projDir);
  const served = isUrl ? { url: target, close() {} } : await serveFile(file, rootArg, Number(opt('port', 5300)));
  if (!served) return 1;
  const held = {};
  const guard = setTimeout(() => { console.error('inspect: timed out after 7 minutes'); if (held.kill) held.kill(); served.close(); process.exit(1); }, 420000);
  let browser;
  try { browser = await openChrome(profile, 1440, 900, held); } catch (e) { clearTimeout(guard); served.close(); console.error('inspect: ' + e.message); return 1; }
  const views = [];
  let failed = null, film = { stages: [], parts: [] }, strip = [];
  try {
    for (const [W, VH, letter] of [[1440, 900, 'd'], [390, 844, 'm']]) {
      dbg('width', W);
      views.push(await renderWidth(browser, served.url, W, VH, letter, out, tmp, W === 1440));
    }
    // the filmed strip, last: the page once more as a visitor's browser sees it, motion on
    film = await filmMoments(browser, served.url, tmp).catch((e) => { dbg('film', e.message); return { stages: [], parts: [], error: e.message.split('\n')[0] }; });
    // the strip of the whole page, by the wheel (clean-6b item 4): with --round or --strip
    if (STRIP_ON) strip = await filmStrip(browser, served.url, tmp).catch((e) => { dbg('strip', e.message); return []; });
    await makeSheets(browser, views, out, tmp, isUrl ? target : slash(path.relative(projDir, file)), Number(opt('port', 5300)), film, strip);
  } catch (e) { failed = e; } finally {
    clearTimeout(guard);
    await browser.close();
    served.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  if (failed) { console.error('inspect: ' + (failed.stack || failed.message)); return 1; }

  const pageName = isUrl ? target : slash(path.relative(projDir, file)) || path.basename(file);
  const checklist = readChecklist();
  const relOut = (f) => slash(path.relative(projDir, path.join(out, f))) || f;
  const sheets = ['visuals-1440.jpg', 'visuals-390.jpg', ...(views[0].sections.length ? ['sections-1440.jpg'] : []), 'moments-1440.jpg', 'strip-1440.jpg'].filter((f) => fs.existsSync(path.join(out, f)));
  const md = writeNotes(views, { page: pageName, sheets, checklist, seconds: Math.round((Date.now() - T0) / 1000), film, strip });
  writeFile(path.join(out, 'inspect.md'), md);
  // the same, as data (a test or a script reads it)
  writeFile(path.join(out, 'inspect.json'), JSON.stringify({ page: pageName, at: new Date().toISOString(), seconds: Math.round((Date.now() - T0) / 1000), film: { stages: film.stages.map(({ files, ...s }) => ({ ...s, frames: files.length })), parts: film.parts.map(({ files, ...p }) => ({ ...p, frames: files.length })) }, strip: strip.map(({ file, ...f }) => f), views: views.map((v) => ({ width: v.W, found: v.found, sections: v.sections.map(({ files, ...s }) => s), visuals: v.visuals.map((x) => ({ ...x, px: x.px ? (({ groundRGB, ...p }) => p)(x.px) : null, hints: hintLines(x) })) })) }, null, 1) + '\n');
  const crops = views.flatMap((v) => v.visuals.map((x) => x.file));
  { const big = film.stages.filter((s) => s.big);
    console.log(`filmed: ${film.stages.length} held stage${film.stages.length === 1 ? '' : 's'}${film.stages.length ? ' (' + film.stages.map((s) => `${s.id} ${Math.round(s.share * 100)}% over ${s.screens} screens`).join(', ') + ')' : ''}, ${film.parts.length} other scroll part${film.parts.length === 1 ? '' : 's'}${big.length ? '' : '; no big moment: no stage is held for a screen of scroll while ' + Math.round(CHANGE_MIN * 100) + '% of the screen changes (references/motion.md, The peak)'}`); }
  console.log(`inspect: ${views.map((v) => `${v.visuals.length} visual${v.visuals.length === 1 ? '' : 's'} at ${v.W}`).join(', ')}; ${views[0].sections.length} sections at 1440 (${Math.round((Date.now() - T0) / 1000)} s)`);
  console.log(`open: ${sheets.map((f) => relOut(f)).join(', ')}, then each crop at full size; the hints are in ${relOut('inspect.md')}`);

  if (ROUND) {
    const fresh = fpr; // the page as it was rendered: the fingerprint read before the browser opened
    const snapshot = snapshotOf(fresh ? fresh.files : file ? [file] : [], projDir, file);
    const at = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    const n = appendRound(dot, { at, fp: fresh && fresh.fp, page: pageName, sheets: sheets.map(relOut), crops, notes: relOut('inspect.md'), snapshot });
    const keep = path.join(out, `round-${n}`);
    ensureDir(keep);
    for (const f of [...sheets, 'inspect.md']) copyFile(path.join(out, f), path.join(keep, f));
    const rec = slash(path.relative(process.cwd(), path.join(dot, POLISH_FILE))) || POLISH_FILE;
    console.log(`polish round ${n} appended to ${rec}${fresh && fresh.fp ? ` (fingerprint ${fresh.fp})` : ' (no fingerprint: gate.mjs --fingerprint did not answer)'}; its sheets are kept in ${relOut(`round-${n}`)}.`);
    console.log(`next: look at the sheets and crops, write under **Changed** of round ${n} what you change for which visual, rebuild, then run inspect.mjs --round again; before the gate, run consistency.mjs index.html --quick --widths 1440,390 on what you changed, so a polish change never brings a new FAIL into the last round`);
  }
  return 0;
}

// gate.mjs --fingerprint: { fp, dir, page, files } of the page as the gate's next run sees it, or null
function gateFingerprint(page, root) {
  const gate = path.join(HERE, 'gate.mjs');
  if (!fs.existsSync(gate)) return null;
  // the skill's own gate.mjs, by lib/proc.mjs (it runs nothing outside the skill's folder)
  const r = runNode(gate, ['--fingerprint', page, ...(root ? ['--root', String(root)] : [])], { cwd: process.cwd(), encoding: 'utf8', timeout: 60000 });
  try { const o = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); return o && typeof o.fp === 'string' ? o : null; } catch { return null; }
}
function readChecklist() {
  try { const l = JSON.parse(fs.readFileSync(path.join(SKILL, 'references', 'craft-checklist.json'), 'utf8')); return Array.isArray(l) ? l.filter((q) => q && q.id && q.question).slice(0, 15) : []; } catch { return []; }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dbg = process.env.INSPECT_DEBUG ? (...a) => console.error('[inspect ' + new Date().toISOString().slice(11, 23) + ']', ...a) : () => {};
// a profile stays in the OS temp folder or the project: a relative one that leads out of this folder goes to
// .taste-skill/chrome-<name> (as shoot.mjs)
function inProject(p, name) {
  const abs = path.resolve(p), rel = path.relative(process.cwd(), abs);
  const outside = !path.isAbsolute(p) && (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel));
  if (rel !== '' && !outside) return abs;
  const to = path.join(process.cwd(), '.taste-skill', 'chrome-' + name);
  console.error(`${name}: --profile ${p} ${outside ? 'leads outside the project folder' : 'is the project folder itself'}; using ${to}`);
  return to;
}

/* ---------------------------------------------------------------- the local server and the browser (scripts/lib)
   The page is served by lib/serve.mjs as shoot.mjs serves it: from high enough that its ../ references resolve, never
   above its project (pageRoot), on 127.0.0.1, GET and HEAD only, nothing outside the served folder. Chrome is
   lib/browser.mjs's: headless, over a pipe (no debugging port), a fresh profile removed at close. */
async function serveFile(file, rootArg, from) {
  let root = pageRoot(file);
  if (rootArg) { root = path.resolve(rootArg); const rel = path.relative(root, file); if (rel.split(path.sep)[0] === '..' || path.isAbsolute(rel)) { console.error(`inspect: the page is not inside --root ${root}: ${file}`); return null; } }
  const to = from >= 5300 && from <= 5399 ? 5399 : from + 9;
  const s = await serveFolder(root, { from, to, page: file }).catch((e) => { console.error('inspect: ' + e.message); return null; });
  if (!s) return null;
  return { url: s.url(file), close: () => { s.close(); } };
}
async function openChrome(base, W, VH, held = {}) {
  const b = startChrome({ base, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, `--window-size=${W},${VH}`] });
  held.kill = b.kill;
  try { await b.ready; } catch (e) { b.kill(); throw e; }
  // an answer that never comes, from a Chrome that died, rejects after 60 s instead of hanging
  const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' }, undefined, 60000);
  const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true }, undefined, 60000);
  const S = (m, p) => b.call(m, p, sessionId, 60000);
  const ev = async (x) => { const r = await S('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('in the page: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n')[0]); return r.result.value; };
  await S('Page.enable'); await S('Runtime.enable');
  // a listener that waits for one event: on(fn) returns the function that stops it
  return { S, ev, on: b.on, close: b.close, kill: b.kill };
}

/* ---------------------------------------------------------------- PNG (8-bit RGB/RGBA, no interlace), as shoot.mjs */
function decodePNG(buf) {
  let pos = 8, w = 0, h = 0, type = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), name = buf.toString('ascii', pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len);
    if (name === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; if (data[8] !== 8 || data[12]) throw new Error('png: unsupported format'); }
    else if (name === 'IDAT') idat.push(data);
    pos += 12 + len;
  }
  const bpp = type === 6 ? 4 : type === 2 ? 3 : 0;
  if (!bpp) throw new Error('png: colour type ' + type);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      line[i] = v & 255;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      px[o] = line[x * bpp]; px[o + 1] = line[x * bpp + 1]; px[o + 2] = line[x * bpp + 2]; px[o + 3] = bpp === 4 ? line[x * bpp + 3] : 255;
    }
    prev = line;
  }
  return { w, h, px };
}
function encodePNG(w, h, px) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const chunk = (name, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(name, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ---------------------------------------------------------------- in the page */
const call = (fn, arg) => `(${fn.toString()})(${JSON.stringify(arg ?? null)})`;
function jumpTo(y) {
  const L = window.lenis || window.__lenis;
  try { if (L && L.scrollTo) L.scrollTo(y, { immediate: true, force: true }); } catch (e) { /* not ours */ }
  scrollTo({ top: y, left: 0, behavior: 'instant' });
  return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(scrollY)))));
}
function settleIn(ms) { return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => r(1), ms)))); }
// a fixed bar, button or banner is hidden for the crops (it would sit over them); a fixed ground over most of the
// screen with no controls stays, as shoot.mjs keeps it
function hideFixed() {
  const vw = innerWidth, vh = innerHeight; let n = 0;
  for (const e of document.querySelectorAll('body *')) {
    const c = getComputedStyle(e);
    const bar = c.position === 'sticky' && e.matches('body > header, header.nav, [role=banner], body > nav');
    if (c.position !== 'fixed' && !bar) continue;
    const r = e.getBoundingClientRect();
    const cover = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / (vw * vh);
    if (!bar && cover >= 0.6 && !e.querySelector('a[href], button, input') && (e.innerText || '').trim().length < 40) continue;
    e.style.setProperty('visibility', 'hidden', 'important'); n++;
  }
  return n;
}
// the page's top-level sections, as shoot.mjs finds them
function sectionsIn() {
  const main = document.querySelector('main');
  const cands = [...(main ? main.children : []), ...document.querySelectorAll('body > section, body > footer, main ~ footer, footer.closing')];
  const seen = new Set();
  const secs = cands.filter((e) => { if (seen.has(e) || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(e.tagName)) return false; seen.add(e); return e.getBoundingClientRect().height > 40 && getComputedStyle(e).display !== 'none'; })
    .filter((e, _, a) => !a.some((x) => x !== e && x.contains(e)));
  secs.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
  return secs.map((e) => { const r = e.getBoundingClientRect(); return { sel: e.tagName.toLowerCase() + (e.id ? '#' + e.id : (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')), y: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width) }; });
}
// every visual, its frame and what the DOM says about it; the elements stay on window.__insp for the crops
async function visualsProbe(o) {
  const vw = document.documentElement.clientWidth;
  const R = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
  const area = (r) => r.w * r.h;
  const sel = (el) => {
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && e !== document.body && e !== document.documentElement && parts.length < 4; e = e.parentElement) {
      const tag = e.tagName.toLowerCase();
      if (e.id && /^[A-Za-z][\w-]*$/.test(e.id)) { parts.unshift(tag + '#' + e.id); break; }
      const cls = [...e.classList].filter((c) => /^[A-Za-z_][\w-]*$/.test(c) && !/^(is|js|has)-/.test(c)).slice(0, 2);
      let s = tag + cls.map((c) => '.' + c).join('');
      const p = e.parentElement;
      if (p) { const same = [...p.children].filter((x) => x.tagName === e.tagName); if (same.length > 1 && (!cls.length || same.filter((x) => cls.every((c) => x.classList.contains(c))).length > 1)) s += `:nth-of-type(${same.indexOf(e) + 1})`; }
      parts.unshift(s);
    }
    return parts.join(' > ');
  };
  // any CSS colour (oklch, color(), a name) as sRGB bytes and alpha, through a 1x1 canvas
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true }), cache = new Map();
  const col = (s) => {
    if (!s || s === 'none' || s === 'transparent' || /^url\(/i.test(s)) return null;
    if (cache.has(s)) return cache.get(s);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2], d[3] / 255];
    cache.set(s, v); return v;
  };
  const hex = (v) => '#' + v.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  const shown = (e) => {
    if (e.closest('template, [hidden], dialog:not([open])')) return false;
    let op = 1;
    for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const c = getComputedStyle(a); if (c.display === 'none' || c.visibility === 'hidden') return false; op *= parseFloat(c.opacity); }
    return op >= 0.05;
  };
  const head = (e) => !!e.closest('nav, header.nav, [role=banner]') || (() => { const h = e.closest('body > header'); return !!h && h.getBoundingClientRect().height < 200; })();
  const labelOf = (e) => { const t = (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim(); return t ? '"' + t.slice(0, 32) + (t.length > 32 ? '…' : '') + '"' : e.tagName.toLowerCase() + ([...e.classList].slice(0, 1).map((c) => '.' + c).join('') || ''); };
  const textItems = (root) => {
    const out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), rb = root.getBoundingClientRect();
    for (let t = w.nextNode(); t && out.length < 600; t = w.nextNode()) {
      if (!t.textContent.trim()) continue;
      const p = t.parentElement;
      if (!p || /^(script|style|template|noscript|title|desc)$/i.test(p.tagName) || !shown(p)) continue;
      const rg = document.createRange(); rg.selectNodeContents(t);
      const rr = rg.getBoundingClientRect();
      if (rr.width < 1 || rr.height < 1) continue;
      const cs = getComputedStyle(p);
      const cut = rr.left < rb.left - 1 || rr.right > rb.right + 1 || rr.top < rb.top - 1 || rr.bottom > rb.bottom + 1;
      out.push({ el: p, y: rr.top + scrollY + rr.height / 2, size: Math.round(parseFloat(cs.fontSize) * 2) / 2, color: cs.color, cut, text: t.textContent.trim().slice(0, 32) });
    }
    return out;
  };

  // the candidates: drawn and raster elements first, then the kit's marks
  const C = new Map();
  const add = (e, type) => { if (e && !C.has(e)) C.set(e, type); };
  for (const e of document.querySelectorAll('svg')) if (!(e.parentElement && e.parentElement.closest('svg'))) add(e, 'svg');
  for (const e of document.querySelectorAll('img')) add(e.closest('picture') || e, 'raster');
  for (const e of document.querySelectorAll('video')) add(e, 'raster');
  for (const e of document.querySelectorAll('canvas')) add(e, 'canvas');
  for (const e of document.querySelectorAll(o.mark)) add(e, 'mark');
  let list = [...C].map(([el, type]) => ({ el, type, r: R(el) }))
    .filter((c) => c.r.w >= o.min && c.r.h >= o.min && c.r.x + c.r.w > 1 && c.r.x < vw - 1 && !head(c.el) && shown(c.el));
  for (const c of list) {
    if (c.type !== 'mark') { c.kind = c.type; continue; }
    const t = textItems(c.el).length;
    c.kind = c.el.matches(o.view) ? 'product-view' : c.el.matches(o.diagram) ? 'diagram' : t >= 5 ? 'product-view' : 'figure';
  }
  // one visual per thing: the largest drawing in a marked figure (a mark with little text), or a drawing that fills half
  // of any mark, is the visual and the mark its frame (a small drawing in a large frame is measured as that); a smaller
  // one is part of it, unless it is a sizeable picture of its own (a quarter of the mark, 150x100 and up)
  list.sort((a, b) => area(b.r) - area(a.r));
  const acc = [], taken = [];
  for (const c of list) {
    const hosts = [...acc, ...taken].filter((a) => a.el !== c.el && a.el.contains(c.el));
    const host = hosts.length ? hosts.reduce((m, a) => (area(a.r) < area(m.r) ? a : m)) : null;
    if (c.type === 'mark') {
      // a mark around a drawing already taken (as large as the mark, or the drawing of a marked figure): its frame
      const inner = acc.filter((a) => a.type !== 'mark' && !a.mark && c.el.contains(a.el));
      const pic = inner.find((a) => area(a.r) >= 0.5 * area(c.r)) || (c.kind === 'figure' && inner.length ? inner[0] : null);
      if (pic) { pic.mark = c; taken.push(c); continue; }
    }
    if (!host) { acc.push(c); continue; }
    const share = area(c.r) / Math.max(1, area(host.r));
    if (c.type !== 'mark' && host.type === 'mark' && acc.includes(host) && (share >= 0.5 || host.kind === 'figure')) { c.mark = host; acc.splice(acc.indexOf(host), 1, c); taken.push(host); continue; }
    if (c.type !== 'mark' && share >= 0.25 && c.r.w >= 150 && c.r.h >= 100) { acc.push(c); continue; }
    if (c.type === 'mark' && host.type === 'mark' && acc.includes(host) && host.kind !== 'product-view' && share >= 0.1 && share < 0.7) acc.push(c);
  }
  const keep = acc.sort((a, b) => area(b.r) - area(a.r)).slice(0, o.cap).sort((a, b) => a.r.y - b.r.y || a.r.x - b.r.x);

  // the frame: the nearest panel, figure or card around it (its own box counts for a mark), inside its section
  const groundOf = (e) => { for (let a = e; a; a = a.parentElement) { const b = col(getComputedStyle(a).backgroundColor); if (b && b[3] > 0.5) return b; } return [255, 255, 255, 1]; };
  const boxy = (e) => {
    const c = getComputedStyle(e), bg = col(c.backgroundColor);
    if (bg && bg[3] > 0.1) { const u = e.parentElement ? groundOf(e.parentElement) : [255, 255, 255, 1]; if (Math.abs(bg[0] - u[0]) + Math.abs(bg[1] - u[1]) + Math.abs(bg[2] - u[2]) > 6) return 'its own ground'; }
    if (c.backgroundImage && c.backgroundImage !== 'none') return /gradient/.test(c.backgroundImage) ? 'a gradient ground' : 'a background picture';
    for (const s of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(c['border' + s + 'Width']) >= 1 && c['border' + s + 'Style'] !== 'none' && (col(c['border' + s + 'Color']) || [0, 0, 0, 0])[3] > 0.1) return 'a border';
    if (c.boxShadow && c.boxShadow !== 'none') return 'a shadow';
    if (e.tagName === 'FIGURE') return 'a figure';
    return '';
  };
  const mainEl = document.querySelector('main');
  const topLevel = (e) => /^(SECTION|MAIN|BODY|FOOTER|HTML)$/.test(e.tagName) || e.parentElement === mainEl || e.parentElement === document.body;
  const frameOf = (c) => {
    for (let a = c.mark ? c.mark.el : c.el, d = 0; a && d < 7; a = a.parentElement, d++) {
      if (topLevel(a)) break;
      const why = boxy(a);
      if (!why || (a === c.el && c.type !== 'mark' && c.type !== 'svg')) continue;
      const r = R(a);
      if (area(r) >= area(c.r) * 0.98) return { el: a, why, r };
    }
    return null;
  };
  const svgHints = (svg) => {
    const box = svg.getBoundingClientRect(), A = Math.max(1, box.width * box.height);
    const shapes = [...svg.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon, use, text, image')].filter((s) => !s.closest('defs, clipPath, mask, pattern, symbol, marker'));
    let vis = 0, ground = 0, filled = 0, grads = 0, pats = 0, alpha = 0, big = 0, mid = 0, small = 0, filters = 0, clips = 0;
    const fills = new Map(), strokes = new Map(), fillArea = new Map();
    let filledArea = 0, gradArea = 0;
    for (const s of shapes.slice(0, 1500)) {
      const cs = getComputedStyle(s);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = s.getBoundingClientRect();
      if (r.width < 0.5 && r.height < 0.5) continue;
      vis++;
      const a = (r.width * r.height) / A, f = cs.fill;
      if (!ground && a >= 0.9 && f && f !== 'none' && /^(rect|path)$/i.test(s.tagName)) { ground++; continue; }
      if (a >= 0.1) big++; else if (a >= 0.01) mid++; else small++;
      if (f && f !== 'none' && s.tagName.toLowerCase() !== 'image') {
        filled++; const ar = r.width * r.height; filledArea += ar;
        if (/^url\(/i.test(f)) {
          const id = (f.match(/#([^"')]+)/) || [])[1], ref = id ? document.getElementById(id) : null, t = ref ? ref.tagName.toLowerCase() : '';
          if (/gradient/i.test(t)) { grads++; gradArea += ar; } else if (t === 'pattern') pats++;
        } else { const v = col(f); if (v) { const k = hex(v); fills.set(k, (fills.get(k) || 0) + 1); fillArea.set(k, (fillArea.get(k) || 0) + ar); } }
      }
      if (parseFloat(cs.fillOpacity) < 1 || parseFloat(cs.opacity) < 1) alpha++;
      if (cs.filter && cs.filter !== 'none') filters++;
      if ((cs.clipPath && cs.clipPath !== 'none') || (cs.mask && cs.mask !== 'none') || s.hasAttribute('clip-path') || s.hasAttribute('mask')) clips++;
      const sw = parseFloat(cs.strokeWidth);
      if (cs.stroke && cs.stroke !== 'none' && sw > 0) { const m = s.getScreenCTM && s.getScreenCTM(); const k = m ? Math.hypot(m.a, m.b) : 1; const w = Math.round(sw * k * 10) / 10; strokes.set(w, (strokes.get(w) || 0) + 1); }
    }
    for (const g of svg.querySelectorAll('g, svg')) { const cs = getComputedStyle(g); if (cs.filter && cs.filter !== 'none') filters++; if ((cs.clipPath && cs.clipPath !== 'none') || g.hasAttribute('clip-path') || g.hasAttribute('mask')) clips++; }
    const top = [...fills].sort((a, b) => b[1] - a[1]);
    return {
      shapes: vis - ground, ground: !!ground, filled, solid: top.length, fills: top.slice(0, 6),
      topShare: top.length && filledArea ? (fillArea.get(top[0][0]) || 0) / filledArea : 0, gradShare: filledArea ? gradArea / filledArea : 0, grads, pats, filters, clips, alpha,
      defs: { gradient: svg.querySelectorAll('linearGradient, radialGradient').length, filter: svg.querySelectorAll('filter').length, pattern: svg.querySelectorAll('pattern').length, clip: svg.querySelectorAll('clipPath, mask').length },
      strokes: [...strokes].sort((a, b) => b[1] - a[1]).slice(0, 6), sizes: [big, mid, small],
      cssFilter: (() => { const f = getComputedStyle(svg).filter; return f && f !== 'none' ? f.slice(0, 80) : ''; })(),
    };
  };
  const textHints = (root) => {
    const items = textItems(root);
    const ys = items.map((t) => t.y).sort((a, b) => a - b);
    let rows = 0, last = -1e9; for (const y of ys) { if (y - last > 6) rows++; last = y; }
    const sizes = [...new Set(items.map((t) => t.size))].sort((a, b) => a - b);
    // saturated paint (text, ground, border, svg fill or stroke) on an element: a candidate focal point
    const sat = (v) => v && v[3] > 0.3 && (Math.max(v[0], v[1], v[2]) - Math.min(v[0], v[1], v[2])) / 255 >= 0.28 && Math.max(v[0], v[1], v[2]) >= 70;
    const accents = new Map(); let painted = 0;
    const els = [root, ...root.querySelectorAll('*')].slice(0, 2000);
    for (const e of els) {
      const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const paints = [];
      if (own) paints.push(col(cs.color));
      if (e !== root) { paints.push(col(cs.backgroundColor)); for (const s of ['Top', 'Left']) if (parseFloat(cs['border' + s + 'Width']) >= 1.5) paints.push(col(cs['border' + s + 'Color'])); }
      if (e instanceof SVGElement && !(e instanceof SVGSVGElement) && !/^(g|defs|clippath|mask|lineargradient|radialgradient|stop|title|desc)$/i.test(e.tagName)) { paints.push(col(cs.fill)); paints.push(col(cs.stroke)); }
      if (paints.some(Boolean)) painted++;
      const s = paints.find(sat);
      if (s) { const k = hex(s.map((x, i) => (i < 3 ? Math.round(x / 17) * 17 : x))); const a = accents.get(k) || { hex: hex(s), n: 0, labels: [] }; a.n++; if (a.labels.length < 3) a.labels.push(labelOf(e)); accents.set(k, a); }
    }
    const pick = root.querySelector('[aria-selected="true"], [aria-current]:not([aria-current="false"]), [aria-pressed="true"], .is-selected, .is-active, .is-on, .selected, .active');
    const cut = items.filter((t) => t.cut);
    return { cut: cut.length, cutText: cut.slice(0, 3).map((t) => '"' + t.text + '"'), items: items.length, rows, sizes, accents: [...accents.values()].sort((a, b) => b.n - a.n).slice(0, 4), painted, selected: pick ? labelOf(pick) : null };
  };
  const rasterHints = async (e) => {
    const m = e.tagName === 'PICTURE' ? e.querySelector('img') : e;
    if (!m) return null;
    const r = R(m), cs = getComputedStyle(m);
    const ph = !!m.closest('[data-placeholder]');
    if (m.tagName === 'VIDEO') {
      let nw = 0, nh = 0; const poster = m.getAttribute('poster') || '';
      if (poster) { const im = new Image(); im.src = m.poster; try { await Promise.race([im.decode(), new Promise((res) => setTimeout(res, 2000))]); } catch (x) { /* broken */ } nw = im.naturalWidth; nh = im.naturalHeight; }
      const playing = !m.paused && m.readyState >= 2;
      return { video: true, src: (playing ? m.currentSrc : poster).split('/').pop().slice(0, 80), nw: playing ? m.videoWidth : nw, nh: playing ? m.videoHeight : nh, playing, fit: cs.objectFit, rw: r.w, rh: r.h, alt: m.getAttribute('aria-label') || '', placeholder: ph, broken: !!poster && !nw };
    }
    return { src: String(m.currentSrc || m.src || '').split(/[?#]/)[0].split('/').pop().slice(0, 80), data: /^data:/.test(m.currentSrc || m.src || ''), nw: m.naturalWidth, nh: m.naturalHeight, complete: m.complete, broken: m.complete && !m.naturalWidth, fit: cs.objectFit, rw: r.w, rh: r.h, alt: m.getAttribute('alt'), placeholder: ph };
  };
  const radiusOf = (e) => { const c = getComputedStyle(e); return Math.max(...['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight'].map((k) => parseFloat(c['border' + k + 'Radius']) || 0)); };
  const marksOf = (e) => {
    if (!e) return [];
    const m = [];
    for (const a of ['data-visual', 'data-ui', 'data-picture', 'data-subject', 'data-mascot', 'data-object', 'data-diagram', 'data-chart', 'data-figure', 'data-own']) if (e.hasAttribute(a)) { const v = e.getAttribute(a); m.push(v && v.length < 60 && !/^[{[]/.test(v) ? `${a}="${v}"` : a); }
    for (const c of e.classList) if (/^(hero__window|ui-win|ui-panel|device|ts-device|app-frame|device-screen|panel--device|frame|ly-pic|dg)$/.test(c)) m.push('.' + c);
    return m;
  };

  window.__insp = [];
  const rows = [];
  for (const c of keep) {
    const fr = frameOf(c);
    const sec = c.el.closest('main > *, body > section, body > footer, main ~ footer');
    const row = { type: c.type, kind: c.kind, sel: sel(c.el), section: sec ? sel(sec).split(' > ')[0] : '', marks: [...new Set([...marksOf(c.el), ...marksOf(c.mark && c.mark.el)])], r: c.r };
    if (fr) {
      const cs = getComputedStyle(fr.el), g = groundOf(fr.el);
      row.frame = { sel: fr.el === c.el ? '(its own box)' : sel(fr.el), self: fr.el === c.el, why: fr.why, r: fr.r, radius: radiusOf(fr.el), ground: hex(g), gradient: /gradient/.test(cs.backgroundImage), shadow: cs.boxShadow !== 'none', border: parseFloat(cs.borderTopWidth) >= 1 || parseFloat(cs.borderLeftWidth) >= 1 };
    } else row.frame = null;
    row.behind = hex(groundOf(c.el.parentElement || c.el));
    if (c.type === 'svg') row.svg = svgHints(c.el);
    if (c.type === 'raster') row.raster = await rasterHints(c.el);
    if (c.kind === 'product-view' || c.kind === 'diagram' || c.kind === 'figure') { const t = textHints(c.el); if (t.items >= 3 || c.kind === 'product-view') row.text = t; }
    if (c.kind === 'diagram' || c.kind === 'figure') { const s = [...c.el.querySelectorAll('svg')].filter((x) => !x.parentElement.closest('svg') && x.getBoundingClientRect().width >= 48); if (s.length) row.svgs = s.length; }
    row.canvasNote = c.type === 'canvas' ? (c.el.getContext ? 'drawn by script' : '') : '';
    window.__insp.push({ el: c.type === 'raster' && c.el.tagName === 'PICTURE' ? (c.el.querySelector('img') || c.el) : c.el, frame: fr ? fr.el : null, live: c.type === 'canvas' || c.type === 'raster' && c.el.tagName === 'VIDEO' || !!c.el.querySelector('canvas, video') });
    rows.push(row);
  }
  return { visuals: rows, found: acc.length, vw };
}
// where to cut visual i now (after a scroll, a sticky or parallax part may have moved)
function cropProbe(o) {
  const it = window.__insp[o.i]; if (!it) return null;
  const R = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
  const r = R(it.el), f = it.frame ? R(it.frame) : r;
  return { r, f, live: it.live, sh: document.scrollingElement.scrollHeight, vw: document.documentElement.clientWidth };
}

/* ---------------------------------------------------------------- one width: load, sections (1440), visuals */
const MARK = '[data-visual], [data-ui], [data-picture], [data-subject], [data-mascot], [data-object], [data-diagram], [data-chart], [data-figure], [data-device-screen], .hero__window, .ui-win, .ui-panel, .device, .ts-device, .app-frame, .device-screen, .panel--device, .dg, .ly-pic, .frame, [data-own] figure';
const VIEW = '[data-ui], .ui-win, .ui-panel, .hero__window, .device, .ts-device, .app-frame, .device-screen, .panel--device, [data-device-screen]';
const DIAGRAM = '[data-diagram], .dg, [data-chart], [data-picture]';
const MARGIN = 24, DPR = 2, CAP = 24, MAX_SCREENS = 2.2;

async function renderWidth(B, url, W, VH, letter, out, tmp, withSections) {
  const { S, ev } = B;
  await S('Emulation.setDeviceMetricsOverride', { width: W, height: VH, deviceScaleFactor: DPR, mobile: W < 600 });
  let off = null;
  const loaded = new Promise((r) => { off = B.on((m) => { if (m.method === 'Page.loadEventFired') r(); }); });
  await S('Page.navigate', { url });
  await Promise.race([loaded, sleep(20000)]);
  if (typeof off === 'function') off();
  dbg('loaded', url);
  // the kit's system.js sets data-ready once its parts are drawn (up to 6 s, as shoot.mjs waits); a page without it is
  // given a moment
  await ev(`new Promise(r => { const t = performance.now(), kit = !!document.querySelector('script[src*="system.js"]'); (function w() { if (document.documentElement.dataset.ready || performance.now() - t > (kit ? 6000 : 400)) r(1); else setTimeout(w, 50); })(); })`);
  await ev('document.fonts ? Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 5000, 0))]) : 1');
  await ev(`(() => { const s = document.createElement('style'); s.textContent = 'html, body, html * { scroll-behavior: auto !important; scroll-snap-type: none !important; }'; document.head.appendChild(s); return 1; })()`);
  // one pass down the page, so lazy pictures load and reveals fire, then back to the top
  const sh0 = await ev('document.scrollingElement.scrollHeight');
  for (let y = 0; y < sh0; y += Math.round(VH * 0.8)) { await ev(call(jumpTo, y)); await sleep(110); }
  await ev(call(jumpTo, 0));
  await ev(`new Promise(r => { const t = performance.now(); (function w() { const p = [...document.images].filter(i => !i.complete && i.getAttribute('src')); if (!p.length || performance.now() - t > 3000) r(1); else setTimeout(w, 100); })(); })`);
  await ev(call(settleIn, 300));

  // every section at 1x (1440): the first with its navigation, the rest under a hidden fixed bar
  const sections = [];
  if (withSections) {
    const list = await ev(call(sectionsIn));
    for (const [i, s] of list.entries()) {
      const h = Math.min(s.h, Math.round(VH * 3)), files = [];
      for (let y = s.y, k = 0; y < s.y + h && k < 4; y += VH, k++) {
        if (i || k) await ev(call(hideFixed));
        const sh = Math.min(VH, s.y + h - y);
        const at = await ev(call(jumpTo, y)); await ev(call(settleIn, 140));
        const { data } = await S('Page.captureScreenshot', { format: 'jpeg', quality: 80, clip: { x: 0, y: Math.max(y, at), width: W, height: sh, scale: 1 / DPR } });
        const f = path.join(tmp, `s${String(i + 1).padStart(2, '0')}-${k}.jpg`);
        writeFile(f, Buffer.from(data, 'base64')); files.push(f);
      }
      sections.push({ id: 'S' + (i + 1), ...s, cut: s.h > h, files });
    }
  }
  await ev(call(hideFixed));
  await ev(call(jumpTo, 0));
  dbg('sections', sections.length);
  const probe = await ev(call(visualsProbe, { min: 48, cap: CAP, mark: MARK, view: VIEW, diagram: DIAGRAM }));
  const visuals = [];
  for (const [i, v] of probe.visuals.entries()) {
    const id = letter.toUpperCase() + (i + 1), file = `${letter}${String(i + 1).padStart(2, '0')}.png`;
    await ev(call(jumpTo, Math.max(0, Math.min(v.r.y, v.frame ? v.frame.r.y : v.r.y) - MARGIN)));
    const live = (await ev(call(cropProbe, { i })) || {}).live;
    await ev(call(settleIn, live ? 450 : 120));
    const at = await ev(call(cropProbe, { i }));
    if (!at) continue;
    const x0 = Math.min(at.r.x, at.f.x), y0 = Math.min(at.r.y, at.f.y), x1 = Math.max(at.r.x + at.r.w, at.f.x + at.f.w), y1 = Math.max(at.r.y + at.r.h, at.f.y + at.f.h);
    const crop = { x: Math.max(0, Math.floor(x0 - MARGIN)), y: Math.max(0, Math.floor(y0 - MARGIN)) };
    crop.w = Math.min(at.vw, Math.ceil(x1 + MARGIN)) - crop.x;
    const fullH = Math.min(at.sh, Math.ceil(y1 + MARGIN)) - crop.y;
    crop.h = Math.min(fullH, Math.round(VH * MAX_SCREENS));
    if (crop.w < 4 || crop.h < 4) continue;
    dbg('crop', id, JSON.stringify(crop));
    const img = await capture(B, crop, VH);
    writeFile(path.join(out, file), img.png);
    const px = pixelHints(img, crop, at.r, at.f, v.frame ? v.frame.radius : 0, v.frame ? v.frame.ground : v.behind);
    visuals.push({ ...v, id, file, crop, cut: fullH > crop.h, r: at.r, fr: at.f, px, W });
    img.px = null;
  }
  return { W, VH, sections, visuals, found: probe.found };
}
// a clip in page coordinates at 2x; taller than the screen, it is shot a screen at a time and stacked
async function capture(B, c, VH) {
  const parts = [];
  for (let y = c.y; y < c.y + c.h; y += VH) {
    const h = Math.min(VH, c.y + c.h - y);
    const at = await B.ev(call(jumpTo, y));
    if (parts.length) await B.ev(call(settleIn, 120));
    const top = Math.max(y, at);
    const { data } = await B.S('Page.captureScreenshot', { format: 'png', clip: { x: c.x, y: top, width: c.w, height: h, scale: 1 } });
    parts.push(Buffer.from(data, 'base64'));
  }
  if (parts.length === 1) { const d = decodePNG(parts[0]); return { png: parts[0], ...d }; }
  const imgs = parts.map(decodePNG), w = imgs[0].w, h = imgs.reduce((a, i) => a + i.h, 0), px = Buffer.alloc(w * h * 4);
  let o = 0; for (const i of imgs) { for (let r = 0; r < i.h; r++) i.px.copy(px, (o + r) * w * 4, r * i.w * 4, r * i.w * 4 + Math.min(i.w, w) * 4); o += i.h; }
  return { png: encodePNG(w, h, px), w, h, px };
}

/* ---------------------------------------------------------------- pixels: what the crop shows inside the frame */
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };
const toHex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
function pixelHints(img, crop, r, f, radius, hint) {
  const K = DPR, w = img.w, h = img.h, px = img.px;
  const at = (x, y) => (y * w + x) * 4;
  const clampX = (v) => Math.max(0, Math.min(w, Math.round(v))), clampY = (v) => Math.max(0, Math.min(h, Math.round(v)));
  const F = { x0: clampX((f.x - crop.x) * K), y0: clampY((f.y - crop.y) * K), x1: clampX((f.x + f.w - crop.x) * K), y1: clampY((f.y + f.h - crop.y) * K) };
  const ins = Math.ceil((0.3 * radius + 2) * K);
  const A = { x0: F.x0 + ins, y0: F.y0 + ins, x1: F.x1 - ins, y1: F.y1 - ins };
  if (A.x1 - A.x0 < 8 || A.y1 - A.y0 < 8) return null;
  const step = K; // one sample per css px
  const key = (o) => ((px[o] >> 3) << 10) | ((px[o + 1] >> 3) << 5) | (px[o + 2] >> 3);
  // the frame's ground: its most common colour
  const hist = new Map();
  for (let y = A.y0; y < A.y1; y += step) for (let x = A.x0; x < A.x1; x += step) { const k = key(at(x, y)); hist.set(k, (hist.get(k) || 0) + 1); }
  const gk = [...hist].sort((a, b) => b[1] - a[1])[0][0];
  const sum = [0, 0, 0]; let gn = 0, hn = 0, all = 0;
  const H = /^#[0-9a-f]{6}$/i.test(hint || '') ? [1, 3, 5].map((i) => parseInt(hint.slice(i, i + 2), 16)) : null;
  for (let y = A.y0; y < A.y1; y += step) for (let x = A.x0; x < A.x1; x += step) { const o = at(x, y); all++; if (key(o) === gk) { sum[0] += px[o]; sum[1] += px[o + 1]; sum[2] += px[o + 2]; gn++; } if (H && Math.abs(px[o] - H[0]) + Math.abs(px[o + 1] - H[1]) + Math.abs(px[o + 2] - H[2]) <= 18) hn++; }
  // the ground the frame's CSS paints, when the crop shows it on 15% of the frame or more; else its most common colour
  const G = H && hn >= 0.15 * all ? H : sum.map((v) => v / gn);
  const cols = Math.ceil((A.x1 - A.x0) / step), rows = Math.ceil((A.y1 - A.y0) / step);
  const ink = new Uint8Array(cols * rows), rowN = new Uint32Array(rows), colN = new Uint32Array(cols);
  let inkN = 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const o = at(A.x0 + i * step, A.y0 + j * step);
    if (Math.abs(px[o] - G[0]) + Math.abs(px[o + 1] - G[1]) + Math.abs(px[o + 2] - G[2]) > 30) { ink[j * cols + i] = 1; rowN[j]++; colN[i]++; inkN++; }
  }
  // borders, rules and bars: rows (columns) inked across 90% of the frame, at its edges (up to 18% of its height, 12% of
  // its width) or thin (2 css px) anywhere; they are the frame's, not its content
  const drop = (n, len, total, edge) => {
    const full = Array.from({ length: total }, (_, k) => n[k] >= 0.9 * len), out = new Uint8Array(total);
    let k = 0; while (k < total && full[k] && k < edge) out[k++] = 1;
    k = total - 1; while (k >= 0 && full[k] && total - 1 - k < edge) out[k--] = 1;
    const lead = out.indexOf(0) < 0 ? total : out.indexOf(0), trail = total - 1 - out.lastIndexOf(0);
    for (let s = 0; s < total;) { if (!full[s]) { s++; continue; } let e = s; while (e < total && full[e]) e++; if (e - s <= 2) for (let q = s; q < e; q++) out[q] = 1; s = e; }
    out.lead = lead; out.trail = trail;
    return out;
  };
  const dropR = drop(rowN, cols, rows, Math.round(rows * 0.18)), dropC = drop(colN, rows, cols, Math.round(cols * 0.12));
  let bx0 = cols, by0 = rows, bx1 = -1, by1 = -1, kept = 0;
  const domH = new Map();
  for (let j = 0; j < rows; j++) {
    if (dropR[j]) continue;
    let n = 0; for (let i = 0; i < cols; i++) if (!dropC[i] && ink[j * cols + i]) n++;
    if (n < 2) continue;
    by0 = Math.min(by0, j); by1 = j;
    for (let i = 0; i < cols; i++) if (!dropC[i] && ink[j * cols + i]) { bx0 = Math.min(bx0, i); bx1 = Math.max(bx1, i); kept++; const k = key(at(A.x0 + i * step, A.y0 + j * step)); domH.set(k, (domH.get(k) || 0) + 1); }
  }
  const total = cols * rows;
  const ringHex = (() => {
    const hr = new Map(); let n = 0;
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) { if (x >= F.x0 - 2 && x < F.x1 + 2 && y >= F.y0 - 2 && y < F.y1 + 2) continue; const k = key(at(x, y)); hr.set(k, (hr.get(k) || 0) + 1); n++; }
    if (n < 40) return null;
    const k = [...hr].sort((a, b) => b[1] - a[1])[0][0];
    return [((k >> 10) & 31) * 8 + 4, ((k >> 5) & 31) * 8 + 4, (k & 31) * 8 + 4];
  })();
  const res = { ground: toHex(G), groundRGB: G, ink: inkN / total, insetCss: Math.round(ins / K), frameCss: { w: Math.round((F.x1 - F.x0) / K), h: Math.round((F.y1 - F.y0) / K) }, bars: { rows: dropR.reduce((a, b) => a + b, 0), cols: dropC.reduce((a, b) => a + b, 0) } };
  if (ringHex) { res.around = toHex(ringHex); res.frameContrast = ratio(G, ringHex); }
  if (bx1 < 0 || kept / total < 0.005) { res.empty = true; return res; }
  const css = (n) => Math.round((n * step) / K);
  // the empty margin is measured from the frame's edge, or from the inner edge of a bar along it (a header, a toolbar)
  const edge = (n) => (n > 2 ? css(n) : 0);
  res.edgeBars = { t: edge(dropR.lead), b: edge(dropR.trail), l: edge(dropC.lead), r: edge(dropC.trail) };
  res.box = { l: css(bx0 - (res.edgeBars.l ? dropC.lead : 0)) + (res.edgeBars.l ? 0 : res.insetCss), t: css(by0 - (res.edgeBars.t ? dropR.lead : 0)) + (res.edgeBars.t ? 0 : res.insetCss), r: css(cols - 1 - bx1 - (res.edgeBars.r ? dropC.trail : 0)) + (res.edgeBars.r ? 0 : res.insetCss), b: css(rows - 1 - by1 - (res.edgeBars.b ? dropR.trail : 0)) + (res.edgeBars.b ? 0 : res.insetCss) };
  res.spanW = (bx1 - bx0 + 1) / cols; res.spanH = (by1 - by0 + 1) / rows; res.boxShare = res.spanW * res.spanH; res.kept = kept / total;
  const dom = [...domH].sort((a, b) => b[1] - a[1]);
  const dk = dom[0][0], dc = [((dk >> 10) & 31) * 8 + 4, ((dk >> 5) & 31) * 8 + 4, (dk & 31) * 8 + 4];
  res.dominant = toHex(dc); res.contrast = ratio(dc, G);
  let acc = 0, tones = 0; for (const [, n] of dom) { acc += n; tones++; if (acc >= 0.8 * kept) break; }
  res.tones = tones;
  return res;
}

/* ---------------------------------------------------------------- the sheets, drawn by the same Chrome */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const KIND = { svg: 'svg', raster: 'raster', canvas: 'canvas', 'product-view': 'product view', diagram: 'diagram', figure: 'figure' };
// the sheets are pages in <out>/_tmp with the crops of <out> as pictures, served from <out> by lib/serve.mjs (no script
// in them, no file:// page in the browser)
async function makeSheets(B, views, out, tmp, page, from = 5300, film = null, strip = []) {
  const srv = await serveFolder(out, { from, to: from >= 5300 && from <= 5399 ? 5399 : from + 9 });
  try {
    await drawSheets({ ...B, url: srv.url }, views, out, tmp, page);
    if (film) await drawFilm({ ...B, url: srv.url }, film, out, tmp, page);
    if (strip && strip.length) await drawStrip({ ...B, url: srv.url }, strip, out, tmp, page);
  } finally { await srv.close(); }
}
/* ---------------------------------------------------------------- the filmed strip (motion on) */
// The stills above show every part at rest. This opens the page once more at 1440 as a visitor's browser (the kit's
// motion.js keeps still for a user agent that says Headless), finds every stage held on screen for a screen of scroll or
// more (lib/motion-stage.mjs, the measure of the gate's motion-big) and films six frames across each hold, then six
// across every other scroll part as it passes the screen, six parts at most.
async function filmMoments(B, url, tmp) {
  const { S, ev } = B, W = 1440, VH = 900;
  const ua = String((await S('Browser.getVersion')).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  await S('Emulation.setDeviceMetricsOverride', { width: W, height: VH, deviceScaleFactor: 1, mobile: false });
  if (ua) await S('Emulation.setUserAgentOverride', { userAgent: ua });
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] }).catch(() => {});
  let off = null;
  const loaded = new Promise((r) => { off = B.on((m) => { if (m.method === 'Page.loadEventFired') r(); }); });
  await S('Page.navigate', { url });
  await Promise.race([loaded, sleep(20000)]);
  if (typeof off === 'function') off();
  await ev(`new Promise(r => { const t = performance.now(), kit = !!document.querySelector('script[src*="system.js"]'); (function w() { if (document.documentElement.dataset.ready || performance.now() - t > (kit ? 6000 : 1200)) r(1); else setTimeout(w, 50); })(); })`);
  await ev('document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]).then(() => 1) : 1');
  const tab = { eval: (x) => ev(x), send: (m, p) => S(m, p) };
  // (the gate's own measure: lib/motion-stage.mjs bigMoments with the same BIG, and its bigEnough judges each stage, so the
  // close look and motion-big never disagree on the big moment; clean-6b item 6)
  const found = await bigMoments(tab, { ...BIG, full: 1 / 3 });
  const stages = [];
  for (const [i, st] of found.stages.entries()) {
    const files = (st.frames || []).map((fr, k) => { if (!fr.jpeg) return null; const p = path.join(tmp, `f${i + 1}-${k}.jpg`); writeFile(p, Buffer.from(fr.jpeg, 'base64')); return p; }).filter(Boolean);
    stages.push({ id: 'F' + (i + 1), sel: st.sel, y0: st.y0, y1: st.y1, screens: st.screens, area: st.area, track: st.track, share: st.share, big: bigEnough(st), files, cut: await stageCut(ev, st) });
  }
  // the other scroll parts: each as it crosses the screen, from its top at the lower edge to its bottom at the upper
  await ev('(' + stageLib.toString() + ')()');
  const list = await ev(`(() => { const vh = innerHeight; return [...document.querySelectorAll('[data-scroll]:not([data-scroll="marquee"]), [data-moment], [data-big-scene], [data-scroll-moment]')].filter((e) => !e.parentElement.closest('[data-scroll], [data-moment], [data-big-scene]')).map((e) => { const r = e.getBoundingClientRect(); const top = r.top + scrollY; return { sel: (e.closest('main > *') && e.closest('main > *').id ? '#' + e.closest('main > *').id + ' ' : '') + e.localName + (e.dataset.scroll ? '[data-scroll=' + e.dataset.scroll + ']' : e.dataset.moment ? '[data-moment=' + e.dataset.moment + ']' : '[data-big-scene]'), y0: Math.max(0, Math.round(top - vh * 0.85)), y1: Math.round(Math.min(document.documentElement.scrollHeight - vh, top + r.height - vh * 0.15)), area: r.width * Math.min(r.height, vh) }; }).filter((x) => x.y1 - x.y0 > 200 && x.area > 40000); })()`);
  const parts = [];
  for (const p of list.filter((p) => !found.stages.some((s) => Math.min(p.y1, s.y1) - Math.max(p.y0, s.y0) > (p.y1 - p.y0) * 0.5)).sort((a, b) => b.area - a.area).slice(0, 6).sort((a, b) => a.y0 - b.y0)) {
    const files = [];
    for (let k = 0; k < FRAMES; k++) {
      const at = await ev(`window.__stage.jump(${Math.round(p.y0 + ((p.y1 - p.y0) * k) / (FRAMES - 1))}, 380)`);
      const { data } = await S('Page.captureScreenshot', { format: 'jpeg', quality: 70, clip: { x: 0, y: at, width: W, height: VH, scale: 1 / 3 } });
      const f = path.join(tmp, `p${parts.length + 1}-${k}.jpg`); writeFile(f, Buffer.from(data, 'base64')); files.push(f);
    }
    parts.push({ id: 'P' + (parts.length + 1), sel: p.sel, y0: p.y0, y1: p.y1, files });
  }
  return { stages, parts };
}
// text a pinned stage holds under the top edge of the screen or under the fixed nav (r18 Osteria: the clock heading and
// "Doors open at 18:00" half under the nav in the pinned strip): six points across the hold, each text line of the stage
// whose top sits above the nav's lower edge (or the screen's top) while its bottom is below it
async function stageCut(ev, st) {
  const cut = new Map();
  await ev('(' + stageLib.toString() + ')()');
  for (let k = 0; k < FRAMES; k++) {
    await ev(`window.__stage.jump(${Math.round(st.y0 + ((st.y1 - st.y0) * k) / (FRAMES - 1))}, 380)`);
    const got = await ev(`(() => {
      const stage = document.querySelector(${JSON.stringify(st.sel)}); if (!stage) return [];
      let top = 0;
      for (const n of document.querySelectorAll('body > header, header.nav, [role=banner], body > nav, .nav')) {
        const c = getComputedStyle(n), r = n.getBoundingClientRect();
        if ((c.position === 'fixed' || c.position === 'sticky') && r.top <= 1 && r.bottom > 0 && r.bottom < innerHeight * 0.3 && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.1 && !stage.contains(n)) top = Math.max(top, r.bottom);
      }
      const out = [];
      for (const el of stage.querySelectorAll('h1, h2, h3, h4, p, li, figcaption, time, .h-display, .h-statement, [class*="clock"], [class*="time"]')) {
        if (!(el.innerText || '').trim() || el.closest('[aria-hidden="true"]')) continue;
        const c = getComputedStyle(el); if (c.visibility === 'hidden' || parseFloat(c.opacity) < 0.3) continue;
        const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.right < 0 || r.left > innerWidth) continue;
        if (r.top < top - 2 && r.bottom > top + 4) out.push({ text: el.innerText.trim().replace(/\\s+/g, ' ').slice(0, 50), tag: el.tagName.toLowerCase(), by: Math.round(top - r.top), under: top ? 'the nav' : 'the top edge' });
      }
      return out;
    })()`);
    for (const x of got || []) if (!cut.has(x.text) || cut.get(x.text).by < x.by) cut.set(x.text, Object.assign(x, { at: k }));
  }
  return [...cut.values()].slice(0, 6);
}
async function drawFilm(B, film, out, tmp, page) {
  if (!film.stages.length && !film.parts.length) return;
  const day = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const row = (x, label) => `<div class="s"><p class="l"><b>${x.id}</b>${esc(x.sel)} ${esc(label)}</p><div class="f">${x.files.map((f) => `<img src="${esc(B.url(f))}" width="480" height="300">`).join('')}</div></div>`;
  const body = [...film.stages.map((s) => row(s, `held for ${s.screens} screen${s.screens === 1 ? '' : 's'} of scroll, ${Math.round(s.share * 100)}% of the screen changes inside it${s.big ? '' : ' (under ' + Math.round(CHANGE_MIN * 100) + '%: no big moment)'}`)),
    ...film.parts.map((p) => row(p, 'as it crosses the screen'))].join('');
  const style = 'body{margin:0;background:#2b2b2b;color:#ededed;font:14px/1.35 "Segoe UI",system-ui,Arial,sans-serif;padding:20px;width:1476px}h1{font-size:16px;font-weight:600;margin:0 0 14px}.s{margin:0 0 22px}.l{margin:0 0 6px}.l b{display:inline-block;background:#ededed;color:#111;padding:1px 7px;margin-right:8px}.f{display:grid;grid-template-columns:repeat(3,480px);gap:12px}.f img{display:block;background:#444}';
  await sheet(B, `<!doctype html><meta charset="utf-8"><style>${style}</style><h1>Filmed with motion on at 1440: ${esc(page)}, ${day}. Six frames, in scroll order, across each held stage (F) and each other scroll part (P)</h1>${body}`, 1516, path.join(out, 'moments-1440.jpg'), tmp, 'moments');
}
async function drawSheets(B, views, out, tmp, page) {
  const day = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const style = (W) => `body{margin:0;background:#2b2b2b;color:#ededed;font:14px/1.35 "Segoe UI",system-ui,Arial,sans-serif;padding:20px;width:${W}px}h1{font-size:16px;font-weight:600;margin:0 0 14px}.grid{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}.c{background:#383838;padding:8px}.l{margin:0 0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.l b{font-size:16px;margin-right:8px}.l span{color:#bdbdbd}img{display:block;background:#fff}.s{margin:0 0 18px}.s img{width:1440px}`;
  for (const v of views) {
    // each crop at its own css size (1x of the 2x crop), at most 900x640 (1440) or 390x900 (390), wrapped in rows
    const W = 1840, maxW = v.W >= 1000 ? 900 : 390, maxH = v.W >= 1000 ? 640 : 900;
    const cells = v.visuals.map((x) => {
      const cw = x.crop.w, ch = x.crop.h, s = Math.min(1, maxW / cw, maxH / ch), iw = Math.max(240, Math.round(cw * s));
      return `<div class="c" style="width:${iw}px"><p class="l"><b>${x.id}</b>${esc(KIND[x.kind] || x.kind)} ${Math.round(x.r.w)}×${Math.round(x.r.h)} <span>${esc(x.sel.split(' > ').slice(-2).join(' > '))}</span></p><img src="${esc(B.url(path.join(out, x.file)))}" style="width:${Math.round(cw * s)}px;height:${Math.round(ch * s)}px"></div>`;
    }).join('');
    const html = `<!doctype html><meta charset="utf-8"><style>${style(W)}</style><h1>Visuals at ${v.W}: ${esc(page)}, ${day}, ${v.visuals.length} of ${v.found} found (2x crops, 24 px margin, shown reduced)</h1><div class="grid">${cells || '<p>No visual found at this width.</p>'}</div>`;
    await sheet(B, html, W + 40, path.join(out, `visuals-${v.W}.jpg`), tmp, `visuals-${v.W}`);
  }
  const d = views.find((v) => v.sections.length);
  if (d) {
    const body = d.sections.map((s) => `<div class="s"><p class="l"><b>${s.id}</b>${esc(s.sel)} ${s.w}×${s.h}${s.cut ? ' (cut at three screens)' : ''}</p>${s.files.map((f) => `<img src="${esc(B.url(f))}">`).join('')}</div>`).join('');
    await sheet(B, `<!doctype html><meta charset="utf-8"><style>${style(1440)}.s img{display:block}</style><h1>Sections at ${d.W}, 1x: ${esc(page)}, ${day}</h1>${body}`, 1480, path.join(out, `sections-${d.W}.jpg`), tmp, 'sections');
  }
}
async function sheet(B, html, W, file, tmp, name) {
  const f = path.join(tmp, `_sheet-${name}.html`);
  writeFile(f, html);
  await B.S('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 1, mobile: false });
  let off = null;
  const loaded = new Promise((r) => { off = B.on((m) => { if (m.method === 'Page.loadEventFired') r(); }); });
  await B.S('Page.navigate', { url: B.url(f) });
  await Promise.race([loaded, sleep(15000)]);
  if (typeof off === 'function') off();
  await B.ev('Promise.all([...document.images].map(i => i.decode().catch(() => 0))).then(() => 1)');
  const tall = 'Math.ceil(document.body.getBoundingClientRect().height * (parseFloat(document.body.style.zoom) || 1))';
  let H = await B.ev(tall);
  // a very long sheet is drawn smaller rather than cut
  if (H > 14000) { await B.ev(`(document.body.style.zoom = ${(14000 / H).toFixed(4)}, 1)`); H = await B.ev(tall); }
  H = Math.min(14000, Math.max(200, H));
  await B.S('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await B.ev(call(settleIn, 120));
  const { data } = await B.S('Page.captureScreenshot', { format: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  writeFile(file, Buffer.from(data, 'base64'));
}

/* ---------------------------------------------------------------- the strip (clean-6b item 4) */
// The moments above film only the held stages; the breaks the r23 critics found sit between sections and in the hero's
// exit (a stub of the window from the section before, two beats at once, a thumbnail strip appearing from nowhere, a
// photograph over another). With --round (or --strip) this scrolls the whole page at 1440 as a visitor does: real
// mouse-wheel input in 100px ticks (the kit's smooth wheel, the pins and the scrubs follow it as they follow a hand;
// scrollTo only where the wheel moves nothing), a frame every half screen once the page has settled, numbered, 30 at
// most: strip-1440.jpg.
export const STRIP = { step: 0.5, tick: 100, max: 30 };
async function filmStrip(B, url, tmp) {
  const { S, ev } = B, W = 1440, VH = 900;
  const ua = String((await S('Browser.getVersion')).userAgent || '').replace(/HeadlessChrome/g, 'Chrome');
  await S('Emulation.setDeviceMetricsOverride', { width: W, height: VH, deviceScaleFactor: 1, mobile: false });
  if (ua) await S('Emulation.setUserAgentOverride', { userAgent: ua });
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] }).catch(() => {});
  let off = null;
  const loaded = new Promise((r) => { off = B.on((m) => { if (m.method === 'Page.loadEventFired') r(); }); });
  await S('Page.navigate', { url });
  await Promise.race([loaded, sleep(20000)]);
  if (typeof off === 'function') off();
  await ev(`new Promise(r => { const t = performance.now(), kit = !!document.querySelector('script[src*="system.js"]'); (function w() { if (document.documentElement.dataset.ready || performance.now() - t > (kit ? 6000 : 1200)) r(1); else setTimeout(w, 50); })(); })`);
  await ev('document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]).then(() => 1) : 1');
  await sleep(800);
  const pos = () => ev('Math.round(scrollY)');
  const bottom = () => ev('Math.max(0, document.documentElement.scrollHeight - innerHeight)');
  const frames = [];
  let target = 0;
  for (let k = 0; k < STRIP.max; k++) {
    if (k) {
      const end = await bottom();
      target = Math.min(end, target + Math.round(VH * STRIP.step));
      const from = await pos();
      // the ticks a hand would give, until the page stands at the next half screen (a smooth wheel eases each one over
      // a few frames, so the position is read again between ticks)
      for (let t = 0; t < 30; t++) {
        const now = await pos(); if (now >= target - 4) break;
        await S('Input.dispatchMouseEvent', { type: 'mouseWheel', x: W / 2, y: VH / 2, deltaX: 0, deltaY: Math.min(STRIP.tick, Math.max(20, target - now)) });
        await sleep(90);
      }
      if ((await pos()) <= from + 2 && target > from + 2) await ev(`(scrollTo(0, ${target}), 1)`);   // a page the wheel does not move
    }
    await sleep(650);
    await ev(call(settleIn, 160));
    const at = await pos();
    const r = await S('Page.captureScreenshot', { format: 'jpeg', quality: 72, clip: { x: 0, y: at, width: W, height: VH, scale: 1 / 3 } });
    const file = path.join(tmp, `strip-${String(k + 1).padStart(2, '0')}.jpg`);
    writeFile(file, Buffer.from(r.data, 'base64'));
    frames.push({ n: k + 1, y: at, screens: Math.round((at / VH) * 100) / 100, file });
    if (at >= (await bottom()) - 4) break;
  }
  return frames;
}
async function drawStrip(B, frames, out, tmp, page) {
  if (!frames.length) return;
  const day = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const cells = frames.map((f) => `<div class="c"><p class="l"><b>${f.n}</b>${f.screens} screens</p><img src="${esc(B.url(f.file))}" width="480" height="300"></div>`).join('');
  const style = 'body{margin:0;background:#2b2b2b;color:#ededed;font:14px/1.35 "Segoe UI",system-ui,Arial,sans-serif;padding:20px;width:1476px}h1{font-size:16px;font-weight:600;margin:0 0 14px}.g{display:grid;grid-template-columns:repeat(3,480px);gap:14px 12px}.l{margin:0 0 6px}.l b{display:inline-block;background:#ededed;color:#111;padding:1px 7px;margin-right:8px;font-size:15px}.c img{display:block;background:#444}';
  await sheet(B, `<!doctype html><meta charset="utf-8"><style>${style}</style><h1>The whole page at 1440, scrolled by the wheel: ${esc(page)}, ${day}. ${frames.length} frames, one every half screen, numbered in scroll order</h1><div class="g">${cells}</div>`, 1516, path.join(out, 'strip-1440.jpg'), tmp, 'strip');
}

/* ---------------------------------------------------------------- inspect.md: what was measured, in words */
const pct = (x) => (x >= 0.995 ? '100%' : x < 0.01 && x > 0 ? '<1%' : Math.round(x * 100) + '%');
function hintLines(v, sameHand) {
  const L = [], p = v.px, fr = v.frame, raster = v.type === 'raster' || v.type === 'canvas';
  const vArea = v.r.w * v.r.h;
  if (fr && !fr.self) L.push(`Frame: \`${fr.sel}\` (${fr.why}), ${Math.round(fr.r.w)}×${Math.round(fr.r.h)} px, ground ${fr.ground}${fr.gradient ? ', a gradient' : ''}${fr.shadow ? ', a shadow' : ''}${fr.radius ? `, radius ${Math.round(fr.radius)}px` : ''}; the visual is ${pct(vArea / Math.max(1, fr.r.w * fr.r.h))} of its area.`);
  else if (fr) L.push(`Frame: its own box (${fr.why}), ground ${fr.ground}${fr.gradient ? ', a gradient' : ''}${fr.shadow ? ', a shadow' : ''}${fr.border ? ', a border' : ''}${fr.radius ? `, radius ${Math.round(fr.radius)}px` : ''}.`);
  else L.push('Frame: none around it (it sits on the section\'s ground); measured inside its own box.');
  if (p && !(raster && (!fr || fr.self))) {
    if (p.empty) L.push(`Drawn content: almost none; ${pct(p.ink)} of the frame differs from its ground ${p.ground}.`);
    else {
      const m = p.box, big = Math.max(m.t, m.b, m.l, m.r), side = big === m.t ? 'above' : big === m.b ? 'below' : big === m.l ? 'left of' : 'right of';
      const e = p.edgeBars || {}, bars = [e.t && `a ${e.t}px bar along the top`, e.b && `a ${e.b}px bar along the bottom`, e.l && `a ${e.l}px bar on the left`, e.r && `a ${e.r}px bar on the right`].filter(Boolean);
      L.push(`Drawn content spans ${pct(p.spanW)} of the frame's width and ${pct(p.spanH)} of its height (${pct(p.boxShare)} of its area); ink on ${pct(p.ink)} of the frame; empty margin ${m.t}px above, ${m.r}px right, ${m.b}px below, ${m.l}px left of it in a ${p.frameCss.w}×${p.frameCss.h}px frame${bars.length ? ` (inside ${bars.join(' and ')})` : ''}${big > 0.2 * Math.min(p.frameCss.w, p.frameCss.h) ? `; the widest, ${big}px ${side} the content` : ''}${p.bars.rows || p.bars.cols ? '; bars, borders and rules are not counted as content' : ''}.${p.boxShare < FRAME_SHARE ? ` Under ${Math.round(FRAME_SHARE * 100)}% of its frame: the share the gate's small-in-frame (a drawing) and view-thin (a view) WARN at.` : ''}`);
    }
  }
  if (v.svg) {
    const s = v.svg, top = s.fills[0];
    const area = (x) => `${Math.round((x || 0) * 100)}% of their area`;
    const flat = s.filled && top ? (s.solid === 1 && !s.grads && !s.pats ? `every filled shape has the same fill (${top[0]}): flat` : s.topShare >= 0.5 ? `one flat fill (${top[0]}) on ${top[1]} of ${s.filled} filled shapes, ${area(s.topShare)}` : `the most used flat fill (${top[0]}) on ${top[1]} of ${s.filled} filled shapes, ${area(s.topShare)}`) : 'no filled shape';
    const fx = [s.grads ? `gradient on ${s.grads} shape${s.grads > 1 ? 's' : ''} (${area(s.gradShare)})` : 'no gradient', s.filters || s.cssFilter ? `filter${s.cssFilter ? ' (' + s.cssFilter + ')' : ''}` : 'no filter', s.pats ? 'pattern' : 'no pattern', s.clips ? `clip or mask on ${s.clips}` : 'no clip'];
    const strokes = s.strokes.length ? `strokes in ${s.strokes.length} width${s.strokes.length > 1 ? 's' : ''} (${s.strokes.map(([w, n]) => `${w}px ×${n}`).join(', ')})` : 'no strokes';
    L.push(`SVG: ${s.shapes} shapes${s.ground ? ' on a ground shape that fills the drawing' : ''}; ${flat}; ${s.solid} solid fill${s.solid === 1 ? '' : 's'}${s.fills.length ? ' (' + s.fills.map(([c, n]) => `${c} ×${n}`).join(', ') + ')' : ''}; ${fx.join(', ')}; ${strokes}; shapes by size ${s.sizes[0]} large, ${s.sizes[1]} medium, ${s.sizes[2]} small${s.sizes[2] === 0 ? ' (no fine detail)' : ''}${s.alpha ? `; ${s.alpha} with transparency` : ''}.`);
  }
  if (v.raster) {
    const x = v.raster;
    if (x.broken || (!x.nw && !x.video)) L.push(`Raster: ${x.src || '(no source)'} did not load: the frame shows nothing.`);
    else if (x.nw) {
      const fit = x.fit || 'fill', sx = x.rw / x.nw, sy = x.rh / x.nh;
      const s = fit === 'contain' ? Math.min(sx, sy) : fit === 'scale-down' ? Math.min(1, sx, sy) : fit === 'none' ? 1 : Math.max(sx, sy);
      const dev = Math.round(s * DPR * 100) / 100, need = Math.ceil(x.nw * s * DPR);
      L.push(`Raster: ${x.video ? (x.playing ? 'a playing video' : 'a video poster') + ', ' : ''}${x.src || 'inline data'} is ${x.nw}×${x.nh}, drawn at ${Math.round(x.rw)}×${Math.round(x.rh)} css px (object-fit ${fit}): ${dev} device px per file px on a 2x screen${dev > 1.05 ? `, soft (it needs a file ${need} px wide)` : ', sharp'}.`);
    } else L.push(`Raster: a video with no poster${x.playing ? ', playing' : ''}.`);
    const byName = /placeholder|placehold|dummy|lorem|picsum|fakeimg|stand-?in|sample-image/i.test(x.src || '') || /placeholder/i.test(x.alt || '');
    const blank = p && p.ink < 0.015 && (p.tones || 0) <= 2;
    if (x.placeholder || byName || x.data && x.nw <= 2 || blank) L.push(`Placeholder: ${[x.placeholder ? 'inside [data-placeholder]' : '', byName ? 'its name or alt says so' : '', x.data && x.nw <= 2 ? 'a tiny inline image' : '', blank ? 'it shows almost one colour' : ''].filter(Boolean).join('; ')}.`);
    else L.push('Placeholder: not by name, mark or an empty picture.');
  }
  if (v.type === 'canvas' && p) L.push(`Canvas: drawn by script${p.empty ? '; it shows almost only its ground (blank when shot)' : ''}.`);
  if (v.text) {
    const t = v.text, a = t.accents;
    const focal = !a.length ? 'no item in a saturated colour: nothing stands out by colour'
      : a.reduce((s, x) => s + x.n, 0) <= 3 ? `${a.reduce((s, x) => s + x.n, 0) === 1 ? 'one item stands out' : `${a.reduce((s, x) => s + x.n, 0)} items stand out`} by colour (${a.map((x) => `${x.hex}: ${x.labels.join(', ')}`).join('; ')})`
        : `${a.reduce((s, x) => s + x.n, 0)} items in ${a.length} saturated colour${a.length > 1 ? 's' : ''} (${a.map((x) => `${x.hex} ×${x.n}: ${x.labels.join(', ')}`).join('; ')})`;
    L.push(`${v.kind === 'product-view' ? 'Product view' : v.kind === 'diagram' ? 'Diagram' : 'Figure'}: ${t.items} text item${t.items === 1 ? '' : 's'} in ${t.rows} row${t.rows === 1 ? '' : 's'}; ${t.sizes.length} font size${t.sizes.length === 1 ? '' : 's'}${t.sizes.length ? ' (' + t.sizes.join(', ') + 'px)' : ''}; ${focal}; ${t.selected ? 'a selected state: ' + t.selected : 'no selected state'}${v.svgs ? `; ${v.svgs} drawing${v.svgs > 1 ? 's' : ''} inside` : ''}.`);
    if (t.cut) L.push(`Cut text: ${t.cut} text item${t.cut > 1 ? 's run' : ' runs'} past the visual's edge (${t.cutText.join(', ')}): clipped where the box ends.`);
  }
  // tones count for drawn things; in a product view or diagram the anti-aliased type is most of the colours
  const drawn = /^(svg|figure|canvas|raster)$/.test(v.kind);
  if (p && !p.empty && p.dominant) L.push(`Colour: the largest drawn tone ${p.dominant} on the frame's ground ${p.ground}: ${p.contrast}:1${p.contrast < 1.5 ? ' (under 1.5:1: tone on tone, it barely separates from its ground)' : p.contrast < 3 ? ' (under 3:1: soft against its ground)' : ''}${drawn ? `; ${p.tones} colour${p.tones === 1 ? '' : 's'} make 80% of its drawn pixels${p.tones <= 4 ? ' (flat: few tones)' : ''}` : ''}.`);
  if (p && p.around && fr) L.push(`Against the page: the frame's ground ${p.ground} on ${p.around}: ${p.frameContrast}:1${p.frameContrast < 1.2 ? ` (the frame barely separates from the page by colour${fr.border ? '; its border marks it' : fr.shadow ? '; its shadow marks it' : ''})` : ''}.`);
  if (v.cut) L.push(`Cut: the crop stops at ${MAX_SCREENS} screens; the visual and its frame are taller.`);
  if (sameHand) L.push(sameHand);
  return L;
}
function writeNotes(views, o) {
  const kinds = new Set(views.flatMap((v) => v.visuals.map((x) => x.kind)));
  const qs = o.checklist.filter((q) => (q.kinds || []).some((k) => k === '*' || kinds.has(k)));
  const L = [`# Inspect: ${o.page}`, '', `Rendered ${new Date().toISOString().replace(/\.\d+Z$/, 'Z')} at 1440×900 and 390×844, device pixel ratio 2, in ${o.seconds} s. ${views.map((v) => `${v.visuals.length} visual${v.visuals.length === 1 ? '' : 's'} at ${v.W}${v.found > v.visuals.length ? ` (the ${v.visuals.length} largest of ${v.found})` : ''}`).join(', ')}.`, '',
    `Open the sheets (${o.sheets.join(', ')}), then each crop below at full size: it is the visual and its frame at 2x with 24 px around it. The hints are measurements, not verdicts; they say where to look. Then answer the finish questions at the end for each visual, change what reads crude, rebuild, and look again.`, ''];
  for (const v of views) {
    L.push(`## ${v.W}`, '');
    if (!v.visuals.length) { L.push('No visual found at this width.', ''); continue; }
    // the page's visuals side by side, for the consistency question
    const strokes = new Set(v.visuals.flatMap((x) => (x.svg ? x.svg.strokes.map(([w]) => w) : [])));
    const radii = new Set(v.visuals.map((x) => x.frame && Math.round(x.frame.radius)).filter((r) => r != null));
    L.push('| id | kind | size | frame | drawn content | detail | colour |', '|---|---|---|---|---|---|---|');
    for (const x of v.visuals) {
      const p = x.px;
      const cover = p && !p.empty && p.box ? `spans ${pct(p.spanW)} × ${pct(p.spanH)}, ink ${pct(p.ink)}` : p && p.empty ? 'almost none' : '';
      const detail = x.svg ? `${x.svg.shapes} shapes, ${x.svg.solid} fills${x.svg.grads ? ', gradient' : ''}` : x.text ? `${x.text.items} items, ${x.text.rows} rows` : x.raster && x.raster.nw ? `${x.raster.nw}×${x.raster.nh} file` : '';
      L.push(`| ${x.id} | ${KIND[x.kind] || x.kind} | ${Math.round(x.r.w)}×${Math.round(x.r.h)} | ${x.frame ? (x.frame.self ? 'own box' : 'panel ' + Math.round(x.frame.r.w) + '×' + Math.round(x.frame.r.h)) : 'none'} | ${cover} | ${detail} | ${p && p.dominant ? `${p.dominant} on ${p.ground}, ${p.contrast}:1${/^(svg|figure|canvas|raster)$/.test(x.kind) ? `, ${p.tones} tones` : ''}` : ''} |`);
    }
    L.push('', `Across the ${v.visuals.length} visuals at ${v.W}: frame radii ${radii.size ? [...radii].sort((a, b) => a - b).map((r) => r + 'px').join(', ') : 'none'}; svg stroke widths ${strokes.size ? [...strokes].sort((a, b) => a - b).map((w) => w + 'px').join(', ') : 'none'}.`, '');
    for (const x of v.visuals) {
      L.push(`### ${x.id}: ${KIND[x.kind] || x.kind}, ${Math.round(x.r.w)}×${Math.round(x.r.h)} px`, '', `\`${x.sel}\`${x.section && !x.sel.startsWith(x.section) ? ` in \`${x.section}\`` : ''}. Crop: ${x.file} (${x.crop.w * DPR}×${x.crop.h * DPR} px).${x.marks.length ? ' Marks: ' + x.marks.join(', ') + '.' : ''}`, '');
      for (const h of hintLines(x)) L.push('- ' + h);
      const ask = qs.filter((q) => q.kinds.includes('*') || q.kinds.includes(x.kind)).map((q) => q.id);
      L.push(`- Ask: ${ask.join(', ')}.`, '');
    }
  }
  const s = views[0].sections;
  if (s.length) { L.push('## Sections at 1440', '', ...s.map((x) => `- ${x.id}: \`${x.sel}\`, ${x.w}×${x.h} px (${Math.round((x.h / views[0].VH) * 100) / 100} screens)${x.cut ? ', cut at three screens in the sheet' : ''}`), ''); }
  // the filmed strip: what moves, in frames (moments-1440.jpg)
  if (o.film) {
    const f = o.film, pc = (x) => Math.round(x * 100) + '%', q = String.fromCharCode(96);
    L.push('## Filmed with motion on, at 1440', '');
    if (f.error) L.push('The strip could not be filmed: ' + f.error, '');
    else if (!f.stages.length && !f.parts.length) L.push('Nothing on the page is held on screen or follows the scroll: there is no strip. Every page takes one big moment (' + q + 'references/motion.md' + q + ').', '');
    else {
      L.push('Open ' + q + 'moments-1440.jpg' + q + ': six frames in scroll order across each part. Look at the move, not at one still: does half the screen change, do the frames differ from each other, is every frame a finished composition with whole words?', '');
      for (const s of f.stages) L.push('- ' + s.id + ': ' + q + s.sel + q + ' is held for ' + s.screens + ' screen' + (s.screens === 1 ? '' : 's') + ' of scroll (from ' + s.y0 + ' to ' + s.y1 + 'px); ' + pc(s.share) + ' of the screen changes inside it' + (s.big ? (s.share < CHANGE_MIN ? ' (the architecture\'s held stage, ' + pc(s.area) + ' of the screen, changes over most of it: a big moment as delivered).' : '.') : ' (' + pc(CHANGE_MIN) + ' at least for a big moment' + (s.area < CHANGE_MIN ? '; the stage covers ' + pc(s.area) + ' of the screen' : '') + ').'));
      for (const s of f.stages) for (const c of s.cut || []) L.push('- ' + s.id + ' cut: the ' + c.tag + ' "' + c.text + '" sits ' + c.by + 'px under ' + c.under + ' at frame ' + (c.at + 1) + ' of the hold: give the stage the nav\'s height on top (' + q + '--ar-top' + q + ' / ' + q + '--nav' + q + ') or start the words lower.');
      for (const p of f.parts) L.push('- ' + p.id + ': ' + q + p.sel + q + ', as it crosses the screen (from ' + p.y0 + ' to ' + p.y1 + 'px).');
      if (!bigVerdict(f.stages).pass) L.push('', 'No big moment: no stage is held for a screen of scroll or more while ' + pc(CHANGE_MIN) + ' of the screen changes inside it. Build the big moment the plan dealt, as dealt; the motion-big check of the gate FAILs the page without one.');
      L.push('');
    }
  }
  // the strip: the whole page by the wheel, the hand-overs the moments do not film
  if (o.strip && o.strip.length) {
    const q = String.fromCharCode(96);
    L.push('## The strip at 1440', '', 'Open ' + q + 'strip-1440.jpg' + q + ': ' + o.strip.length + ' frames of the whole page scrolled by the wheel, one every half screen, numbered (' + o.strip.map((f) => f.n + ' at ' + f.screens).join(', ') + ' screens). Fix every frame that shows two beats at once, a stub of a picture or window from the section before (under a quarter of it left, with nothing to read), a picture over another picture, a strip of thumbnails or chips appearing from nowhere, or a headline cut by the screen\'s edge at rest; write each fix under **Changed** in polish.md with its frame number (strip 7: ...).', '');
  }
  L.push('## Finish questions', '', 'Ask them of each visual in its crop, at full size (`references/craft-checklist.json`; the ids are named under each visual):', '');
  for (const q of qs) L.push(`- **${q.id}** (${q.kinds.map((k) => (k === '*' ? 'every visual' : KIND[k] || k)).join(', ')}): ${q.question}`);
  L.push('');
  return L.join('\n');
}

// run last: every constant above is set by now
if (isMain) {
  try { process.exitCode = await main(); } catch (e) { console.error('inspect: ' + (e && e.stack || e)); process.exitCode = 1; }
}
