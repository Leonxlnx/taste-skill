#!/usr/bin/env node
// The gate holds the built hero to the dealt one (deal-1 item 4). Two fixture pages, measured by check.mjs at 1440x900 in
// one headless Chrome each (layout-check.js lyRules.heroSig), against a plan that dealt the full-bleed photograph hero:
// a page that builds a split instead FAILs hero-match, the page that builds the photograph passes. Then the kit: every
// hero in heroes.json carries a signature measured from its demo, and sig.mjs --check finds them current.
//   node tests/hero-match.mjs    (TASTE_SKILL_TMP for the scratch folder, TASTE_SKILL_CHROME_PROFILE for Chrome)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
// the machine's recent deals (assets/layout/recent.mjs, on by default) stay out of this test's draws unless it names a file
process.env.TASTE_SKILL_RECENT ||= 'off';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const { loadHeroes, heroMatch, expectedSig, heroRule } = await import(pathToFileURL(path.join(root, 'scripts/lib/hero-sig.mjs')).href);
const temp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'hero-match-'));
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(temp, 'chrome');
const ok = msg => console.log('ok - ' + msg);

const picture = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1800' height='1100'><rect width='100%25' height='100%25' fill='%23687a5c'/><circle cx='1300' cy='420' r='260' fill='%23a9b38f'/></svg>";
const page = (hero, css) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Guided gravel rides</title><style>
body { margin: 0; font: 18px/1.5 system-ui, sans-serif; color: #1d1d1b; background: #f6f4ef; }
.nav { height: 72px; } .wrap { max-width: 1280px; margin: 0 auto; padding: 0 80px; }
h1 { font-size: 64px; line-height: 1.05; margin: 0 0 24px; font-weight: 500; } p { margin: 0 0 24px; max-width: 40ch; }
.btn { display: inline-block; padding: 14px 22px; background: #1d1d1b; color: #fff; text-decoration: none; border-radius: 6px; }
section + section { padding: 112px 0; } ${css}
</style></head><body><header class="nav"><div class="wrap">Rides</div></header><main>${hero}
<section id="tours"><div class="wrap"><h2>Three tours</h2><p>Two, three or five days.</p></div></section></main></body></html>\n`;
const words = `<h1>Guided gravel rides in the Black Forest</h1><p class="hero__lead">Two to five days on forest roads, a van for your bags and a guesthouse every night.</p><a class="btn" href="#tours">See the tours</a>`;
const split = page(`<section class="hero hero--split"><div class="wrap"><div class="grid"><div class="hero__text">${words}</div><div class="hero__media"><img src="${picture}" alt="A forest road"></div></div></div></section>`,
  `.hero { height: 828px; } .grid { display: grid; grid-template-columns: 7fr 5fr; gap: 24px; padding-top: 48px; } .hero__media { height: 700px; } .hero__media img { width: 100%; height: 100%; object-fit: cover; display: block; }`);
const photo = page(`<section class="hero hero--photo"><img class="hero__bg" src="${picture}" alt="A forest road"><div class="wrap"><div class="hero__text">${words}</div></div></section>`,
  `.hero { position: relative; height: 900px; margin-top: -72px; } .hero__bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } .hero .wrap { position: relative; padding-top: 300px; } .hero__text { width: 60%; color: #fff; }`);

const sigOf = name => {
  const file = path.join(temp, name + '.html');
  fs.writeFileSync(file, name === 'split' ? split : photo);
  const r = spawnSync(process.execPath, [path.join(root, 'assets/layout/check.mjs'), '--url', file, '--sizes', '1440x900', '--json', '--no-stress', '--no-finish', '--profile', profile], { encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 1 << 26 });
  const report = JSON.parse(r.stdout || 'null');
  assert.ok(Array.isArray(report) && report[0]?.hero, name + ': check.mjs gave no hero (' + (r.stderr || '').split('\n')[0] + ')');
  return report[0].hero.sig;
};
const { heroes } = loadHeroes(path.join(root, 'assets/layout'));
const plan = { version: '2.5.4', hero: 'photo', heroScale: 'quiet', heroAlign: 'left' };

// the dealt hero's signature: the full-bleed photograph with the words over it
const want = expectedSig(plan, heroes);
assert.deepEqual([want.sig.text, want.sig.media, want.sig.h1], ['over', 'behind', 'quiet'], 'the photo hero\'s signature: ' + JSON.stringify(want.sig));

const wrong = sigOf('split');
assert.deepEqual([wrong.text, wrong.media], ['left', 'right'], 'the split fixture measures as ' + JSON.stringify(wrong));
const fails = heroMatch(plan, wrong, heroes);
assert.equal(fails.length, 1, 'a split built where the deal said a full-bleed photograph: ' + JSON.stringify(fails));
assert.equal(fails[0].check, 'hero-match');
assert.match(fails[0].msg, /the words on the left, the picture to their right and the plan dealt photo with the words over the picture, the picture behind them, so /);
ok('a split built where the deal said a full-bleed photograph FAILs hero-match: ' + fails[0].msg);

const right = sigOf('photo');
assert.deepEqual([right.text, right.media, right.bleed], ['over', 'behind', true], 'the photo fixture measures as ' + JSON.stringify(right));
assert.deepEqual(heroMatch(plan, right, heroes), [], 'the right build passes');
ok('the full-bleed photograph built as dealt passes');

// the dealt scale and alignment are held too: the same right build with a short headline against a deal of a large
// one FAILs; its seven-word headline at 64px keeps the hero rule (clean-5 item 3: five words or more sit at 40 to 64px)
assert.equal(right.words, 7, 'the headline counts its words: ' + JSON.stringify(right));
const large = heroMatch({ ...plan, heroScale: 'large' }, { ...right, words: 3 }, heroes);
assert.equal(large.length, 1); assert.match(large[0].msg, /a quiet headline \(64px\)/);
assert.deepEqual(heroMatch({ ...plan, heroScale: 'display' }, right, heroes), [], 'a long headline built quiet where display was dealt');
// the hero rule on every hero: a long headline at a display size, a display headline beside a second one
const shout = heroMatch(plan, { ...right, h1: 'display', px: 100 }, heroes);
assert.ok(shout.some((f) => /says 7 words at 100px, so set it at 40 to 64px/.test(f.msg)), 'seven words at 100px: ' + JSON.stringify(shout));
assert.deepEqual(heroRule({ px: 100, words: 3, second: 20 }), [], 'a short headline alone at 100px');
assert.match(heroRule({ px: 120, words: 2, second: 56 })[0].msg, /beside a second line at 56px/);
assert.deepEqual(heroRule({ px: 56, words: 9, second: 48 }), [], 'a long headline at 56px beside a 48px line');
ok('the hero rule: five words or more at 80px and up FAIL, a display headline beside a second line of 40px FAILs, a long headline built quiet matches a dealt large or display scale');
// a place form and an across headline take their form's signature; a scene in the hero is the scene's
assert.equal(expectedSig({ hero: 'place', heroForm: 'bleed' }, heroes).sig.text, 'over');
assert.equal(expectedSig({ hero: 'place', heroForm: 'split' }, heroes).sig.media, 'right');
assert.equal(expectedSig({ hero: 'split', headline: 'across' }, heroes).sig.media, 'below');
assert.equal(expectedSig({ hero: 'centred', heroAlign: 'left' }, heroes).sig.text, 'left');
assert.deepEqual(heroMatch(plan, { ...wrong, scene: true }, heroes), []);
ok('the dealt scale, the place form, an across headline and the dealt alignment set what is expected; a scene hero is not held');

// the kit: every hero carries the signature of its demo, measured by sig.mjs, and it is current
const main = JSON.parse(fs.readFileSync(path.join(root, 'assets/layout/heroes.json'), 'utf8')).heroes;
for (const h of main) assert.ok(h.sig && h.sig.text && h.sig.media, h.id + ' has no signature: run node assets/layout/sig.mjs');
const fragments = heroes.filter(h => h.file !== 'heroes.json' && !h.sig).map(h => h.id);
if (fragments.length) console.log('# fragments without a signature yet (sig.mjs writes them): ' + fragments.join(', '));
const check = spawnSync(process.execPath, [path.join(root, 'assets/layout/sig.mjs'), '--check', '--profile', profile, '--only', main.map(h => h.id).join(',')], { encoding: 'utf8', windowsHide: true, timeout: 300000 });
assert.equal(check.status, 0, 'sig.mjs --check: ' + check.stdout + check.stderr);
const distinct = new Set(main.filter(h => h.types && Object.values(h.types).some(w => w > 0)).flatMap(h => [h.sig, ...Object.values(h.sigForms || {})]).map(s => s.text + '/' + s.media));
ok(`every hero in heroes.json carries its demo's signature and sig.mjs --check finds them current (${distinct.size} distinct compositions among the dealt heroes and their forms)`);
fs.rmSync(temp, { recursive: true, force: true });
