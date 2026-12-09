#!/usr/bin/env node
// deal-posters (deal-42): the plan names the poster of every screen.
// Round 20 passed the gate and its critic gave 5 to 6 of 10: the stories were there, they lacked the scale to land. On
// each 900px screen one element owns it: a picture edge to edge or a line of type at 8vw or more. The plan prints, per
// scene row, its screens and the poster of each; a row that can give none is set as type or folded into a neighbour;
// the held stage's beats each name their own picture and word (r20 Saal 4: two beats on one picture twice; Osteria: one
// heading over three beats). The five r20 briefs with their section plans, six seeds each (30 plans), and each once
// without its section plan, through start.mjs plan.
//   TASTE_SKILL_TMP=<dir> node tests/deal-posters.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { R20, makePlanR20 } from './r20-briefs.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const sd = await import(pathToFileURL(path.join(skill, 'scripts', 'scene-deal.mjs')).href);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'deal-posters-'));
const planR20 = makePlanR20(work);
const ok = (m) => console.log('ok - ' + m);
// the block of one plan line: the line with that label and the lines that continue it
const block = (out, label) => { const L = out.split('\n'), at = L.findIndex((l) => l.startsWith('  ' + label + ' ')); if (at < 0) return ''; let end = at + 1; while (end < L.length && /^\s{15}/.test(L[end])) end++; return L.slice(at, end).join('\n'); };
const OWN = { tracewell: '773a54c7c2158004', osteria: '6b17f59d44d0d109', halde: '8bf607450fe49178', chasa: '22dccd861ef0a5d4', saal: '9593eabdcc812b1e' };
// the Turn line each builder wrote (the held stage stands on its row); three seeds plan with it, three before it is written
const TURN = {
  tracewell: 'Turn: #trace | change | the same request goes from four separate logs to one timeline where the queue wait shows\n',
  osteria: 'Turn: #afternoon | change | the raw, floured pasta of the afternoon becomes the plate served tonight\n',
  halde: 'Turn: #glazes | change | the bowl rises on the wheel from raw clay, is dipped, and turns white, celadon, amber and black\n',
  chasa: 'Turn: #sauna | journey | the day turns to evening: the small window of the sauna opens until the valley fills the screen\n',
  saal: 'Turn: #hall | journey | the house lights go down: the warm pit bar gives way to the dark hall and the stage opens\n',
};

