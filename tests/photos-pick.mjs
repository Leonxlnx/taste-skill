#!/usr/bin/env node
// photos.mjs pick and round 13's pictures (7 Dec): snapshots opened and closed pages (a parked car, garden chairs, a flat
// grey sky), one page showed six glasses of wine, and a blue-sky frame sat on a clay palette. No network, no browser.
//  1. the hero (the lead) is a frame rated 8 or more, never one marked soft, for every trade and seed; every dealt frame
//     says whether it may close the page (close: rated 8 or more, not soft); a trade with no such lead deals no hero;
//  2. no subject more than twice on a page: in one deal, and with the frames already fetched into the page's folder
//     (credits.json beside the pictures, found through --out or the .taste-skill/history.json it keeps) counted;
//  3. one grade: the library's frames on disk carry a measured warmth and luma (photos.mjs measure), and a page whose
//     first frame is warm is dealt warmer frames than one whose first frame is cold.
//   node tests/photos-pick.mjs   (scratch in $TASTE_SKILL_TMP when set, else the OS temp folder)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../skills/taste-skill/scripts/photos.mjs', import.meta.url));
const LIB = JSON.parse(fs.readFileSync(new URL('../skills/taste-skill/assets/photos/photos.json', import.meta.url), 'utf8'));
const byId = new Map(LIB.photos.map((p) => [p.id, p]));
const P = await import(pathToFileURL(SCRIPT).href);
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'photos-pick-'));
const ok = (m) => console.log('ok - ' + m);
const env = { ...process.env }; delete env.TASTE_SKILL_RECENT;
function pick(args, cwd = TMP) {
  const r = spawnSync(process.execPath, [SCRIPT, 'pick', ...args, '--json', '--no-recent'], { cwd, encoding: 'utf8', env, windowsHide: true, timeout: 60000 });
  assert.equal(r.status, 0, 'pick ' + args.join(' ') + ': ' + r.stderr);
  return JSON.parse(r.stdout);
}
const dealt = (j) => j.photos.filter((p) => !p.empty).map((p) => byId.get(p.id));
const site = (name, ids, viaHistory) => {
  const dir = path.join(TMP, name);
  fs.mkdirSync(path.join(dir, 'assets', 'img'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'assets', 'img', 'credits.json'), JSON.stringify({ photos: ids.map((id) => ({ id, file: `photo-${id}-1200.webp` })) }));
  if (viaHistory) { fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true }); return ['--history', path.join(dir, '.taste-skill', 'history.json')]; }
  return ['--out', dir];
};

// ---------------------------------------------------------------- 1. the hero and the close
{
  let leads = 0;
  for (const trade of Object.keys(LIB.trades)) {
    if (LIB.trades[trade].shopOnly) continue;
    for (const seed of ['a1', 'b2', 'c3']) {
      const j = pick(['--trade', trade, '--draft-lead', '--sections', 'hero,detail,hands', '--seed', seed]);
      for (const p of j.photos.filter((x) => !x.empty)) assert.equal(p.close, p.quality >= 8 && !byId.get(p.id).soft, `${trade} ${seed}: ${p.id} close ${p.close}`);
      if (!j.lead) continue;
      leads++;
      const p = byId.get(j.lead);
      assert.ok(p.quality >= 8, `${trade} ${seed}: the lead ${p.id} is rated ${p.quality}`);
      assert.ok(!p.soft, `${trade} ${seed}: the lead ${p.id} is marked soft`);
    }
  }
  assert.ok(leads >= 20, 'leads were dealt at all: ' + leads);
  const bar = pick(['--trade', 'bar', '--draft-lead', '--sections', 'hero,wine', '--seed', 'a1']);
  assert.equal(bar.lead, null, 'the bar trade holds no lead rated 8 or more');
  assert.ok(bar.notes.some((n) => /a hero is a frame rated 8 or more, never one marked soft/.test(n)), 'the note says why: ' + bar.notes.join(' | '));
  ok(`the lead is rated 8 or more and never soft (${leads} leads over every trade and three seeds); each frame says close yes or no; a trade with no such frame deals no hero`);
}

