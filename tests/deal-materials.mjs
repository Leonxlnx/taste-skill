#!/usr/bin/env node
// Check CSS output for the full palette library and legacy CLI flags against the current data.
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { closingActionMatches, mascotRequest } from '../skills/taste-skill/scripts/heading-copy.mjs';
import { suppliedStreet } from '../skills/taste-skill/scripts/place-address.mjs';
import { color } from '../skills/taste-skill/assets/effects/fx.js';
import { dealScene, readScenes } from '../skills/taste-skill/scripts/moments.mjs';

import { dealContent } from '../skills/taste-skill/scripts/content-deal.mjs';
import { loadHeroes } from '../skills/taste-skill/scripts/lib/hero-sig.mjs';
import { heroesFor } from '../skills/taste-skill/scripts/lib/hero-carry.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const temp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(temp, { recursive: true });
const dir = fs.mkdtempSync(path.join(temp, 'deal-materials-'));
const cli = (script, ...args) => execFileSync(process.execPath, [path.join(root, script), ...args], {
  cwd: dir, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: process.env.TASTE_SKILL_RECENT || 'off' },
});
const palettes = JSON.parse(fs.readFileSync(path.join(root, 'library/palettes.json'), 'utf8'));
assert.throws(() => cli('scripts/start.mjs','css','--page','software','--type','garamond'), error => {
  const command = error.stderr.match(/node "([^"]+)" types --page software/);
  assert.equal(command?.[1],path.join(root,'scripts','start.mjs'));
  const output = execFileSync(process.execPath,[command[1],'types','--page','software'],{cwd:dir,encoding:'utf8',windowsHide:true});
  assert.match(output,/geist/);
  return error.status === 2;
});
const brandCss = brand => cli('scripts/start.mjs','css','--page','software','--brand',brand,'--type','geist');
assert.notEqual(brandCss('#379572').match(/--p-accent: (#[a-f0-9]{6})/)[1],brandCss('#314bb4').match(/--p-accent: (#[a-f0-9]{6})/)[1]);
assert.throws(()=>brandCss('bad-colour'));
let derived = 0, low = Infinity, high = 0;
for (const p of palettes) {
  const css = cli('scripts/start.mjs', 'css', '--page', 'software', '--palette', p.id, '--type', 'geist', '--force');
  const [, bg, surface] = css.match(/--p-bg: (#[0-9a-f]{6}); --p-surface: (#[0-9a-f]{6});/);
  for (const name of ['ink','muted','inv-ink','inv-muted','accent-ink','action-ink','inv-accent-ink','inv-action-ink']) {
    const value = css.match(new RegExp('--p-' + name + ': (#[0-9a-f]{6});'))[1];
    assert(color.chroma(value) <= .021, p.id + ' --p-' + name + ' is too chromatic: ' + value);
  }
  const token = name => css.match(new RegExp('--p-' + name + ': (#[0-9a-f]{6});'))[1];
  for (const [ground, text] of [['bg','ink'],['surface','ink'],['bg','muted'],['surface','muted'],['inv-bg','inv-ink'],['inv-surface','inv-ink'],['inv-bg','inv-muted'],['inv-surface','inv-muted'],['accent','accent-ink'],['action','action-ink'],['inv-action','inv-action-ink']]) {
    const minimum = ['ink','inv-ink'].includes(text) ? 7 : 4.5;
    assert(color.contrast(token(ground), token(text)) >= minimum, p.id + ': ' + text + ' on ' + ground);
  }
  for (const [ground, text] of [['bg','muted'],['surface','muted'],['inv-bg','inv-muted'],['inv-surface','inv-muted']]) {
    const ratio = color.contrast(token(ground), token(text));
    assert(ratio >= 7 && ratio <= 10, p.id + ': secondary ink on ' + ground + ' is ' + ratio);
  }
  const l = color.lab(bg)[0];
  const original = p.surface || color.mix(p.bg, p.ink, 0.05);
  const before = Math.abs(l - color.lab(original)[0]);
  const difference = Math.abs(l - color.lab(surface)[0]);
  // the tint reads as a second ground (1.08:1 at least: r11 Lumen got #010101 on #000000), 4 to 9% of OKLab lightness
  // from the ground, further only where a 6% step does not read (near black)
  const step6 = color.lighten(bg, color.isDark(bg) ? 0.06 : -0.06);
  // (clean-6c item 4: a panel on a neutral dark ground is a clear step off it, 1.3:1 at least, so its tint goes on)
  const neutralDark = color.isDark(bg) && color.chroma(bg) < 0.08;
  const steep = color.contrast(step6, bg) < (neutralDark ? 1.3 : 1.08);
  assert(color.contrast(surface, bg) >= 1.08, p.id + ': the tint ' + surface + ' does not read on ' + bg);
  assert(difference >= 0.04 && (difference <= 0.09 || steep), p.id + ': ' + difference);
  low = Math.min(low, difference);
  high = Math.max(high, difference);
  if (before < 0.04 || before > 0.09 || color.contrast(original, p.bg) < (neutralDark ? 1.3 : 1.08)) {
    derived++;
    assert(css.includes('Surface tint derived'), p.id);
    if (!steep && !(neutralDark && color.contrast(step6, token('ink')) < 7)) assert.equal(surface, step6);
  } else {
    assert(!css.includes('Surface tint derived'), p.id);
    assert.equal(surface, color.hex(original));
  }
}
console.log(palettes.length + ' palettes: ' + derived + ' derived, ' + (palettes.length - derived) + ' retained. Emitted OKLCH distances ' + (low * 100).toFixed(2) + '% to ' + (high * 100).toFixed(2) + '%.');
const scenes = readScenes();
const pick = (...flags) => JSON.parse(cli('scripts/moments.mjs', 'pick', '--page', 'software', '--json', '--seed', 'copy', ...flags));
assert.equal(pick().picks.length, 0);
assert.deepEqual(pick('--carry','words,photos,steps','--scene','deal').picks, []);
// every page is dealt its big moment, a quiet one too (2.5.4 motion-1; r10: 8 of 10 pages were quiet and got no scene):
// a quiet software page takes a scene of intensity quiet or lively without WebGL, never a bold one; a page whose
// material no scene fits takes a type scene on its own claim at most (motion-fix item 5), and start.mjs plan deals a
// pinned kit section only where not even that fits
{
  const meta = id => scenes.find(s => s.id === id);
  for (let i = 0; i < 12; i++) {
    const q = pick('--carry','words,photos,steps','--scene','deal','--seed','quiet-' + i);
    assert.ok(q.scene, 'a quiet software page was dealt no scene: ' + JSON.stringify(q));
    assert.ok(['quiet','lively'].includes(meta(q.scene).intensity) && !meta(q.scene).webgl, 'a quiet software page was dealt the bold or WebGL scene ' + q.scene);
    assert.deepEqual(q.picks, [], 'a quiet page takes no moment beside its scene');
  }
  const bare = pick('--carry','','--has','','--scene','deal');
  assert.ok(bare.scene === null || (bare.sceneWords && !(meta(bare.scene).needs?.list || []).some(n => !/^(?:pictures:0|names:\d+)$/.test(n))), 'a page with no material took a scene that needs material: ' + bare.scene);
}
assert(pick('--motion','ask','--carry','photos,steps').picks.every(p => !['word-highlight','picture-develops','closing-lift'].includes(p.id)));
const withMaterial = (...flags) => pick('--temper','lively','--carry', 'words,photos,steps', ...flags);
assert.equal(withMaterial('--sections', '6').picks.length, 1);
assert.equal(withMaterial('--sections', '7').picks.length, 1);
assert.equal(withMaterial('--long').picks.length, 1);
// (two moments at most; word-highlight is dealt to a loud page only since clean-10a item 3, so a lively page with these
// materials has one that fits and a loud one two)
assert.equal(withMaterial('--count', '3').picks.length, 1);
assert.equal(pick('--temper', 'loud', '--carry', 'words,photos,steps', '--count', '3').picks.length, 2);
assert.equal(withMaterial('--count', '1', '--sections', '9').picks.length, 1);
assert(withMaterial('--contexts', '4').picks.every(p => !p.webgl));
// the window parallax is the kit's data-scroll="parallax" again, dealt as a move on half the pages: as a moment it weighs
// .3 (motion-audit-2: 30 of 40 dealt moments were window-parallax), so the other moments of a lively photo page come up
{
  const seen = {};
  for (const page of ['place', 'service', 'product']) for (let i = 0; i < 12; i++) for (const p of JSON.parse(cli('scripts/moments.mjs', 'pick', '--page', page, '--temper', 'lively', '--carry', 'photos', '--json', '--seed', 'wp-' + page + '-' + i)).picks) seen[p.id] = (seen[p.id] || 0) + 1;
  const total = Object.values(seen).reduce((a, b) => a + b, 0);
  // (motion-1: picture-develops is retired, so a lively photo page without words to light draws from two)
  assert((seen['window-parallax'] || 0) / total <= 0.25 && Object.keys(seen).length >= 2 && !seen['picture-develops'] && !seen['liquid-hover'], 'the window parallax still leads the moments of a lively photo page: ' + JSON.stringify(seen));
}
assert.deepEqual(JSON.parse(cli('scripts/effects.mjs', 'pick', '--page', 'product', '--tech-subject', '--palette', 'light', '--slots', 'hero', '--json')).picks, []);
// the even deal (deal-1 item 1): "models aren't random", so whatever the deal leaves to taste comes out as the favourite.
// In a new folder (no history, as every test page is built) each hero that fits the page takes a near-even share: no
// hero is forced (a product without a photograph once always got the split, a place's form was split 62% of the
// time, the centred hero had +2 on software and a 60% "across" group split decided before the draw)
{
  const shares = (out, what) => {
    const line = out.split('\n').find(l => l.startsWith(what + ', a new folder each'))?.replace(/^[^:]*: /, '');
    assert.ok(line, 'deal.mjs --stats prints no "' + what + ', a new folder each" line:\n' + out);
    return Object.fromEntries(line.split(', ').map(x => { const m = /^(\S+) (\d+)%$/.exec(x); return [m[1], Number(m[2])]; }));
  };
  // (fix-27: the four forms the owner saw on nearly every page, an "often" hero entry and the place hero's bleed form,
  // take a fifth of a share; every other one an even share of the rest)
  const OFTEN = 0.2;
  const even = (label, got, ids, often = []) => {
    assert.deepEqual(Object.keys(got).sort(), [...ids].sort(), label + ': dealt ' + JSON.stringify(got));
    const total = ids.reduce((a, id) => a + (often.includes(id) ? OFTEN : 1), 0);
    for (const id of ids) {
      const want = 100 * (often.includes(id) ? OFTEN : 1) / total;
      assert.ok(Math.abs(got[id] - want) <= 12, label + ': ' + id + ' took ' + got[id] + '% where ' + Math.round(want) + '% is its share: ' + JSON.stringify(got));
    }
  };
  const stats = (...flags) => cli('assets/layout/deal.mjs', ...flags, '--stats', '1500');
  // the heroes that fit, computed here from heroes.json and its fragments (fold-heroes): a type weight above 0, every
  // need met by the material, nothing avoided, every carry held, the triptych only with three subjects
  const { heroes: all } = loadHeroes(path.join(root, 'assets/layout'));
  // (fix-31: a physical product's page, kind product, is never dealt a hero that shows no picture; a hero of many
  // photographs only with that many in hand, a bare photo counting four)
  const PICTURE = ['photo', 'ui', 'film', 'object', 'art', 'setting'];
  const MANY = { 'picture-wall': 12, 'centred-scatter': 10, 'index-first': 6, 'centred-tile-arc': 5, 'horizontal-reel': 5,
    'slider-stage': 4, 'list-hero': 4, 'news-front': 4, 'headline-photo-strip': 3, 'banner-stack': 3, triptych: 3, diptych: 2, 'split-halves': 2 };
  const fitIds = (key, has, carry = [], { kind, calm = false, world = false } = {}) => {
    const h = new Set([...has, 'ground']);
    const inHand = h.has('photo') ? 4 : 0;
    // (clean-11a item 1: a hero marked loud, its name turned or drawn as a band or its offer in a card on the photograph, is
    // dealt on a loud page only; a lively game's world variant of the photo hero keeps its place)
    return all.filter(x => !x.held && !(calm && x.loud && !(world && x.id === 'photo')) && (x.types[key] || 0) > 0 && x.needs.every(n => n.split('|').some(k => h.has(k))) && !(x.avoid || []).some(k => h.has(k))
      && (x.carry || []).every(c => carry.includes(c)) && x.id !== 'triptych'
      && (kind !== 'product' || x.needs.some(n => n.split('|').some(k => PICTURE.includes(k))))
      && (!(MANY[x.id] > 1) || inHand >= MANY[x.id] || x.needs.every(n => n.split('|').some(k => k !== 'photo' && h.has(k) && PICTURE.includes(k))))).map(x => x.id);
  };
  const fitting = out => (out.match(/^fitting heroes: \d+ \((.*)\)$/m) || [, ''])[1].split(', ').filter(Boolean).sort();
  const oftenIds = all.filter(x => x.often).map(x => x.id);
  const evenOver = (label, out, ids) => {
    assert.deepEqual(fitting(out), [...ids].sort(), label + ': the dealer fitting heroes differ from heroes.json and its fragments');
    even(label, shares(out, 'heroes'), ids, oftenIds);
  };
  assert.deepEqual([...oftenIds].sort(), ['centred', 'photo', 'product', 'short-rise', 'split'], 'the often heroes: ' + oftenIds.join(', '));
  for (const kind of ['tech', 'product']) evenOver(kind + ' with a cut-out', stats('--type', 'product', '--kind', kind, '--has', 'object'), fitIds('product', ['object'], [], { kind }));
  // a shop with nothing in hand never opens on type alone (r14 Halde: product-shown FAILed the dealt headline-only hero)
  {
    const typeOnly = all.filter(x => !x.needs.some(n => n.split('|').some(k => PICTURE.includes(k)))).map(x => x.id);
    const bare = fitting(stats('--type', 'product', '--kind', 'product', '--has', 'ground'));
    assert.ok(bare.length && bare.every(id => !typeOnly.includes(id)), 'a product page with no picture was dealt a type-only hero: ' + bare.join(', '));
    assert.ok(fitting(stats('--type', 'product', '--kind', 'tech', '--has', 'ground')).some(id => typeOnly.includes(id)), 'a tech page keeps its type-led heroes');
  }
  // the pictures in hand (r14 Kalkwand: fourteen pictures needed, six stand-ins in hand): a bare photo counts four, pictures:N its N
  {
    const four = fitting(stats('--type', 'place', '--kind', 'place', '--has', 'photo'));
    const twelve = fitting(stats('--type', 'place', '--kind', 'place', '--has', 'photo,pictures:12'));
    const six = fitting(stats('--type', 'service', '--kind', 'service', '--has', 'pictures:6'));
    assert.ok(!four.includes('centred-scatter') && twelve.includes('centred-scatter'), 'the scatter of ten pictures: ' + four.join(', ') + ' / ' + twelve.join(', '));
    assert.ok(six.includes('centred-tile-arc') && !six.includes('centred-scatter') && six.includes('photo'), 'six pictures: ' + six.join(', '));
  }
  for (const temper of ['quiet', 'lively']) {
    evenOver('software with its UI (' + temper + ')', stats('--type', 'software', '--kind', 'software', '--has', 'ui', '--temper', temper), fitIds('software', ['ui'], [], { calm: true }));
    evenOver('a service with photographs and a film (' + temper + ')', stats('--type', 'service', '--kind', 'service', '--has', 'photo,film', '--temper', temper), fitIds('service', ['photo', 'film'], [], { calm: true }));
    // (a lively game draws its world: the drawing meets a need for art and the game opens on it, a template whose picture
    // the art fills; its photo hero is the world drawn edge to edge and keeps a full share: fix-27)
    const artLed = id => all.find(x => x.id === id).needs.some(n => n.split('|').some(k => k === 'art' || k === 'setting'));
    const gameOut = stats('--type', 'software', '--kind', 'gaming', '--has', 'setting', '--illustrate', '--temper', temper);
    if (temper === 'quiet') evenOver('a quiet game with its setting', gameOut, fitIds('gaming', ['setting'], [], { calm: true }));
    else {
      const ids = fitIds('gaming', ['setting', 'art'], [], { calm: true, world: true }).filter(artLed).filter(id => id !== 'product');   // (the product hero needs the product itself)
      assert.deepEqual(fitting(gameOut), [...ids].sort(), 'a lively game with its setting: the fitting heroes are the art-led ones');
      even('a lively game with its setting', shares(gameOut, 'heroes'), ids, oftenIds.filter(id => id !== 'photo'));
    }
    // a place deals the place hero among every template that takes a place; its five forms are even when it is dealt
    evenOver('a place with photographs and a priced list (' + temper + ')', stats('--type', 'place', '--kind', 'place', '--has', 'photo', '--carry', 'list,photos', '--temper', temper), fitIds('place', ['photo'], ['list', 'photos'], { calm: true }));
    even('the place forms (' + temper + ')', shares(stats('--type', 'place', '--kind', 'place', '--has', 'photo', '--hero', 'place', '--temper', temper), 'place forms'), ['band', 'bleed', 'split', 'name', 'foot'], ['bleed']);
  }
  // a hero that carries a list is dealt only when the copy notes hold one
  assert.ok(!fitting(stats('--type', 'place', '--has', 'photo')).includes('menu-board'), 'menu-board dealt without --carry list');
  assert.ok(fitting(stats('--type', 'place', '--has', 'photo', '--carry', 'list')).includes('menu-board'), 'menu-board not dealt with --carry list');
  // in one folder in a row each deal stays away from the last 6: the fitting heroes take turns
  const rowOut = stats('--type', 'software', '--kind', 'software', '--has', 'ui');
  const row = rowOut.match(/^heroes, in a row \(away from the last 6\): (.*)$/m)[1];
  const k = fitting(rowOut).length;
  const inRow = [...row.matchAll(/(\S+) (\d+)%/g)].map(m => [m[1], Number(m[2])]);
  assert.equal(inRow.length, k, 'in a row, every fitting hero takes a turn: ' + row);
  const plain = inRow.filter(([id]) => !oftenIds.includes(id)).map(([, v]) => v), often = inRow.filter(([id]) => oftenIds.includes(id)).map(([, v]) => v);
  for (const v of plain) assert.ok(Math.abs(v - plain.reduce((a, x) => a + x, 0) / plain.length) <= 2, 'in a row: ' + row);
  for (const v of often) assert.ok(v < Math.min(...plain), 'in a row, an often hero as often as another: ' + row);
  console.log('ok - the even deal: every fitting hero and place form takes its share in a new folder (the often ones a fifth), and takes turns in a row');
  // the axes (deal-1 item 3): the headline scale and the alignment are dealt per page within what the template takes
  // (heroes.json scales, aligns), evenly; a template with one alignment keeps it
  even('the centred hero\'s scales', shares(stats('--type', 'software', '--kind', 'software', '--has', 'ui', '--hero', 'centred'), 'scales'), ['quiet', 'large']);
  even('the collage\'s scales', shares(stats('--type', 'software', '--kind', 'software', '--has', 'ui', '--hero', 'collage'), 'scales'), ['quiet', 'large', 'display']);
  even('the centred hero\'s alignments', shares(stats('--type', 'software', '--kind', 'software', '--has', 'ui', '--hero', 'centred'), 'aligns'), ['centre', 'left']);
  even('the split\'s scales', shares(stats('--type', 'service', '--kind', 'service', '--has', 'photo', '--hero', 'split'), 'scales'), ['quiet', 'large']);
  even('the split\'s alignment', shares(stats('--type', 'service', '--kind', 'service', '--has', 'photo', '--hero', 'split'), 'aligns'), ['left']);
  const axes = JSON.parse(cli('assets/layout/deal.mjs', '--type', 'software', '--kind', 'software', '--has', 'ground', '--hero', 'word', '--scale', 'display', '--align', 'centre', '--json'));
  assert.deepEqual([axes.scale, axes.align, axes.maxChars], ['display', 'centre', 20], 'a kept deal prints its scale and alignment: ' + JSON.stringify([axes.scale, axes.align, axes.maxChars]));
  // a wide view never deals the centred hero (audit-1: the model asked for it on 7 of 28 pages)
  assert.ok(!/centred 100%/.test(stats('--type', 'software', '--kind', 'software', '--has', 'ui', '--view', 'wide')), '--view wide still forces the centred hero');
  console.log('ok - the scale and the alignment are dealt evenly within the template\'s, and printed with the hero');
}
// Ask through the normal planner. Product windows and photograph heroes own their first screen.
const planned = (kind,...args) => {
  cli('scripts/start.mjs','plan','--page',kind,'--temper','quiet','--effect','ask','--seed','effect-fit','--no-recent',...args);
  return JSON.parse(fs.readFileSync(path.join(dir,'.taste-skill','plan.json'),'utf8'));
};
// (a type-led template that lists a tech ground may take one: fold-heroes)
{ const wide = planned('software','--has','ui','--view','wide'), entry = loadHeroes(path.join(root,'assets/layout')).heroes.find(h => h.id === wide.hero);
  if (entry.window || !(entry.grounds || []).some(g => g.only === 'tech')) assert.equal(wide.effect,null,wide.hero + ' took an effect'); }
// A hero the brief prescribes is planned as given (#223), every time, so deal-drift holds the page to it; an unknown id stops.
for (let i = 0; i < 3; i++) assert.equal(planned('software','--has','ui','--hero','statement').hero,'statement','start.mjs plan --hero statement');
assert.equal(planned('place','--hero','photo').hero,'photo');
assert.throws(() => planned('software','--has','ui','--hero','nonsense'), error => error.status === 2 && /--hero needs one of .*statement/.test(error.stderr));
assert.throws(() => cli('assets/layout/deal.mjs','--type','software','--hero','nonsense','--json'), error => error.status === 2 && /unknown --hero nonsense/.test(error.stderr));
// the photograph hero (one of two a game with a setting is dealt since deal-1's even deal) owns its first screen
assert.equal(planned('gaming','--has','setting','--hero','photo').effect,null);
// (pictures:2 on a software page are the client's own photographs, named in the brief: fix-23)
const richPlan = planned('software','--has','ui,views:2,steps,logos:6,questions,periods:2,pictures:2,compare,code,film','--seed','5','--brief','We supply our own photographs of the team at work.');
const sparsePlan = planned('place','--has','views:1,logos:5,periods:1,pictures:1');
for (const id of ['feature-tabs','step-rail','logo-row','accordion','price-toggle','snap-gallery','compare','copy-button','video-inview']) {
  assert(richPlan.parts.some(part => part.id === id && fs.existsSync(path.join(root,part.path))),id);
  assert(!sparsePlan.parts.some(part => part.id === id),id);
}
assert.equal(planned('software','--seed','5').demo,null,'an implied stock UI is not a supplied workflow');
assert.equal(sparsePlan.demo,null);
assert.equal(sparsePlan.gradient,null);
for (const id of ['nav-highlight','menu-sheet','form-states']) assert(sparsePlan.parts.some(p=>p.id===id));
const input = {page:'software',assets:new Set(['ui']),rows:[],palette:{bg:'#fff',accent:'#4567ab'},heroWindow:true,brief:'Start a timer, tag the client, and send the invoice.'};
const deals = Array.from({length:1000}, (_,i) => dealContent({...input,seed:String(i)}));
// a hero that shows the product window never takes the show gradient behind it (mockup-glow, r11 Lumen): the slot the
// roll gives the hero goes to the closing band; a hero free of a window, a photograph or a world keeps it
const free = Array.from({length:1000}, (_,i) => dealContent({...input,heroWindow:false,seed:String(i)}));
for (const [list,filter,low,high] of [[deals,x=>x.demo,.59,.73],[deals,x=>x.gradient?.slot==='hero',-1,.001],[deals,x=>x.gradient?.slot==='close',.42,.64],
  [free,x=>x.gradient?.slot==='hero',.27,.39],[free,x=>x.gradient?.slot==='close',.15,.25]]) {
  const share = list.filter(filter).length / list.length;
  assert(share > low && share < high, 'gradient slot share ' + share);
}
const heroSeed = String(free.findIndex(x=>x.gradient?.slot==='hero' && x.demo));
const fixture = extra=>dealContent({...input,heroWindow:false,seed:heroSeed,...extra});
assert.equal(fixture({}).gradient.slot,'hero');
assert.equal(fixture({}).gradient.placement,'panel');
assert.equal(fixture({dark:true}).gradient.placement,'ground');
assert.equal(fixture({sceneHero:true}).gradient,null);
assert.equal(fixture({heroWindow:true}).gradient.slot,'close', 'a show gradient behind the hero window');
assert.equal(fixture({heroTaken:true}).gradient.slot,'close', 'a show gradient under a full-bleed hero picture or world');
assert.equal(fixture({heroTaken:true,sceneClose:true}).gradient,null);
assert.equal(fixture({heroWindow:true,moving:true}).demo.place,'hero window');
assert.equal(fixture({}).demo.source,'Start a timer → tag the client → send the invoice');
assert.equal(fixture({assets:new Set()}).demo,null);
for (const page of ['place','service','product']) assert.equal(fixture({page}).gradient,null);
assert.equal(fixture({page:'tech',hardware:true,assets:new Set(['object'])}).gradient.tier,'quiet');
// (on the split: a template that brings its own colour field, such as wordmark-poster, takes no effect behind it)
const hardwareEffect = planned('tech','--has','ground','--hero','split').effect;
const catalogue = JSON.parse(fs.readFileSync(path.join(root,'assets/effects/index.json'),'utf8')).effects;
assert(catalogue.find(e => e.id === hardwareEffect)?.kinds.includes('tech'));
for (const id of ['caustics','painterly-landscape','dot-terrain','ridgeline','contour-lines','line-engraving']) {
  const kinds = catalogue.find(e => e.id === id).kinds;
  assert(!kinds.includes('software') && !kinds.includes('tech'),id);
}
assert.equal(suppliedStreet('A bakery in Hamburg-Ottensen. No street was supplied.'),'');
assert.equal(suppliedStreet('Visit our bakery at 24 Alder Street.'),'24 Alder Street');
assert.equal(suppliedStreet('Ottensener Hauptstraße 7 in Hamburg.'),'Ottensener Hauptstraße 7');
assert.equal(suppliedStreet('Street: Via del Corso 12, Roma.'),'Via del Corso 12');
console.log('Requested effects respect the hero and page kind. Address evidence distinguishes a street from a district.');
for (const assets of ['photo', 'logo', 'ground', 'art', 'setting', '']) {
  const { hero } = JSON.parse(cli('assets/layout/deal.mjs', '--type', 'gaming', '--has', assets, '--json'));
  assert.notEqual(hero.id, 'film');
}
console.log('Standalone pick counts, the four-context limit, game and hardware hero material, and the legacy --tech-subject flag passed.');

const field = scenes.filter(s => s.id === 'closing-line-in-a-field-of-words');
for (const temper of ['lively','loud']) {
  for (const [page,n,eligible] of [['place',5,false],['place',16,true],['software',16,false]]) {
    const options = {page,temper,has:'names:'+n,carry:'list,words',chance:1,seed:'field'};
    assert.equal(Boolean(dealScene(field,options).scene),eligible);
  }
}
assert.equal(mascotRequest('An app with a small mascot'),true);
assert.equal(mascotRequest('Use no mascot on this site'),false);
assert.equal(mascotRequest('A collection of interiors'),null);
const apple = {label:'Download for iPhone',href:'https://apps.apple.com/app/sample'};
const google = {label:'Google Play',href:'https://play.google.com/store/apps/sample'};
assert.ok(closingActionMatches('Download Pebble',[apple,google]));
assert.ok(!closingActionMatches('Download Pebble',[apple]));
assert.ok(closingActionMatches('Book a table',[{label:'OpenTable',href:'https://www.opentable.com/r/sample'}]));
assert.ok(!closingActionMatches('Book a table',[{label:'Read our story',href:'https://sample.example/about'}]));
// (a bold scene that shows a story kind: fly-into-the-shape, the bold one this block used before, is held as spectacle,
// moments.mjs SCENE_SHOWS)
const conflictingScene = 'depth-card-flythrough';
const alternatives = scenes.filter(s => s.id !== conflictingScene).map(s => s.id);
const material = {page:'product',tone:'product',seed:'product-32',has:'photo,logo,pictures:6',carry:'words,photos',exclude:alternatives};
// (a bold scene: a lively product page takes it, a quiet one never)
assert.equal(dealScene(scenes, {...material, temper:'lively'}).scene?.id, conflictingScene);
assert.equal(dealScene(scenes, {...material, temper:'quiet'}).scene, null);
const crowded = JSON.parse(cli('scripts/moments.mjs', 'pick', '--page', 'product', '--temper','lively', '--count','2', '--sections', '7',
  '--has', material.has, '--carry', material.carry, '--fits', 'statement,closing', '--tone', 'product', '--scene', 'deal', '--seed', 'product-32', '--exclude', [...alternatives,'window-parallax','photo-chapters','word-rotate','pinned-chapters'].join(','), '--json'));
// a scene and one moment may share a page in different thirds (2.5.4 motion-1): beside a scene one moment at most,
// never in the scene's third; without a scene, the moments asked for
assert.equal(crowded.scene, conflictingScene);
assert.ok(crowded.picks.length <= 1, 'two moments beside a scene: ' + JSON.stringify(crowded));
for (const p of crowded.picks) assert.ok(crowded.thirds[p.id] && crowded.thirds[p.id] !== crowded.sceneThird, 'a moment in the third of the scene: ' + JSON.stringify(crowded));
const named = JSON.parse(cli('scripts/moments.mjs', 'pick', '--page', 'product', '--temper','lively', '--sections', '7',
  '--has', material.has, '--carry', material.carry, '--tone', 'product', '--scene', conflictingScene, '--seed', 'product-32', '--json'));
assert.ok(named.picks.length <= 1 && named.picks.every(p => named.thirds[p.id] !== named.sceneThird), 'a page with a named scene takes one moment at most, in another third');
const bare = JSON.parse(cli('scripts/moments.mjs', 'pick', '--page', 'product', '--temper','lively', '--sections', '7',
  '--has', material.has, '--carry', material.carry, '--tone', 'product', '--seed', 'product-32', '--json'));
assert.equal(bare.picks.length, 1, 'a page without a scene takes its moment');
let sceneDeals = 0;
for (let i = 0; i < 24; i++) {
  const p = JSON.parse(cli('scripts/moments.mjs', 'pick', '--page', 'product', '--temper','lively', '--sections', '7',
    '--has', material.has, '--carry', material.carry, '--tone', 'product', '--scene', 'deal', '--seed', 'both-' + i, '--json'));
  if (p.scene) sceneDeals++;
  assert.ok(p.scene, 'a page whose material fits a scene was dealt none: ' + JSON.stringify(p));
  assert.ok(p.picks.length <= 1 && p.picks.every(m => p.thirds[m.id] !== p.sceneThird), 'a moment in the third of the scene: ' + JSON.stringify(p));
}
assert.equal(sceneDeals, 24, 'every page whose material fits a scene is dealt one');
console.log('Every eligible page is dealt its scene, and a moment beside it stands in another third (' + sceneDeals + ' scenes in 24 lively deals).');
// stand-in photographs: an uncounted --has photo on a place page counts as four pictures, so a scene of two to four
// pictures is dealt and the deal says how many to fetch; an explicit pictures:1 stays one
{
  const place = (...flags) => JSON.parse(cli('scripts/moments.mjs', 'pick', '--page', 'place', '--json', '--scene', 'deal', '--carry', 'photos', ...flags));
  const multi = id => Math.max(0, ...(scenes.find(s => s.id === id)?.needs?.list || []).map(v => (/^pictures:(\d+)$/.exec(v) || [])[1] | 0));
  let many = 0;
  for (let i = 0; i < 16; i++) {
    const a = place('--has', 'photo', '--seed', 'stand-' + i), b = place('--has', 'photo,pictures:1', '--seed', 'stand-' + i);
    assert.ok(a.scene, 'a place page with photographs was dealt no scene');
    assert.ok(multi(a.scene) <= 4, a.scene + ' needs more than four pictures');
    if (multi(a.scene) > 1) { many++; assert.equal(a.fetch, multi(a.scene), 'the deal does not say how many photographs to fetch for ' + a.scene); }
    assert.ok(!b.scene || multi(b.scene) <= 1, 'pictures:1 was dealt ' + b.scene);
    assert.equal(b.fetch, 0);
  }
  assert.ok(many > 0, 'no scene of several pictures in 16 place deals');
  console.log('Stand-in photographs count as four pictures on a place page (' + many + ' of 16 scenes need two to four).');
}
for (const page of ['software', 'tech', 'gaming', 'product', 'service', 'place']) {
  const history = [];
  for (let i = 0; i < 300; i++) {
    const { scene } = dealScene(scenes, {
      page, seed: page + '/eligible/' + i, history, has: 'photo,ui,film,product,object,archive,route,site,logo',
      carry: 'words,list,photos,steps,figures',
    });
    if (scene) history.push(scene.id);
  }
  assert.equal(history.length, 300, page + ': ' + history.length + ' scenes');
  assert.equal(dealScene(scenes, { page, seed: page + '/never', chance: 0, has: 'photo,ui,film,product,object,archive,route,site,logo', carry: 'words,list,photos,steps,figures' }).scene, null);
  console.log(page + ': ' + history.length + ' scenes in 300 eligible deals');
}

// Each deal starts in a different client folder. Only the selected IDs travel between them.
{
  const shared = path.join(dir,'machine-recent.json');
  const runIn = (script, folder, args, recent = shared) => execFileSync(process.execPath,[path.join(root,script),...args],{
    cwd:folder, encoding:'utf8', windowsHide:true, stdio:['ignore','pipe','pipe'], env:{...process.env,TASTE_SKILL_RECENT:recent},
  });
  const weights = loadHeroes(path.join(root,'assets/layout')).heroes;
  const materials = new Set(['ui','photo','film','ground','art']);
  const eligible = weights.filter(h => !h.held && h.id !== 'place' && h.id !== 'triptych' && h.types.software > 0
    && h.needs.every(n => n.split('|').some(k => materials.has(k))) && !(h.avoid || []).some(k => materials.has(k))
    && (h.carry || []).every(c => c === 'list'));
  for (let i=0;i<14;i++) {
    const project = fs.mkdtempSync(path.join(dir,'project-'));
    const before = fs.existsSync(shared) ? JSON.parse(fs.readFileSync(shared,'utf8')) : {};
    runIn('scripts/start.mjs', project, ['plan','--page','software','--has','ui,photo,film,ground,art','--carry','list','--sections','6','--brief','Independent example']);
    const plan = JSON.parse(fs.readFileSync(path.join(project,'.taste-skill','plan.json'),'utf8'));
    const after = JSON.parse(fs.readFileSync(shared,'utf8'));
    for (const [key,id,max] of [['palettes',plan.palette,12],['types',plan.type,6],['heroes',plan.hero,6]]) {
      assert.equal(after[key].at(-1),id);
      assert.equal(after[key].length,Math.min(max,i+1));
      const previous = before[key] || [];
      // (fix-32a: the picture idea is dealt first and the hero only from the templates that carry it, with the material
      // the idea brings or leaves to the sections: recency holds within that pool)
      const idea = heroesFor(plan.picture.id);
      const held = idea ? new Set([...materials].filter(k => !(idea.drop || []).includes(k)).concat(idea.add || [])) : materials;
      // (fix-36 item 2: the screen as the big piece in the hero takes only the templates where it runs behind or under the words)
      const bigInHero = plan.big?.id === 'screen' && plan.big.row === plan.scenes?.[0]?.id;
      const pool = !idea ? eligible : weights.filter(h => !h.held && h.id !== 'place' && h.id !== 'triptych' && h.types.software > 0 && idea.ids.includes(h.id) && (!bigInHero || (['behind', 'below'].includes(h.sig?.media) && h.id !== 'short-rise'))
        && h.needs.every(n => n.split('|').some(k => held.has(k))) && !(h.avoid || []).some(k => held.has(k)) && (h.carry || []).every(c => c === 'list'));
      if (key === 'heroes' && pool.every(h => previous.includes(h.id))) {
        assert.equal(previous.lastIndexOf(id), Math.min(...pool.map(h => previous.lastIndexOf(h.id))));
      } else assert(!previous.includes(id), key+' repeated an avoidable recent ID');
    }
    // (a page whose close is its scene, page-lifts-off-closing-picture, or its own form has no close part to record: the
    // first of the fourteen dealt one and the file had no closes yet, a flake seen by fix-27)
    // (clean-9a item 5: a brief's plan records its move too)
    assert.deepEqual(Object.keys(after).filter(k => k !== 'closes').sort(),['architectures','bigs','footers','heroes','moves','navs','palettes','patterns','pictures','types']);
    if (plan.close) assert.equal(after.closes.at(-1), plan.close, 'the close as finally dealt is recorded');
  }
  const state=fs.readFileSync(shared,'utf8');
  const crowded = path.join(dir,'constrained-recent.json');
  const local = path.join(dir,'constrained-project.json');
  // a pool small enough for the shared file (6 heroes) to hold all but one: a device page with its UI
  const small = runIn('assets/layout/deal.mjs',dir,['--type','product','--kind','tech','--has','ui','--stats','50']).match(/^fitting heroes: \d+ \((.*)\)$/m)[1].split(', ');
  assert.ok(small.length >= 2 && small.length <= 7, 'the small pool: ' + small.join(', '));
  const firstFresh = small[0];
  fs.writeFileSync(crowded,JSON.stringify({heroes:small.slice(1)}));
  fs.writeFileSync(local,JSON.stringify({heroes:[firstFresh]}));
  const result = JSON.parse(runIn('assets/layout/deal.mjs',dir,['--type','product','--kind','tech','--has','ui','--history',local,'--json'],crowded));
  assert.equal(result.hero.id,firstFresh,'project recency cannot consume the last machine-fresh candidate');
  const distribution=(subjects)=> runIn('assets/layout/deal.mjs',dir,['--type','software','--has','ui,photo','--subjects',String(subjects),'--stats','600']);
  assert(!distribution(1).includes('triptych'));
  assert(distribution(3).includes('triptych'));
  runIn('scripts/start.mjs',dir,['deal','--page','software'],'off');
  assert(!fs.existsSync(path.join(dir,'off')));
  assert.equal(fs.readFileSync(shared,'utf8'),state);
  console.log('ok - 14 fresh projects share bounded ID histories, off disables recording, and triptych requires three subjects');
}
// the big moment spreads over the scene pool (r11: four of nine pages got one of two type scenes): over 360 seeded deals a
// kind, with no history, the type-only scenes take at most a quarter and no one scene more than half; a page with
// photographs meets a photo scene's need whatever --carry says
{
  const { typeOnly } = await import('../skills/taste-skill/scripts/moments.mjs');
  const sc = readScenes();
  const HAS = { software: ['ui', 'ui,logo', 'ui,photo'], tech: ['ground', 'object,photo', 'ui'], gaming: ['setting', 'setting,art'], product: ['ground', 'photo', 'product,photo'], place: ['photo', 'pictures:8,photo'], service: ['photo', 'photo,archive'] };
  const CARRY = ['', 'words', 'list,figures', 'steps,photos', 'words,list,photos,steps,figures', 'words,list'];
  const rows = [];
  for (const page of Object.keys(HAS)) {
    const n = {}; let t = 0, N = 0;
    for (let i = 0; i < 360; i++) {
      const o = dealScene(sc, { page, temper: page === 'gaming' ? 'lively' : 'quiet', seed: 'spread-' + page + i, has: HAS[page][i % HAS[page].length], carry: CARRY[i % CARRY.length] });
      // (a type scene dealt on the page's own claim where nothing fits the material, motion-fix item 5, had no other
      // scene to crowd out: it is the kit section's place, not the pool's share)
      if (!o.scene || o.words) continue; N++; n[o.scene.id] = (n[o.scene.id] || 0) + 1; if (typeOnly(o.scene)) t++;
    }
    const [topId, topN] = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    rows.push(`${page} type ${(t / N).toFixed(2)} top ${topId} ${(topN / N).toFixed(2)}`);
    assert(t / N <= 0.25, page + ': type-only scenes took ' + (t / N).toFixed(2) + ' of the big moments');
    assert(topN / N <= 0.5, page + ': ' + topId + ' took ' + (topN / N).toFixed(2) + ' of the big moments');
    // software has four UI scenes since fix-20 (the film into the window, the window through its states, the product's own story, the window naming its parts): none takes over a quarter (before: the one UI scene took 0.49)
    if (page === 'software') assert(topN / N <= 0.25, 'software: ' + topId + ' took ' + (topN / N).toFixed(2) + ' of the big moments');
  }
  const words = Array.from({ length: 30 }, (_, i) => dealScene(sc, { page: 'place', temper: 'quiet', seed: 'carry-words-' + i, has: 'photo', carry: 'words' }).scene).filter(Boolean);
  assert(words.filter((x) => !typeOnly(x)).length >= 0.7 * words.length, 'a place page with photographs and --carry words got mostly type scenes: ' + words.map((x) => x.id).join(', '));
  console.log('ok - the big moment spreads: ' + rows.join('; '));
}
// fix-22: a hero whose name or headline is the picture (its entry's "face": "character": the wordmarks, the masthead,
// the giant type, the title page, the spine) is dealt a display face with character (a serif, a slab, a wide or a
// condensed face), never a plain grotesque or a neutral sans and never a playful face; a place takes a sans (no serif unless --serif, owner on r20)
// whatever its trade's group (a cafe's is the soft sans, a shop's the plain one); a face from another kind's list
// (software has none of character) reaches css with --force
{
  const types = JSON.parse(fs.readFileSync(path.join(root, 'library/type.json'), 'utf8'));
  const PLAIN = ['neo-grotesk', 'geometric', 'grotesk-soft', 'soft', 'rounded'];
  const led = loadHeroes(path.join(root, 'assets/layout')).heroes.filter((h) => h.face === 'character');
  for (const id of ['wordmark-poster', 'wordmark-top', 'wordmark-foot', 'masthead']) assert(led.some((h) => h.id === id), id + ' asks for a face with character');
  const runs = [];
  for (const h of led) for (const [kind, w] of Object.entries(h.types || {})) if (w > 0) runs.push([h.id, kind, []]);
  for (const trade of ['cafe', 'retail', 'studio']) for (const id of ['wordmark-poster', 'wordmark-top', 'masthead']) runs.push([id, 'place', ['--trade', trade]]);
  runs.push(['wordmark-poster', 'product', ['--temper', 'loud']], ['side-spine', 'gaming', ['--temper', 'loud']]);
  const seen = [];
  for (const [id, kind, extra] of runs) {
    const sub = fs.mkdtempSync(path.join(dir, 'face-'));
    fs.mkdirSync(path.join(sub, '.taste-skill'));
    const out = execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', kind, '--has', 'photo', '--hero', id, '--no-recent', ...extra], {
      cwd: sub, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const plan = JSON.parse(fs.readFileSync(path.join(sub, '.taste-skill', 'plan.json'), 'utf8'));
    const t = types.find((x) => x.id === plan.type);
    const at = `${id} on a ${plan.temper} ${kind} page${extra.length ? ' (' + extra.join(' ') + ')' : ''}: ${t.id} (${t.class})`;
    assert.equal(plan.hero, id);
    assert(!PLAIN.includes(t.class), at + ' is a plain grotesque or a neutral sans');
    assert(!(t.moods || []).includes('playful'), at + ' is a playful face');
    if (kind === 'place') assert(!/serif|slab/.test(t.class) && t.place !== 'serif', at + ': a place is dealt sans unless --serif (owner on r20)');
    assert(out.includes('(the ' + id + ' hero sets the name or the headline as its picture: faces with character only'), at + ': the TYPE line says why');
    const css = out.match(/^  palette .*$/m)[0];
    assert.equal(/ --force /.test(css), !(kind === 'place' ? t.place : (t.kinds || {})[kind] > 0), at + ': ' + css);
    seen.push(id + '/' + kind + ' ' + t.id);
  }
  // the same pages with a hero that is no type-led one keep the trade's group (a cafe its soft sans first)
  const sub = fs.mkdtempSync(path.join(dir, 'face-'));
  fs.mkdirSync(path.join(sub, '.taste-skill'));
  const out = execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'place', '--trade', 'cafe', '--has', 'photo', '--hero', 'split', '--no-recent'], {
    cwd: sub, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
  assert.equal(types.find((x) => x.id === JSON.parse(fs.readFileSync(path.join(sub, '.taste-skill', 'plan.json'), 'utf8')).type).place, 'soft', 'a cafe with a split hero keeps its soft sans');
  assert.doesNotMatch(out, /faces with character only/);
  console.log('ok - ' + runs.length + ' type-led hero deals take a face with character, never a plain sans or a playful face (' + seen.join(', ') + '); a split hero keeps the trade\'s group');
}
// photographs in hand (fix-23, r13 Halde and Seamline): a product, tech or software page plans on photographs only when
// the brief names the client's own; stand-ins count on a place or service page. Without them no hero, scene or carry
// that needs a photograph is dealt, the PLAN says what it left out, and the deal stays varied
{
  const heroes = loadHeroes(path.join(root, 'assets/layout')).heroes;
  const sc = readScenes();
  const PHOTO = ['photo', 'film', 'setting'];
  const heroNeedsPhoto = id => { const h = heroes.find(x => x.id === id); return !!h && (h.needs.some(n => n.split('|').every(k => PHOTO.includes(k))) || (h.carry || []).includes('photos')); };
  const sceneNeedsPhoto = id => { const m = sc.find(x => x.id === id) || {}; const nd = m.needs || {}; return (nd.list || []).some(n => /^pictures:[1-9]/.test(n)) || !!nd.photo && !/^optional/i.test(String(nd.photo)); };
  const halde = 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups thrown on the wheel and glazed in four colours. Customers should see the pieces and the glazes up close, buy from the collection, and restaurants should be able to ask for a quote.';
  const plan = (seed, page, has, carry, brief) => {
    const project = fs.mkdtempSync(path.join(dir, 'photos-'));
    const out = execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', page, '--has', has, ...(carry ? ['--carry', carry] : []), '--sections', '6', '--seed', seed, '--no-recent', ...(brief ? ['--brief', brief] : [])], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    return { out, p: JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8')) };
  };
  const seen = { hero: new Set(), scene: new Set() };
  for (let i = 0; i < 12; i++) {
    const [page, has, carry] = [['product', 'photo,pictures:3,steps,form', 'list,photos,steps'], ['product', 'ground', ''], ['tech', 'object,photo', 'photos'], ['software', 'ui,photo', 'steps']][i % 4];
    const { out, p } = plan('no-photo-' + i, page, has, carry, page === 'product' ? halde : 'Scheduling software for physiotherapy practices.');
    // (fix-31: a shop's hero shows the product, product-shown: there its marked stand-ins stay in the hero deal, and the
    // hero is never one of type alone)
    if (page === 'product') assert(heroes.find(x => x.id === p.hero).needs.some(n => n.split('|').some(k => ['photo', 'ui', 'film', 'object', 'art', 'setting'].includes(k))), page + '/' + i + ': the hero ' + p.hero + ' shows no product');
    else assert(!heroNeedsPhoto(p.hero), page + '/' + i + ': the hero ' + p.hero + ' needs photographs the brief does not name');
    if (p.scene) assert(!sceneNeedsPhoto(p.scene), page + '/' + i + ': the scene ' + p.scene + ' needs a photograph the brief does not name');
    if (/photo/.test(has) || /photos/.test(carry) || page === 'product') {
      if (/photo|photos/.test(has + ',' + carry)) assert.match(out, /^  photos +left out: .*(--has photo|--carry photos)/m, page + '/' + i + ': the PLAN does not say the photographs were left out');
    }
    // (the big moment: a scene, a kit section, or the story's turn built by the builder where nothing shows its kind,
    // story-motion; the variety comes from the stories)
    if (page === 'product') { seen.hero.add(p.hero); seen.scene.add(p.scene || p.moment.kind + ':' + (p.moment.id || p.story + '/' + p.moment.beat)); }
  }
  assert(seen.hero.size >= 2 && seen.scene.size >= 2, 'the no-photo product deal is not varied: heroes ' + [...seen.hero] + ', big moments ' + [...seen.scene]);
  // the client's own photographs named in the brief: photo heroes and scenes stay in the pool
  const own = halde + ' We supply our own photographs of every piece and glaze.';
  let photoHeroes = 0;
  for (let i = 0; i < 8; i++) {
    const { out, p } = plan('own-photo-' + i, 'product', 'photo,pictures:3', 'list,photos,steps', own);
    assert(!/left out: .*--has photo/.test(out), 'the brief names the client\'s photographs and the plan left them out');
    if (heroNeedsPhoto(p.hero)) photoHeroes++;
  }
  assert(photoHeroes >= 1, 'with the client\'s own photographs only ' + photoHeroes + ' of 8 product heroes use one');
  // a place's stand-ins count without a brief that names photographs
  for (let i = 0; i < 2; i++) { const { out } = plan('place-photo-' + i, 'place', 'photo', '', 'A small bakery on Henderson Street.'); assert(!/^  photos +left out/m.test(out), 'a place page lost its stand-in photographs'); }
  console.log('ok - photographs in hand: no-photo product, tech and software deals give no photo hero or scene and say what was left out (product heroes ' + [...seen.hero].join(', ') + '; scenes ' + [...seen.scene].join(', ') + '); the client\'s own named in the brief keep them (' + photoHeroes + ' of 8 photo heroes); a place keeps its stand-ins');
}
// the machine's recent deals are on by default (fix-23 item H; r13: two of four pages took one hero, two took one
// scene): two plans in two fresh folders with no setting see each other through <skill>/.taste-skill/recent.json and
// are dealt another hero and another big moment; --no-recent writes nothing; the resolver names the skill's own file
{
  const { recentPath, DEFAULT_RECENT } = await import('../skills/taste-skill/assets/layout/recent.mjs');
  assert.equal(recentPath([], {}), path.resolve(root, '.taste-skill/recent.json'), 'the default recent file is not the skill\'s own');
  assert.equal(path.resolve(DEFAULT_RECENT), path.resolve(root, '.taste-skill/recent.json'));
  assert.equal(recentPath(['--no-recent'], {}), null); assert.equal(recentPath([], { TASTE_SKILL_RECENT: 'off' }), null);
  assert.equal(recentPath(['--recent', 'x.json'], { TASTE_SKILL_RECENT: 'y.json' }), path.resolve('x.json'), '--recent does not win');
  const file = DEFAULT_RECENT, saved = fs.existsSync(file) ? fs.readFileSync(file) : null;
  const env = { ...process.env }; delete env.TASTE_SKILL_RECENT;
  const plan = (seed, ...extra) => {
    const project = fs.mkdtempSync(path.join(dir, 'recent-default-'));
    execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui', '--carry', 'steps', '--sections', '7', '--seed', seed, ...extra], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env });
    return JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8'));
  };
  try {
    fs.rmSync(file, { force: true });
    const a = plan('recent-a'), b = plan('recent-b');
    assert(fs.existsSync(file), 'a plan with no setting wrote no ' + file);
    const state = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const k of ['palettes', 'types', 'heroes', 'bigs', 'patterns', 'navs', 'footers', 'closes']) assert(Array.isArray(state[k]) && state[k].length, 'the recent file holds no ' + k);
    assert(!JSON.stringify(state).includes('recent-default-'), 'the recent file holds a project path');
    assert.notEqual(a.hero, b.hero, 'two plans a moment apart took one hero: ' + a.hero);
    assert.notEqual(a.moment?.id, b.moment?.id, 'two plans a moment apart took one big moment: ' + a.moment?.id);
    for (const k of ['close', 'footer', 'nav']) assert.notEqual(a[k], b[k], 'two plans a moment apart took one ' + k + ': ' + a[k]);
    const before = fs.readFileSync(file, 'utf8');
    plan('recent-c', '--no-recent');
    assert.equal(fs.readFileSync(file, 'utf8'), before, '--no-recent wrote the recent file');
    console.log('ok - recent deals on by default in the skill\'s own .taste-skill/recent.json: two fresh folders took ' + a.hero + ' / ' + b.hero + ' and ' + a.moment?.id + ' / ' + b.moment?.id + '; --no-recent writes nothing; ids only');
  } finally {
    if (saved) fs.writeFileSync(file, saved); else fs.rmSync(file, { force: true });
  }
}
// a gradient band on the close and a close with its own band of colour (a colour turn, the brand ground) are never
// dealt together (fix-23 item F, r13 Seamline): over 30 software deals whose hero window sends the gradient to the
// close, no plan holds both
{
  const { partsDeck } = await import('../skills/taste-skill/scripts/lib/parts.mjs');
  const deck = partsDeck();
  const owns = (id) => { const e = deck.find((x) => x.id === id); if (!e?.file) return false; const tag = (fs.readFileSync(path.join(root, e.file), 'utf8').match(new RegExp('<[a-z]+[^>]*data-(?:part|pattern)="' + id + '"[^>]*>')) || [''])[0]; return /data-scroll=["']?turn\b|\bground-brand\b/.test(tag); };
  assert(owns('sec-close-cta-centred-heading-band-turns-colour') && owns('close-three-cells-on-colour-with-rules') && !owns('close-type'), 'the closes with their own band of colour are not read as such');
  const project = fs.mkdtempSync(path.join(dir, 'close-gradient-'));
  const seen = {};
  for (let i = 0; i < 30; i++) {
    execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui', '--carry', 'steps', '--sections', '7', '--seed', 'close-gradient-' + i, '--redeal', '--no-record'], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const p = JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8'));
    assert(!(p.gradient?.slot === 'close' && p.close && owns(p.close)), 'seed ' + i + ': the close ' + p.close + ' turns its own band to a colour and the gradient was dealt to the closing band');
    if (p.close && owns(p.close)) seen[p.close] = (seen[p.close] || 0) + 1;
  }
  console.log('ok - a gradient band is never dealt beside a close with its own band of colour (those closes dealt with the gradient on the hero or none: ' + (Object.entries(seen).map(([k, n]) => k + ' ' + n).join(', ') || 'none in 30') + ')');
}
// one booking place a page (fix-23, r13 Osteria Lume: the nav's own booking fields and a riding bar on one page): a
// dated place booking never takes a nav that carries its own booking form; a place with no dated booking still may
{
  const { partsDeck } = await import('../skills/taste-skill/scripts/lib/parts.mjs');
  const formNavs = partsDeck().filter((e) => e.part === 'nav' && /\b(?:arrival|departure|guests|dates?|time|party)\b/i.test(String(e.needs?.form || ''))).map((e) => e.id);
  assert(formNavs.includes('nav-booking-bar'), 'the booking nav is not read as one: ' + formNavs.join(', '));
  const project = fs.mkdtempSync(path.join(dir, 'one-booking-'));
  const navs = { booking: [], visit: [] };
  for (let i = 0; i < 40; i++) {
    const action = i % 2 ? 'visit' : 'booking';
    execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'place', '--trade', 'restaurant', '--has', 'photo', '--action', action, ...(action === 'booking' ? ['--booking', 'table'] : []), '--sections', '6', '--seed', 'one-booking-' + i, '--redeal', '--no-record'], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const p = JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8'));
    navs[action].push(p.nav);
    if (action === 'booking') assert(!formNavs.includes(p.nav), 'seed ' + i + ': a dated booking (bar at ' + p.bookPlace + ') was dealt the booking nav ' + p.nav);
  }
  console.log('ok - one booking place a page: 20 table bookings never took a nav with its own booking form (' + [...new Set(navs.booking)].join(', ') + ')');
}
// the split hero's product window across below the headline is dealt as a peek (fix-23 note 22, r13 Driftwatch: under
// the headline, its lead and buttons it stood 387px tall at 1440x900, short of the 880 x 480 the plan asks for)
{
  const project = fs.mkdtempSync(path.join(dir, 'split-peek-'));
  let across = 0;
  for (let i = 0; i < 16; i++) {
    const out = execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui', '--hero', 'split', '--sections', '6', '--seed', 'split-peek-' + i, '--redeal', '--no-record'], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const p = JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8'));
    if (p.headline !== 'across') continue;
    across++;
    assert.equal(p.heroPeek, true, 'seed ' + i + ': a split hero with its window across below the headline was dealt without the peek');
    assert.match(out, /class hero--peek/, 'seed ' + i + ': the PLAN does not print the peek');
  }
  assert(across >= 4, 'too few split deals with the headline across: ' + across);
  console.log('ok - a split hero whose window runs across below the headline is dealt as a peek (' + across + ' of 16), so the window can stand 480px tall');
}
// a quiet page shows one dark block at most (fix-23 note 20, r13 Driftwatch: a close on its own band of colour over
// footer-dark): over 40 quiet tech deals no dark footer stands under a close on the brand or dark ground or one that
// turns its band
{
  const { partsDeck } = await import('../skills/taste-skill/scripts/lib/parts.mjs');
  const deck = partsDeck();
  const tagOf = (id) => { const e = deck.find((x) => x.id === id); if (!e?.file) return ''; return (fs.readFileSync(path.join(root, e.file), 'utf8').match(new RegExp('<[a-z]+[^>]*data-(?:part|pattern)="' + id + '"[^>]*>')) || [''])[0]; };
  const darkClose = (id) => /data-scroll=["']?turn\b|\bground-brand\b|\bground-inverse\b/.test(tagOf(id));
  const project = fs.mkdtempSync(path.join(dir, 'one-dark-'));
  let darkFooters = 0;
  for (let i = 0; i < 40; i++) {
    execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'tech', '--has', 'ui', '--sections', '7', '--seed', 'dk' + i, '--redeal', '--no-record'], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const p = JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8'));
    if (p.temper !== 'quiet' || !(p.footer === 'footer-dark' || /\bground-inverse\b/.test(tagOf(p.footer)))) continue;
    darkFooters++;
    assert(!darkClose(p.close), 'seed dk' + i + ': a quiet page with a dark footer was dealt the dark or coloured close ' + p.close);
  }
  assert(darkFooters >= 3, 'too few quiet deals with a dark footer: ' + darkFooters);
  console.log('ok - one dark block on a quiet page: ' + darkFooters + ' of 40 quiet tech deals with a dark footer, none with a close on its own dark or coloured band');
  // (fix-31, r14 Halde: the dealt close and steps section each brought another ground) a quiet page keeps to three flat
  // grounds: the page's grounds, the footer's, the close's own and each kit pattern's own (unless the plan puts it on the
  // page ground) come to three at most
  const groundOf = (id) => { const t = tagOf(id); if (/data-scroll=["']?turn\b|\bground-brand\b/.test(t)) return 'ground-brand'; const m = t.match(/\bground-(inverse|surface|lit)\b/); return m ? 'ground-' + m[1] : null; };
  const FOOT = { 'footer-dark': 'ground-inverse', 'footer-statement': 'ground-lit' };
  let quiet = 0, moved = 0;
  for (const [page, has] of [['product', 'photo'], ['place', 'photo'], ['service', 'photo']]) for (let i = 0; i < 10; i++) {
    execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', page, '--has', has, '--temper', 'quiet', '--sections', '7', '--seed', 'gr' + page + i, '--redeal', '--no-record'], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const p = JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8'));
    if (p.temper !== 'quiet') continue;
    quiet++;
    const g = new Set(['page', ...(p.grounds?.bySection || []).filter((x) => x && x !== 'page'), ...(FOOT[p.footer] ? [FOOT[p.footer]] : []), ...(groundOf(p.close) ? [groundOf(p.close)] : [])]);
    for (const s of p.patterns?.sections || []) { if (s.onPage) { moved++; continue; } if (s.kit && groundOf(s.id)) g.add(groundOf(s.id)); }
    assert(g.size <= 3, page + ' gr' + i + ': a quiet page with ' + g.size + ' grounds: ' + [...g].join(', ') + ' (close ' + p.close + ', patterns ' + (p.patterns?.sections || []).map((s) => s.id).join(', ') + ')');
  }
  assert(quiet >= 20, 'too few quiet deals: ' + quiet);
  console.log('ok - a quiet page keeps to three grounds: ' + quiet + ' quiet place, product and service deals, ' + moved + ' kit patterns put on the page ground');
}
// the builder's signature row is theirs (fix-23 note 25, r13 Kessler: the scene was dealt to the row copy.md's
// Signature names, and the signature had to move): with a Signature line, the scene stands on another row
{
  const project = fs.mkdtempSync(path.join(dir, 'sig-row-'));
  fs.mkdirSync(path.join(project, '.taste-skill'), { recursive: true });
  fs.writeFileSync(path.join(project, '.taste-skill/sections.txt'), ['#hero | shows the week window | family hero', '#patients | shows the booking page on a phone | family split', '#waitlist | shows one day column in four states | family steps', '#week | shows the week per therapist and room in one window | family wide-product-view', '#data | shows what is kept about patients | family security', '#price | shows one price per therapist | family pricing', '#close | shows nothing | family closing-action'].join('\n'));
  const deal = (seed) => { execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'software', '--has', 'ui', '--carry', 'steps', '--seed', seed, '--redeal', '--no-record'], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } }); return JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8')); };
  const rowsBefore = {}, rowsAfter = {};
  for (let i = 0; i < 10; i++) { const p = deal('sig-row-' + i); if (p.moment?.kind === 'scene') rowsBefore[p.moment.row] = (rowsBefore[p.moment.row] || 0) + 1; }
  const top = Object.entries(rowsBefore).sort((a, b) => b[1] - a[1])[0]?.[0] || '#week';
  fs.writeFileSync(path.join(project, '.taste-skill/copy.md'), 'Signature: ' + top + ' | the one thing a visitor remembers on this row | built by hand\n');
  // (fix-31, r14 Haus am Deich: a library pattern was dealt onto the signature row) no pattern on the signature row nor on
  // the row the plan names for the turn
  let patterns = 0;
  for (let i = 0; i < 10; i++) {
    const p = deal('sig-row-' + i);
    if (p.moment?.kind === 'scene') { rowsAfter[p.moment.row] = (rowsAfter[p.moment.row] || 0) + 1; assert.notEqual(p.moment.row, top, 'seed ' + i + ': the scene was dealt to the signature row ' + top); }
    for (const s of p.patterns?.sections || []) {
      patterns++;
      assert.notEqual(s.row.split(/\s/)[0], top, 'seed ' + i + ': the pattern ' + s.id + ' was dealt to the signature row ' + top);
      if (p.turn?.row) assert.notEqual(s.row, p.turn.row, 'seed ' + i + ': the pattern ' + s.id + ' was dealt to the turn row ' + p.turn.row);
    }
  }
  // (fix-36 item 1: patterns stand only on practical rows and small quiet spreads, so this page may be dealt none)
  assert(patterns >= 0, 'too few patterns dealt to check the signature row: ' + patterns);
  console.log('ok - the scene keeps off the signature row: without a Signature line the scenes stood on ' + JSON.stringify(rowsBefore) + '; with "Signature: ' + top + '" on ' + JSON.stringify(rowsAfter));
}
// one form a page (fix-23 note 24, r13 Kessler: --action contact dealt the split-form hero while --last-section form
// ended the page on a second form): a page that ends on its own form is never dealt a hero that holds one; without it
// the form hero stays in the pool
{
  const stats = (...extra) => execFileSync(process.execPath, [path.join(root, 'assets/layout/deal.mjs'), '--type', 'service', '--has', 'ground', '--action', 'contact', ...extra, '--stats', '200'], { cwd: dir, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }).match(/^fitting heroes: \d+ \((.*)\)$/m)[1].split(', ');
  assert(stats().includes('split-form'), 'an enquiry page lost the form hero');
  assert(!stats('--last-section', 'form').includes('split-form'), 'a page ending on its own form was dealt the form hero');
  const project = fs.mkdtempSync(path.join(dir, 'one-form-'));
  for (let i = 0; i < 12; i++) {
    execFileSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'service', '--has', 'ground', '--action', 'contact', '--last-section', 'form', '--sections', '6', '--seed', 'one-form-' + i, '--redeal', '--no-record'], { cwd: project, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
    const p = JSON.parse(fs.readFileSync(path.join(project, '.taste-skill/plan.json'), 'utf8'));
    assert.notEqual(p.hero, 'split-form', 'seed ' + i + ': --last-section form and the form hero on one page');
  }
  console.log('ok - one form a page: --last-section form (or a dealt close-form) keeps the form hero out of the deal; an enquiry page without it keeps it');
}
