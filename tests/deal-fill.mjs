#!/usr/bin/env node
// deal-fill (deal-41): the deal hands out only what the page can fill.
// Item 3, pictures: r20 Tracewell (a software page with two product views and no photographs) was dealt
// sec-rising-thumbnail-field-around-stepped-heading, a field of eight pictures over 1.3 screens; the builder swapped it.
// A pattern or kit section that needs N pictures (its recipe's count, else the studied page's; a kit section's needs.photos)
// is dealt only where the page has a source that gives N: the client's pictures:N, photographs to find (no count), the
// product's views:N. The five r20 briefs with their own inputs and section plans, six seeds each, through start.mjs plan.
//   TASTE_SKILL_TMP=<dir> node tests/deal-fill.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { R20, makePlanR20 } from './r20-briefs.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const lib = await import(pathToFileURL(path.join(skill, 'scripts', 'library.mjs')).href);
const { kitManifest } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'kit-manifest.mjs')).href);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'deal-fill-'));
const ok = (m) => console.log('ok - ' + m);
const KIT = new Map(kitManifest().map((m) => [m.id, m]));

const planR20 = makePlanR20(work);

try {
  // ---------------------------------------------------------------- item 3: the pictures a pattern needs
  {
    const { picturesNeeded, picturesFor } = lib;
    assert.equal(picturesNeeded('sec-rising-thumbnail-field-around-stepped-heading'), 8, 'the thumbnail field needs its recipe\'s eight pictures');
    assert.equal(picturesFor({ ui: true, views: 2 }), 2, 'a product with two views gives two pictures');
    assert.equal(picturesFor({ pictures: true, photoCount: 6 }), 6, 'six photographs in hand give six');
    assert.equal(picturesFor({ pictures: true }), Infinity, 'photographs to find give as many as a pattern needs');
    assert.equal(picturesFor({}), 0, 'no photographs and no product views give none');
    assert.equal(picturesFor({ ui: true }), 4, "the product's UI with no count gives four views");
    // the deal itself, forty draws on a Tracewell-like page: no pattern over its two views
    const rows = [{ id: '#otel', text: 'the exporter setting and the OpenTelemetry logo', family: 'editorial-statement', shows: 'the exporter setting and the OpenTelemetry logo' }, { id: '#logs', text: 'four log panes', family: 'split', shows: 'four log panes' }];
    const seen = new Set();
    for (let i = 0; i < 40; i++) {
      let a = 0x9e3779b9 ^ (i * 2654435761); const rand = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const d = lib.dealLibrary({ kind: 'software', rows, content: { ui: true, views: 2, pictures: false }, rand, manifest: kitManifest() });
      for (const x of d.sections) { seen.add(x.id); assert(lib.picturesNeeded(x.id, KIT.get(x.id)) <= 2, 'draw ' + i + ': ' + x.id + ' needs ' + lib.picturesNeeded(x.id, KIT.get(x.id)) + ' pictures on a page with two views'); }
    }
    let plans = 0, patterns = 0;
    const SOURCE = { tracewell: 2, osteria: 9, halde: Infinity, chasa: 8, saal: 6 };
    for (const name of Object.keys(R20)) for (let i = 0; i < 6; i++) {
      const { p } = planR20(name, 'fill-' + name + '-' + i);
      plans++;
      for (const s of p.patterns?.sections || []) {
        patterns++;
        const need = lib.picturesNeeded(s.id, KIT.get(s.id));
        assert(need <= SOURCE[name], name + ' seed ' + i + ': ' + s.id + ' on ' + s.row + ' needs ' + need + ' pictures; the page gives ' + SOURCE[name]);
      }
    }
    ok('pictures a pattern needs: ' + patterns + ' patterns over ' + plans + ' plans of the five r20 briefs, each within the page\'s source (Tracewell 2 views, Osteria 9, Chasa 8, Saal 4 6 photographs, Halde photographs to find); 40 Tracewell-like draws dealt ' + seen.size + ' patterns, none over two pictures');
  }
  // ---------------------------------------------------------------- item 4: a part that shows several places
  {
    const { placeCount, placesFit, partsDeck, partFits } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'parts.mjs')).href);
    const THREE = 'Website for Drei Höfe, a family group of three guesthouses in the Bregenzerwald: Hof Egg in Egg, Hof Bezau in Bezau and Hof Mellau in Mellau. Twenty-four rooms in all, breakfast from the valley, rooms from 140 euros. Guests should see the three houses, choose one and book direct.';
    for (const [b, n] of [[R20.saal.brief, 1], [R20.chasa.brief, 1], [R20.osteria.brief, 1], [R20.halde.brief, 1], [THREE, 3], ['Website for Kanto, barbers with two shops in Leipzig.', 2], ['Website for Feld, design studios in Leipzig, Halle and Jena.', 3]]) assert.equal(placeCount(b, []), n, 'places in "' + b.slice(0, 60) + '"');
    assert.equal(placeCount('Website for Saal 4', ['locations:4']), 4, '--has locations:N wins');
    const deck = partsDeck(), several = deck.filter((e) => !placesFit(e.needs || {}, 1)).map((e) => e.id);
    assert(several.includes('footer-place-thumbs'), 'footer-place-thumbs shows several houses: ' + several);
    const page = (places) => ({ kind: 'place', temper: 'quiet', pictures: 8, action: 'booking', places });
    assert(!partFits(deck.find((e) => e.id === 'footer-place-thumbs'), page(1)) && partFits(deck.find((e) => e.id === 'footer-place-thumbs'), page(3)), 'a row of houses fits three houses, not one');
    const kitSeveral = [...KIT.values()].filter((m) => (m.needs?.places || m.needs?.locations) && !placesFit(m.needs, 1)).map((m) => m.id);
    let one = 0, three = 0, threeThumbs = 0;
    for (const name of ['saal', 'chasa']) for (let i = 0; i < 10; i++) {
      const { p } = planR20(name, 'places-' + name + '-' + i);
      one++;
      assert(!several.includes(p.footer) && !several.includes(p.close), name + ' seed ' + i + ': one house dealt a part of several places: ' + p.footer + ' / ' + p.close);
      for (const s of p.patterns?.sections || []) assert(!kitSeveral.includes(s.id), name + ' seed ' + i + ': one house dealt the section of several places ' + s.id);
    }
    for (let i = 0; i < 16; i++) {
      const { p } = planR20('chasa', 'places-three-' + i, { brief: THREE });
      three++;
      if (p.footer === 'footer-place-thumbs') threeThumbs++;
    }
    assert(threeThumbs >= 1, 'a group of three houses is dealt its row of houses on none of 16 seeds');
    ok('several places only for several: Saal 4 and Chasa (one house each) were dealt no part of several places on ' + one + ' plans (' + several.join(', ') + '; kit sections ' + kitSeveral.join(', ') + '); a three-house group took footer-place-thumbs on ' + threeThumbs + ' of ' + three);
  }
  // ---------------------------------------------------------------- item 6: the display word belongs to its scene
  {
    const printed = [];
    for (const name of Object.keys(R20)) for (let i = 0; i < 3; i++) {
      const { p } = planR20(name, 'words-' + name + '-' + i, { rows: R20[name].rows });
      const brief = R20[name].brief;
      // the prices and broken tokens of the brief: a number with a currency after it, or a comma, bracket or full stop
      const prices = new Set([...brief.matchAll(/(\d+)(?=\s*(?:francs?|euros?|dollars?|chf|eur)\b|[,.)])/gi)].map((m) => m[1]));
      for (const m of p.typeEvents?.moments || []) {
        assert(!/[,.;:)]$/.test(m.word), name + ' seed ' + i + ': a broken token on ' + m.row + ': "' + m.word + '"');
        assert(!prices.has(m.word), name + ' seed ' + i + ': a price as the display word on ' + m.row + ': "' + m.word + '"');
        if (name === 'osteria' && m.row === '#room') assert.equal(m.word, '40', 'Osteria\'s room takes its 40 seats');
        if (name === 'osteria' && m.row === '#wine') assert.equal(m.word, '120', 'Osteria\'s wine takes its 120 wines');
        if (name === 'saal' && m.row === '#hall') assert.equal(m.word, '300', 'Saal 4\'s hall takes its 300 seats');
        if (name === 'chasa' && /^\d/.test(m.word)) assert.match(m.row, /#(?:rooms|house)/, 'Chasa\'s 16 rooms only on the rooms or the house');
        if (i === 0) printed.push(name + ' ' + m.row + ' "' + m.word + '"');
      }
    }
    ok('display words belong to their scenes, whole tokens, never a price: ' + printed.join(' · '));
  }
  // ---------------------------------------------------------------- item 7: a list section by its items; the photo cap
  {
    const sd = await import(pathToFileURL(path.join(skill, 'scripts', 'scene-deal.mjs')).href);
    const two = KIT.get('sec-menu-offer-one-row-two-prices');
    assert.deepEqual(lib.listRange(two), [2, 2], 'the two-price row holds exactly two');
    assert.deepEqual(lib.listRange(KIT.get('sec-menu-offer-category-blocks-condensed-list')), [12, 30], 'the condensed menu holds 12 to 30');
    assert.equal(lib.rowItems({ id: '#menu', family: 'menu', shows: 'the week\'s menu' }, { names: 4 }, ['menu-offer']), 4, 'a menu row takes the brief\'s named list');
    assert.equal(lib.rowItems({ id: '#table', family: 'menu', shows: 'half board of three courses' }, {}, ['menu-offer']), 3, 'the row\'s own words first');
    assert.equal(lib.rowItems({ id: '#logs', family: 'split', shows: 'four log panes' }, { names: 4 }, ['product-view']), null, 'a row that is no list takes no count');
    let menus = 0;
    const kept = new Set();
    for (let i = 0; i < 8; i++) {
      const { p } = planR20('osteria', 'items-' + i);
      for (const s of (p.patterns?.sections || []).filter((x) => x.row === '#menu' && KIT.get(x.id)?.needs?.list)) {
        menus++; kept.add(s.id);
        const r = lib.listRange(KIT.get(s.id));
        assert(!r || (4 >= r[0] - 1 && 4 <= Math.ceil(r[1] * 1.5)), 'Osteria seed ' + i + ': ' + s.id + ' holds ' + r.join(' to ') + ' items; the menu has four dishes');
      }
    }
    // the photo cap counts what the dealt parts take: a slider hero of three pictures, a held stage of four steps and three
    // other photograph scenes take ten (r20 Osteria's plan said six)
    const scenes = ['#top:bleed', '#afternoon:quiet', '#visit:display', '#room:bleed', '#menu:quiet', '#wine:split', '#private:bleed', '#book:practical'].map((x) => ({ id: x.split(':')[0], role: x.split(':')[1] }));
    const capLine = sd.photoLines(scenes, { brief: R20.osteria.brief, trade: 'restaurant', beats: 4, hero: 3, heldRow: '#afternoon', inHand: 9 }).join('\n');
    assert.match(capLine, /\b10 photographs at most\b/, 'the cap counts the hero, the stage and the scenes: ' + capLine);
    assert.match(capLine, /9 are in hand/, 'the photographs in hand are named when fewer than the cap');
    assert.match(sd.photoLines(scenes, { brief: R20.osteria.brief, trade: 'restaurant' }).join('\n'), /\b6 photographs at most\b/, 'without the dealt parts the cap stays six');
    const { out } = planR20('osteria', '6b17f59d44d0d109');
    const cap = Number((/(\d+) photographs at most/.exec(out) || [])[1]);
    assert(cap >= 10, 'Osteria\'s own seed (slider hero, sideways chapter): the cap is ' + cap);
    ok('list sections by their items: ' + menus + ' menu kit sections on Osteria\'s four dishes over 8 seeds, each built for about four (' + [...kept].join(', ') + '); the photo cap counts the dealt hero, stage and scenes (Osteria\'s own seed: ' + cap + ')');
  }
} finally { fs.rmSync(work, { recursive: true, force: true }); }
console.log('deal-fill: all passed');