// ---------------------------------------------------------------- 2. no subject more than twice on a page
{
  const count = (ps) => ps.reduce((m, p) => m.set(p.subject, (m.get(p.subject) || 0) + 1), new Map());
  // round 13's wine bar: five drinks and three rooms in one deal before (three wine sections: with the soft long table
  // left out, clean-4 item 4, two wine sections no longer reach the cap)
  const j = pick(['--trade', 'bar', '--draft-lead', '--pictures', '8', '--sections', 'hero,room,pasta,pasta,menu,wine,wine,wine,room,room,table', '--seed', 'am4fiy']);
  const c = count(dealt(j));
  assert.ok([...c.values()].every((n) => n <= 2), 'the wine bar: ' + JSON.stringify([...c]));
  assert.ok(j.notes.some((n) => /no subject more than 2 times on a page/.test(n)), 'the note: ' + j.notes.join(' | '));
  for (const [trade, secs] of [['cafe', 'hero,bar,bar,coffee,coffee,beans,beans,hands,hands'], ['hotel', 'hero,rooms,rooms,rooms,breakfast,breakfast,breakfast,detail,detail'], ['florist', 'hero,bouquet,bouquet,bouquet,stems,stems,detail,detail'], ['interior', 'hero,rooms,rooms,rooms,projects,projects,detail,detail,texture']]) {
    for (const seed of ['a1', 'b2']) {
      const d = pick(['--trade', trade, '--draft-lead', '--pictures', '12', '--sections', secs, '--seed', seed]);
      const n = count(dealt(d));
      assert.ok([...n.values()].every((x) => x <= 2), `${trade} ${seed}: ${JSON.stringify([...n])}`);
    }
  }
  // the page's frames already fetched count: two drinks on the page, so no third
  const drinks = LIB.photos.filter((p) => p.trades.includes('bar') && p.subject === 'drink' && p.files && p.quality >= 7 && !p.weak).slice(0, 2).map((p) => p.id);
  assert.equal(drinks.length, 2);
  for (const [name, via] of [['by-out', false], ['by-history', true]]) {
    const args = site(name, drinks, via);
    const e = pick(['--trade', 'bar', '--draft-lead', '--pictures', '8', '--sections', 'wine,wine,detail', '--seed', 'a1', ...args]);
    const ps = dealt(e);
    assert.ok(!ps.some((p) => p.subject === 'drink'), `${name}: a third drink on the page: ${ps.map((p) => p.id + ':' + p.subject).join(', ')}`);
    assert.ok(!ps.some((p) => drinks.includes(p.id)), `${name}: a frame already on the page dealt again`);
    assert.ok(e.notes.some((n) => /no subject more than 2 times on a page \(the 2 frames already fetched/.test(n)), `${name}: ` + e.notes.join(' | '));
  }
  ok('no subject more than twice on a page: the wine bar\'s deal, four trades by two seeds, and a page whose folder already holds two drinks (found by --out and by its history file)');
}

// ---------------------------------------------------------------- 3. one grade
{
  assert.deepEqual(P.gradeOf(Buffer.from([255, 128, 0, 255, 128, 0])), { warmth: 1, luma: 0.57 }, 'an orange frame');
  assert.deepEqual(P.gradeOf(Buffer.from([0, 64, 255])), { warmth: -1, luma: 0.25 }, 'a blue frame');
  const onDisk = LIB.photos.filter((p) => Array.isArray(p.files) && p.files.length);
  assert.ok(onDisk.length > 200 && onDisk.every((p) => typeof p.warmth === 'number' && typeof p.luma === 'number'), 'every frame on disk is measured (photos.mjs measure --write)');
  assert.match(LIB.fields.warmth || '', /mean red - mean blue/, 'the field is described');
  // a hotel page whose first frame is the warmest of its trade, and one whose first is the coldest
  const hot = LIB.photos.filter((p) => p.trades.includes('hotel') && typeof p.warmth === 'number' && p.quality >= 7 && !p.weak).sort((a, b) => a.warmth - b.warmth);
  const cold = hot[Math.floor(hot.length * 0.1)], warm = hot[Math.floor(hot.length * 0.9)];
  const secs = ['--trade', 'hotel', '--draft-lead', '--pictures', '10', '--sections', 'breakfast,breakfast,rooms,rooms,detail,detail', '--seed', 'g1'];
  const W = dealt(pick([...secs, ...site('warm', [warm.id])])).filter((p) => typeof p.warmth === 'number');
  const C = dealt(pick([...secs, ...site('cold', [cold.id])])).filter((p) => typeof p.warmth === 'number');
  const mean = (ps) => ps.reduce((s, p) => s + p.warmth, 0) / ps.length;
  assert.ok(W.length >= 4 && C.length >= 4, 'frames dealt');
  assert.ok(mean(W) > mean(C) + 0.04, `the warm page ${mean(W).toFixed(3)} against the cold page ${mean(C).toFixed(3)}`);
  const near = (ps, a) => ps.filter((p) => Math.abs(p.warmth - a.warmth) <= 0.08).length;
  assert.ok(near(W, warm) > near(C, warm) && near(C, cold) > near(W, cold), 'each page keeps nearer its own first frame');
  ok(`one grade: every frame on disk measured; a page that starts warm (${warm.warmth}) is dealt warmer frames (${mean(W).toFixed(2)}) than one that starts cold (${cold.warmth}: ${mean(C).toFixed(2)})`);
}

// ---------------------------------------------------------------- 4. the brief's own subject (fix-31, round 14)
// a fresh-pasta kitchen got dried pasta from a jar, a modern stoneware shop antique museum pieces: a frame that takes the
// other side of the brief's words is never dealt, the rest rank by the brief's words they share
{
  assert.equal(P.contradicts('Modern stoneware, thrown on the wheel in Lisbon', 'stoneware bowl ming dynasty metropolitan museum of art'), true);
  assert.equal(P.contradicts('Fresh pasta rolled by hand every afternoon', 'dried pasta spilling from a glass jar'), true);
  assert.equal(P.contradicts('A cafe with freshly roasted beans', 'hot water poured from a kettle, jars and cups'), false, 'a jar alone is no contradiction');
  assert.equal(P.contradicts('A modern hotel full of antique furniture', 'antique chair'), false, 'a brief that names both sides keeps both');
  assert.equal(P.contradicts('A tailor in the old town', 'antique sewing machine'), false, 'a brief that names neither side keeps both');
  // the library's own tags carry what the alt does not say: the antique sewing machine never goes to a modern studio
  const sewing = 'm58901462';
  assert.ok(byId.get(sewing).tags.includes('antique'), 'the hand-cranked machine is tagged antique');
  let antique = 0, plain = 0;
  for (const seed of ['s1', 's2', 's3', 's4', 's5', 's6']) {
    const args = ['--trade', 'sewing workshop', '--draft-lead', '--pictures', '12', '--sections', 'detail,detail,detail,tools', '--seed', seed];
    if (dealt(pick([...args, '--brief', 'A modern sewing studio for alterations and new garments'])).some((p) => p.id === sewing)) antique++;
    if (dealt(pick([...args, '--brief', 'A sewing studio for alterations'])).some((p) => p.id === sewing)) plain++;
  }
  assert.equal(antique, 0, 'a modern studio was dealt the antique machine');
  assert.ok(plain >= 2, 'the antique machine stays in a plain sewing studio deal: ' + plain + ' of 6');
  // the pasta frame, tagged fresh, leads a bar's food rows when the brief is about fresh pasta
  const pasta = 'm62125591';
  const first = (brief) => { const d = dealt(pick(['--trade', 'bar', '--draft-lead', '--pictures', '12', '--sections', 'food,food,food', '--seed', 'p1', ...(brief ? ['--brief', brief] : [])])); return d.findIndex((p) => p.id === pasta); };
  const ranked = first('Fresh pasta, rolled and cut by hand: tagliatelle every evening');
  assert.ok(ranked === 0, 'the fresh tagliatelle frame is not the first food frame for a fresh pasta brief: ' + ranked);
  ok(`the brief's subject: contradicting frames never dealt (the antique machine 0 of 6 modern-studio deals, ${plain} of 6 plain ones), the fresh tagliatelle first for a fresh pasta brief`);
}

fs.rmSync(TMP, { recursive: true, force: true });
