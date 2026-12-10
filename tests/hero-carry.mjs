#!/usr/bin/env node
// hero-carry: the picture idea is dealt first and the hero template carries it large (scripts/lib/hero-carry.mjs,
// fix-32a). 40 start.mjs plans over eight kinds: the hero carries the idea, a name hero fits the client's name, the hero
// lines agree, a held architecture is the one big moment (no scene beside it), zoom-through only with the client's own
// photographs, close-type takes no gradient, the same seed deals the same hero, and no hero takes more than 35% of a kind
// with three or more templates in its pool.
//   TASTE_SKILL_TMP=<dir> node tests/hero-carry.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const hc = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'hero-carry.mjs')).href);
const sig = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'hero-sig.mjs')).href);
const { heroes } = sig.loadHeroes(path.join(skill, 'assets', 'layout'));
const ARCH = JSON.parse(fs.readFileSync(path.join(skill, 'assets', 'architecture', 'index.json'), 'utf8'));
const ok = (m) => console.log('ok - ' + m);
const parts = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'parts.mjs')).href);
const DECK = parts.partsDeck();
const partSummary = (id) => DECK.find((e) => e.id === id)?.summary || '';
const hx = (x) => createHash('sha1').update(String(x)).digest('hex').slice(0, 16);
const tmp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmp, { recursive: true });
const env = { ...process.env, TASTE_SKILL_RECENT: 'off' };
const plan = (dir, args) => {
  const out = execFileSync(process.execPath, [path.join(skill, 'scripts', 'start.mjs'), 'plan', ...args, '--no-record', '--no-recent'], { cwd: dir, encoding: 'utf8', timeout: 240000, env });
  return { out, p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill', 'plan.json'), 'utf8')) };
};

// ---------------------------------------------------------------- the table names real templates
{
  const ids = new Set(heroes.map((h) => h.id));
  for (const list of [hc.PHOTO_LARGE, hc.PHOTO_BESIDE, hc.OVER_GROUND, hc.NAME_TYPE, hc.WORD_TYPE, hc.STAGE, hc.WINDOW, hc.NAME_H1])
    for (const id of list) assert(ids.has(id), 'hero-carry names a template heroes*.json lacks: ' + id);
  assert(!hc.heroesFor('photo').ids.includes('stepped-type') && !hc.heroesFor('ground flow').ids.includes('door-row'), 'a hero whose picture is a small box carries no idea');
  assert.equal(hc.heroesFor('scene'), null, 'a scene or effect hero is its own picture: no filter');
  ok('hero-carry names only real templates; small-box heroes carry no idea');
}

// ---------------------------------------------------------------- 40 plans over eight kinds
const KINDS = [
  { k: 'restaurant', args: ['--page', 'place', '--has', 'photo,pictures:8', '--carry', 'words,list,photos', '--action', 'booking', '--booking', 'table', '--trade', 'restaurant'], name: 'Osteria Lume', brief: 'Website for Osteria Lume, a wine bar and pasta kitchen. Fresh pasta every afternoon, natural wine, 40 seats. Guests should book a table.' },
  { k: 'guesthouse', args: ['--page', 'place', '--has', 'photo,pictures:6', '--action', 'booking', '--booking', 'stay'], name: 'Haus am Deich', brief: 'Website for Haus am Deich, a guesthouse on the dyke by the tidal flats with eleven rooms and breakfast. Guests should see the rooms and book a stay.' },
  { k: 'ceramics', args: ['--page', 'product', '--has', 'photo,pictures:9', '--carry', 'list', '--action', 'order', '--trade', 'ceramics'], name: 'Halde', brief: 'Website for Halde, handmade stoneware from our studio in Lisbon. Plates, bowls and cups glazed in four colours. Customers should buy from the collection.' },
  { k: 'drinks', args: ['--page', 'product', '--action', 'order'], name: 'Grove Oil', brief: 'Website for Grove Oil, olive oil from one grove in a glass bottle. Buy a bottle or a case.' },
  { k: 'devtool', args: ['--page', 'software', '--has', 'ui,command', '--action', 'link', '--trade', 'devtool'], name: 'Tracewell', brief: 'Website for Tracewell, an open-source tool that shows where a slow web request spends its time. One line to install. Developers should see a real trace and try it.' },
  { k: 'saas', args: ['--page', 'software', '--has', 'ui', '--carry', 'steps', '--action', 'link', '--trade', 'saas'], name: 'Fieldnote', brief: 'Website for Fieldnote, a notes app for UX researchers: record interviews, tag moments, see which tags repeat across sessions.' },
  { k: 'architects', args: ['--page', 'service', '--has', 'photo,pictures:8', '--carry', 'photos,steps,list', '--action', 'contact', '--last-section', 'form', '--trade', 'architecture'], name: 'Atelier Ronne', brief: 'Website for Atelier Ronne, a small architecture practice in Aarhus. Timber houses, small apartment buildings, farmhouse renovations. Clients should see the work and get in touch.' },
  { k: 'studio', args: ['--page', 'service', '--action', 'contact'], name: 'Kalkwand Bauatelier', brief: 'Website for Kalkwand Bauatelier, a brand design studio for identities and editorial work. Clients should see the work and write.' },
];
const N = 5, bad = [], byKind = {}, fams = {};
const root2 = fs.mkdtempSync(path.join(tmp, 'hero-carry-'));
try {
  for (const c of KINDS) {
    byKind[c.k] = {};
    for (let i = 0; i < N; i++) {
      const dir = fs.mkdtempSync(path.join(root2, c.k + '-'));
      const { out, p } = plan(dir, [...c.args, '--sections', String(6 + (i % 3)), '--brief', c.brief, '--seed', hx(c.k + i)]);
      const why = (m) => bad.push(c.k + ' seed ' + i + ' (' + p.hero + ', ' + p.picture.id + '): ' + m);
      byKind[c.k][p.hero] = (byKind[c.k][p.hero] || 0) + 1;
      fams[p.picture.family] = (fams[p.picture.family] || 0) + 1;
      // the hero carries the idea
      if (!hc.carries(p.hero, p.picture.id)) why('the hero does not carry the picture idea');
      // a name hero fits the name
      const h = heroes.find((x) => x.id === p.hero);
      if (hc.NAME_H1.includes(p.hero) && !sig.scalesOf(h).some((s) => (sig.maxCharsAt(h, s) || 99) >= [...c.name].length)) why('a name hero of ' + sig.scalesOf(h).map((s) => sig.maxCharsAt(h, s)).join('/') + ' characters for "' + c.name + '"');
      if (p.heroForm === 'split' && p.picture.family === 'photo') why('the place hero\'s split form under a photograph idea');
      // the hero lines agree (picture-deal's checks)
      const heroLine = (out.match(/^  hero  .*$/m) || [''])[0], f = p.picture.family;
      if (f !== 'screen' && (/product-window|dark-hero|data-work-window|hero--peek/.test(heroLine) || ['product-window', 'dark-hero'].includes(p.pairs?.hero))) why('a window on a hero whose picture is not the screen');
      if (p.gradient && p.gradient.slot !== 'close' && f !== 'effect') why('a gradient on the hero beside the picture idea');
      // (the footer's data-wordmark="large" only where the name is large in the footer or on close-word's line; a footer part
      // that draws the name large is the large one without it: fix-32a item 3)
      if (p.footerWordmark && !(p.wordmark.big === 'footer' || p.close === 'close-word' && p.wordmark.big === 'close')) why('two large wordmarks');
      // (item 3) the name large once: a footer part that draws it large is the large one; a name hero keeps it
      const nameFooter = /\bname\b[^.]*\b(?:large|across the whole)/i.test(partSummary(p.footer));
      if (nameFooter && p.wordmark.big !== 'footer') why('the footer ' + p.footer + ' draws the name large and the wordmark is large on the ' + p.wordmark.big);
      if (hc.NAME_H1.includes(p.hero) && p.wordmark.big !== 'hero') why('a name hero and the name large on the ' + p.wordmark.big);
      if (p.close === 'close-word' && p.wordmark.big !== 'close' && /then the name across the \.wrap/.test(out)) why('close-word draws the name while it is large on the ' + p.wordmark.big);
      const wm = (out.match(/type\.mjs wordmark --name "[^"]*" --family "([^"]+)" --weight (\d+)/) || []);
      if (wm[1] && wm[1] === 'Instrument Serif' && wm[2] !== '400') why('the wordmark asks Instrument Serif for weight ' + wm[2]);
      // (item 5) a name hero has no nav that is the name, no mark that is the name alone
      if (hc.NAME_H1.includes(p.hero) && (['nav-corners', 'nav-corner-stack'].includes(p.nav) || p.mark === 'wordmark')) why('a name hero with the nav ' + p.nav + ' and mark ' + p.mark);
      if (/^  scale /m.test(out) && !/data-scale-jump/.test(out)) why('the scale line names no data-scale-jump');
      // (item 2) stand-ins on a product page count as photographs: no 3D product or drawing beside them
      // (deal-35 a: a product without photographs of the client's own opens on the object in 3D; stand-ins of the same
      // kind of goods are then off the page, the photos line says so; never a drawing beside photographs)
      if (c.k === 'ceramics' && /^drawn /.test(p.picture.id)) why('a drawn idea beside stand-in photographs');
      if (c.k === 'ceramics' && /^three /.test(p.picture.id) && !/^  photos +left out: .*the brief names no photographs of the client.s own, so the product itself is modelled in code/m.test(out)) why('a 3D idea beside stand-in photographs of the same goods (no photos line that takes them off the page)');
      if ((out.match(/^  picture /mg) || []).length !== 1) why('the picture line is printed ' + (out.match(/^  picture /mg) || []).length + ' times');
      // one held stage a page: a held architecture is the big moment, no scene beside it
      // (the ones that hold nothing are read from the index: clean-5 adds growing-line beside classic-stack, index-first and long-read)
      const held = !!ARCH.find((a) => a.id === p.architecture)?.holds;
      if (held && (p.scene || p.moment?.kind !== 'architecture' || !/^  scene +none: the architecture/m.test(out))) why('a held architecture ' + p.architecture + ' beside a scene or another big moment (' + p.scene + ', ' + p.moment?.kind + ')');
      // (clean-5: backdrop-statements opens on photographs over the whole screen too, so only with the client's own)
      if (['zoom-through', 'backdrop-statements'].includes(p.architecture)) why(p.architecture + ' without the client\'s own wide photograph');
      if (p.close === 'close-type' && p.gradient?.slot === 'close') why('a gradient on close-type');
      if (/^  scene .* as the hero/m.test(out)) why('a scene as the hero beside the picture idea');
    }
  }
  // the same seed deals the same hero
  const again = [0, 1].map(() => plan(fs.mkdtempSync(path.join(root2, 'same-')), [...KINDS[6].args, '--sections', '6', '--brief', KINDS[6].brief, '--seed', 'fixed-seed-1']).p);
  assert.equal(again[0].hero, again[1].hero, 'the same seed deals the same hero');
  assert.equal(again[0].picture.id, again[1].picture.id, 'the same seed deals the same picture idea');
} finally { fs.rmSync(root2, { recursive: true, force: true }); }
assert.deepEqual(bad, [], 'plans that break the rules:\n' + bad.join('\n'));
const spread = Object.entries(byKind).map(([k, o]) => k + ' ' + Object.entries(o).map(([h, n]) => h + ' ' + n).join(', '));
const all = {}; for (const o of Object.values(byKind)) for (const [h, n] of Object.entries(o)) all[h] = (all[h] || 0) + n;
const [topH, topN] = Object.entries(all).sort((a, b) => b[1] - a[1])[0];
assert(topN / (KINDS.length * N) <= 0.35, `the hero ${topH} takes ${topN} of ${KINDS.length * N} plans`);
ok('40 plans over eight kinds: the hero carries the picture idea, name heroes fit the name, the hero lines agree, one held stage a page, no zoom-through on stand-ins, no gradient on close-type (' + JSON.stringify(fams) + ')\n    ' + spread.join('\n    '));
ok('the same seed, the same hero and idea; no hero above 35% of all plans (' + topH + ' ' + topN + ')');
console.log('hero-carry: all checks passed');