try {
  const plans = [];
  for (const name of Object.keys(R20)) {
    [OWN[name], 'p1', 'p2', 'p3', 'p4', 'p5'].forEach((seed, k) => plans.push({ name, seed, turn: k < 3, ...planR20(name, seed, { copy: k < 3 ? '## Story\n' + TURN[name] : null, ...(name === 'chasa' ? { rows: R20.chasa.rows.map((r) => r.replace('#visit | beat practical |', '#visit | beat practical | how do we get there and when can we arrive |')) } : {}) }) }));
    plans.push({ name, seed: 'free', free: true, ...planR20(name, 'free', { rows: null, copy: null }) });
  }

  // ---------------------------------------------------------------- item 1: every row names its poster
  {
    let folds = 0, typed = 0, stages = 0, screens = 0, loose = 0;
    for (const { name, seed, out, p } of plans) {
      const at = name + ' ' + seed, text = block(out, 'posters');
      assert(text, at + ': the plan prints a posters line');
      assert.match(text, /a picture edge to edge .*40% of the screen or more.* or a line of type at 8vw or more/, at + ': the rule stands first');
      assert(Array.isArray(p.posters) && p.posters.length === p.scenes.length, at + ': plan.json posters has a row for every scene');
      const lines = text.split('\n').slice(1).map((l) => l.trim());
      assert(lines.length === p.scenes.length || (lines.length === p.scenes.length + 1 && lines.at(-1).startsWith('the held stage (')), at + ': one printed line a row');
      p.posters.forEach((row, i) => {
        const line = lines[i];
        assert.equal(row.row, p.scenes[i].id, at + ': rows in the page order');
        assert(line.startsWith(row.row + ' · '), at + ': the line of ' + row.row + ' starts with its id');
        if (row.how === 'fold') {
          folds++;
          const into = p.posters.find((x) => x.row === row.into);
          assert(into && into.how === 'picture' && into !== p.posters[0], at + ': ' + row.row + ' folds into a row with a picture after the hero');
          assert(line.includes('no screen of its own') && line.includes('folded into ' + row.into + ','), at + ': the fold is said in the plan');
          assert.equal(row.screens, 0);
          return;
        }
        assert.match(line, /poster: /, at + ': ' + row.row + ' has a poster line');
        assert(row.screens >= 1 && row.posters.length === row.screens, at + ': ' + row.row + ' takes as many screens as it has posters (' + row.screens + ', ' + row.posters.length + ')');
        assert.match(line, new RegExp('· ' + row.screens + ' screens?\\b'), at + ': the screens of ' + row.row + ' are printed');
        if (row.how === 'type') { typed++; assert.match(line, /at 8vw or more/, at + ': a type poster names its size'); }
        if (row.how === 'picture') assert.match(line, /edge to edge|to the screen's edge over 40%|large and alone over 40%/, at + ': a picture poster names its share');
        if (row.how === 'stage') {
          stages++;
          assert(row.screens >= 2 && row.screens <= 6, at + ': the held stage takes two to six screens');
          const pics = row.posters.map((b) => b.what);
          assert.equal(new Set(pics).size, pics.length, at + ': beats never share a picture (' + pics.join(' | ') + ')');
          for (let k = 1; k <= row.screens; k++) assert.match(line, new RegExp('beat ' + k + ' poster: '), at + ': beat ' + k + ' names its poster');
          assert.match(line, /No picture stands for two beats, and no heading stays unchanged over two beats/, at + ': the beats rule is printed');
          assert.equal((line.match(/its (?:own word or line|word "[^"]+") on it/g) || []).length, row.screens, at + ': every beat names its word');
        }
        if (i > 0) screens += row.screens;
      });
      const total = p.posters.slice(1).reduce((n, r) => n + r.screens, 0);
      assert.match(text, new RegExp('\\b' + total + ' screens after the hero, a poster each'), at + ': the count of screens is printed');
      // the held stage of the plan is the stage row
      if (!p.moment?.row && /This is the page's one (?:big moment|big scroll experience)/.test(block(out, 'architecture'))) { loose++; assert.match(text, /the held stage \([\w-]+, on the row of the turn\) · \d screens, a beat a screen/, at + ': a held stage without a known row still gets its beats rule'); }
      if (p.moment?.row && (p.moment.kind === 'architecture' || p.moment.hold)) assert.equal(p.posters.find((r) => r.row === p.moment.row)?.how, 'stage', at + ': the held row ' + p.moment.row + ' is dealt by beats');
    }
    // r20's own: Halde's glazes are the beats, Osteria's afternoon and Chasa's sauna name the pictures their rows show
    const own = (n) => plans.find((x) => x.name === n && x.seed === OWN[n]).p.posters;
    const halde = plans.filter((x) => x.name === 'halde' && !x.free).map((x) => x.p.posters.find((r) => r.how === 'stage')).filter(Boolean);
    assert(halde.length && halde.every((r) => r.posters.map((b) => b.word).join(' ') === 'white celadon amber black'), 'Halde: the four glazes are the four beats, each its own word');
    const beatsOf = (n) => (own(n).find((r) => r.how === 'stage') || { posters: [] }).posters.map((b) => b.what);
    for (const n of Object.keys(TURN)) assert.equal(own(n).find((r) => r.how === 'stage')?.row, /#\w+/.exec(TURN[n])[0], n + ': the held stage stands on the row of its Turn line');
    assert.deepEqual(beatsOf('chasa').slice(0, 2), ['the valley through the sauna window', 'the sauna bench'], 'Chasa: the sauna names the two pictures its row shows');
    assert.deepEqual(beatsOf('osteria').slice(0, 2), ['ricotta piped onto the pasta sheet', 'the plate with ragù'], 'Osteria: the afternoon names the two pictures its row shows');
    // units: a few lines of text between two pictures fold; without a picture beside them they are set as type
    const sc = [{ id: '#top', role: 'bleed' }, { id: '#a', role: 'quiet' }, { id: '#b', role: 'bleed' }, { id: '#c', role: 'quiet' }, { id: '#d', role: 'display' }, { id: '#e', role: 'quiet' }];
    const rows = [{ id: '#top', shows: 'the yard' }, { id: '#a', family: 'feature', shows: 'nothing' }, { id: '#b', shows: 'the hall' }, { id: '#c', family: 'feature' }, { id: '#d' }, { id: '#e', family: 'menu' }];
    const u = sd.dealPosters(sc, { rows });
    assert.deepEqual(u.map((r) => r.how), ['picture', 'fold', 'picture', 'type', 'type', 'type']);
    assert.equal(u[1].into, '#b'); assert.equal(u[3].screens, 1, 'one picture takes one fold: the second row of text is set as type');
    const ul = sd.posterLines(u, sc);
    assert.match(ul[2], /#a · no screen of its own · no poster \(a few lines of text\): folded into #b/);
    assert.match(ul[6], /#e · 1 screen · poster: the first name, price or figure of its list at 8vw or more/);
    const st = sd.dealPosters([{ id: '#top', role: 'bleed' }, { id: '#s', role: 'quiet' }, { id: '#z', role: 'practical' }], { rows: [{ id: '#s', shows: 'a cello being played' }], heldRow: '#s', beats: 3 });
    assert.equal(st[1].how, 'stage'); assert.equal(new Set(st[1].posters.map((b) => b.what)).size, 3, 'one subject over three beats: three pictures, each named apart');
    ok('every row names its poster: ' + plans.length + ' plans (the five r20 briefs, six seeds each and once without the section plan), ' + screens + ' screens after the heroes, ' + stages + ' held stages by beats (' + loose + ' more before the Turn line names the row), ' + typed + ' rows set as type, ' + folds + ' folded');
  }

  // ---------------------------------------------------------------- item 2: practical blocks after the story
  {
    const own = (n) => plans.find((x) => x.name === n && x.seed === OWN[n]);
    for (const { name, seed, out, p, free } of plans) {
      const at = name + ' ' + seed, forms = block(out, 'forms');
      assert.match(forms, /the story runs first: forms, menus, prices and FAQ come after its turn/, at + ': the forms line puts the practical blocks after the story');
      assert.match(forms, /one practical scene each at most, in the page's own look/, at);
      assert.match(forms, /never a second form/, at + ': one form a page');
      assert(!/order pad within the first three sections/.test(out), at + ': no line asks for an order pad in the first three sections');
      // a practical scene never stands before the turn
      const turnAt = p.scenes.findIndex((s) => s.id === p.turn?.row);
      if (turnAt > 0) p.scenes.forEach((s, i) => assert(!(s.role === 'practical' && i < turnAt), at + ': ' + s.id + ' is a practical scene before the turn'));
    }
    // Osteria: its form is #book, the private room asks through it, the hours row before the turn carries no fields
    const os = block(own('osteria').out, 'forms');
    assert.match(os, /after its turn \(#afternoon\)/); assert.match(os, /One form on the page, #book, at the close/);
    assert.match(os, /an enquiry for a private room, a group or a quote\) is a button or a link to it/);
    assert.match(os, /#visit stands before the story has turned: build it as part of the story, no fields and no price cards there/);
    assert.match(block(own('chasa').out, 'forms'), /#visit stands before the story has turned/, 'Chasa: no booking form in the second screen');
    // Halde: the collection may stand early as posters with plain choices; the contact fields go to #quote
    for (const x of plans.filter((y) => y.name === 'halde' && !y.free)) {
      const order = block(x.out, 'order');
      assert.match(order, /the collection \(#collection\) may stand early, before the turn: each piece a poster \(the piece large, its price at display size\)/, 'Halde ' + x.seed + ': the order line');
      assert.match(order, /no text fields, no price panels and no form there/);
      assert.match(order, /contact fields \(name, address, email\) stand in the one form scene at the close, #quote/);
      assert.match(block(x.out, 'forms'), /One form on the page, #quote, at the close/);
    }
    // a page whose practical scene is a price list names no form row
    assert.match(block(own('tracewell').out, 'forms'), /One form on the page at most, in its last practical scene/);
    ok('practical blocks after the story: every plan prints the rule, no practical scene before the turn; Osteria one form (#book), Halde the collection early as posters and the contact fields in #quote');
  }

  // ---------------------------------------------------------------- item 3: no pinned second piece beside the held stage
  {
    let also = 0, inPlace = 0, pinned = 0;
    for (const { name, seed, out, p } of plans) {
      const a = p.big?.also; if (!a) continue;
      also++;
      const at = name + ' ' + seed, text = block(out, 'also'), held = p.moment?.row && (p.moment.kind === 'architecture' || p.moment.hold) ? p.moment.row : '';
      const holds = held || /This is the page's one (?:big moment|big scroll experience)|takes the place of the dealt big moment/.test(block(out, 'architecture'));
      if (holds && held !== a.row) {
        inPlace++;
        assert.equal(a.inPlace, true, at + ': plan.json big.also.inPlace beside the held stage');
        assert.match(text, /played in place over its own pass through the screen/, at + ': the also piece plays in place');
        assert.match(text, /never pinned: .* is the page's one held stage/, at + ': and says why');
        assert(!/pinned at most 200svh/.test(text), at + ': no pin printed for the also piece beside the held stage');
      } else { pinned++; assert.match(text, /pinned at most 200svh/, at + ': with no other held stage the also piece keeps its pin'); }
    }
    const chasa = plans.find((x) => x.name === 'chasa' && x.seed === OWN.chasa);
    assert.equal(chasa.p.big.also?.row, '#visit', 'Chasa: the terrain flyover is the also piece on #visit');
    assert.match(block(chasa.out, 'also'), /never pinned: the architecture sideways-chapter on #sauna is the page's one held stage/, 'Chasa: the flyover plays in place beside the sideways chapter on #sauna');
    assert(also >= 3 && inPlace >= 3, 'the also piece was dealt beside a held stage (' + also + ', ' + inPlace + ')');
    ok('no pinned second piece beside the held stage: ' + also + ' plans with an also piece, ' + inPlace + ' in place beside the held stage, ' + pinned + ' pinned alone; Chasa\'s flyover on #visit plays in place');
  }

  // ---------------------------------------------------------------- item 4: captions beside, never under
  {
    let lines = 0;
    for (const { name, seed, out } of plans) {
      const at = name + ' ' + seed;
      // every plan line that places a caption (the scenes' captions line, the architecture's words line)
      const placing = out.split('\n').filter((l) => /class sc-caption/.test(l));
      assert(placing.length >= 1, at + ': the plan places its captions');
      for (const l of placing) {
        lines++;
        assert.match(l, /to the left or right of the picture on the (?:page|stage) ground; never under it/, at + ': a caption stands to the left or right of the picture or on it, never under it');
        assert(!/or beside the picture on the/.test(l), at + ': no line leaves "beside" open');
      }
      assert(!/\bcaptions? (?:under|below|beneath) (?:the|each|its) (?:picture|photograph|image)/i.test(out.replace(/never under it[^,;.]*/g, '').replace(/a caption under a picture/g, '')), at + ': no plan line puts a caption under a picture');
    }
    ok('captions beside, never under: ' + lines + ' caption lines over ' + plans.length + ' plans say "to the left or right of the picture, or on it; never under it"');
  }
} finally { fs.rmSync(work, { recursive: true, force: true }); }
console.log('deal-posters: all passed');
