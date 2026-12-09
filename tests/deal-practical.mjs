#!/usr/bin/env node
// deal-practical (deal-42): what the plan says about practical blocks, the second 3D piece and captions.
// Item 2, practical blocks after the story: r20 Osteria had three forms, Chasa a booking form in its second screen,
// Halde's plan asked for an order pad in the first three sections and for one form scene a page.
// Item 3, no pinned second piece beside the held stage: r20 Chasa's flyover printed "pinned at most 200svh" beside its
// sideways chapter. Item 4, captions beside, never under: r20 Chasa set them under the pictures (visual-caption FAIL).
// The five r20 briefs with their section plans, six seeds each (three with the builder's Turn line), and each once
// without its section plan, through start.mjs plan.
//   TASTE_SKILL_TMP=<dir> node tests/deal-practical.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { R20, makePlanR20 } from './r20-briefs.mjs';
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(ROOT, 'skills', 'taste-skill');
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(tmpBase, { recursive: true });
const work = fs.mkdtempSync(path.join(tmpBase, 'deal-practical-'));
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

  // ---------------------------------------------------------------- item 2: practical blocks after the story
  {
    const own = (n) => plans.find((x) => x.name === n && x.seed === OWN[n]);
    for (const { name, seed, out, p, free } of plans) {
      const at = name + ' ' + seed, forms = block(out, 'forms');
      assert.match(forms, /the story runs first: forms, menus, prices and FAQ come after its turn/, at + ': the forms line puts the practical blocks after the story');
      assert.match(forms, /one practical scene each at most, in the page's own look/, at);
      assert(!/display size|poster/.test(forms), at + ': the forms line asks for no display-size prices or menus');
      assert(!/^  posters /m.test(out) && !p.posters, at + ': no posters block');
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
    // Halde: the collection may stand early with plain choices; the contact fields go to #quote
    for (const x of plans.filter((y) => y.name === 'halde' && !y.free)) {
      const order = block(x.out, 'order');
      assert.match(order, /the collection \(#collection\) may stand early, before the turn: each piece shown at a sensible size with its price and its choices beside it as plain controls/, 'Halde ' + x.seed + ': the order line');
      assert.match(order, /no text fields, no price panels and no form there/);
      assert.match(order, /contact fields \(name, address, email\) stand in the one form scene at the close, #quote/);
      assert.match(block(x.out, 'forms'), /One form on the page, #quote, at the close/);
    }
    // a page whose practical scene is a price list names no form row
    assert.match(block(own('tracewell').out, 'forms'), /One form on the page at most, in its last practical scene/);
    ok('practical blocks after the story: every plan prints the rule, no practical scene before the turn; Osteria one form (#book), Halde the collection early with plain choices and the contact fields in #quote');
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
console.log('deal-practical: all passed');
