#!/usr/bin/env node
// story-motion: every motion serves the page's story (references/story.md, The turn; references/motion.md, The peak).
// The scene deal ranks by the turn's kind first, the plan puts the big moment on the turn's row and prints what each
// motion shows, spectacle scenes are held, and story-motion.mjs (the gate's big-beat and big-many) WARNs.
//
//   node tests/story-motion.mjs
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills', 'taste-skill');
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'story-motion-test-'));
const ok = (m) => console.log('ok - ' + m);
const node = (args, cwd = tmp) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } });
const { dealScene, readScenes, showsOf, turnRank, SCENE_SHOWS, TURN_KINDS } = await import(new URL('file://' + path.join(skill, 'scripts', 'moments.mjs').replace(/\\/g, '/')).href);
const { storyMotionFindings, bigMoments } = await import(new URL('file://' + path.join(skill, 'scripts', 'story-motion.mjs').replace(/\\/g, '/')).href);
const stories = JSON.parse(fs.readFileSync(path.join(skill, 'library', 'stories.json'), 'utf8'));

try {
  // ---- every shape names its turn, every live scene what it shows
  for (const s of stories) {
    assert.ok(s.turn && s.beats.some(b => b.id === s.turn.beat), s.id + ': its turn beat is one of its beats');
    assert.ok(s.turn.shows.length && s.turn.shows.every(k => TURN_KINDS.includes(k)), s.id + ': its turn shows known kinds');
  }
  const scenes = readScenes();
  for (const sc of scenes.filter(x => !x.retired && (x.weight ?? 1) > 0 && x.big !== false)) assert.ok(sc.id in SCENE_SHOWS || Array.isArray(sc.shows), sc.id + ' says what it shows (SCENE_SHOWS or meta shows)');
  const held = Object.entries(SCENE_SHOWS).filter(([, v]) => !v.length).map(([k]) => k);
  assert.ok(held.includes('scatter-and-lock') && held.includes('type-flip-relayout'), 'the spectacle scenes are held');
  ok('stories.json: every shape names its turn beat and kinds; every dealt scene says what it shows; ' + held.length + ' held');

  // ---- the deal: the turn's kind first, recency only inside it, spectacle never
  const deal = (opts) => dealScene(scenes, { temper: 'quiet', ...opts });
  for (let i = 0; i < 12; i++) {
    const r = deal({ page: 'software', has: 'ui', carry: 'steps', seed: 'sw' + i, turn: ['change', 'steps'] });
    assert.ok(r.scene, 'software with ui deals a scene for a change');
    assert.equal(showsOf(r.scene)[0], 'change', r.scene.id + ' is made for a change');
    assert.equal(r.shows, 'change');
    const n = deal({ page: 'place', has: 'photo,pictures:6', carry: 'photos', seed: 'pl' + i });
    assert.ok(!n.scene || !held.includes(n.scene.id), 'a held scene is never dealt: ' + n.scene?.id);
  }
  // the history of every change scene but one: that one comes; the history of all of them: still a change scene
  const changeIds = scenes.filter(s => turnRank(s, ['change']) === 0).map(s => s.id);
  const first = deal({ page: 'software', has: 'ui', carry: 'steps', seed: 'h1', turn: ['change'], history: [] }).scene.id;
  const after = deal({ page: 'software', has: 'ui', carry: 'steps', seed: 'h1', turn: ['change'], history: [first] }).scene;
  assert.notEqual(after.id, first, 'recency moves the deal to another scene of the same rank');
  assert.equal(showsOf(after)[0], 'change', 'recency never leaves the turn\'s rank');
  const full = deal({ page: 'software', has: 'ui', carry: 'steps', seed: 'h2', turn: ['change'], history: changeIds }).scene;
  assert.equal(showsOf(full)[0], 'change', 'a whole cycle of change scenes still deals a change scene');
  // a journey with a route
  const j = deal({ page: 'service', has: 'route,photo,pictures:4', carry: 'steps', seed: 'j1', turn: ['journey'] });
  assert.ok(j.scene && showsOf(j.scene).includes('journey'), 'a journey deals a journey scene');
  // nothing shows the turn: no scene
  const none = deal({ page: 'service', has: 'photo,pictures:1', carry: 'list', seed: 'n1', turn: ['claim'], keepClose: true });
  assert.ok(!none.scene || showsOf(none.scene).includes('claim'), 'a scene that shows none of the turn\'s kinds is not dealt');
  ok('dealScene: the turn\'s kind ranks first, recency only inside the rank, held scenes never dealt');

  // ---- the plan: the notes' shape and turn, the big moment on the turn's row, a shows line per motion
  const plan = (name, sectionRows, notes, args) => {
    const cwd = path.join(tmp, name);
    fs.mkdirSync(path.join(cwd, '.taste-skill'), { recursive: true });
    fs.writeFileSync(path.join(cwd, '.taste-skill', 'sections.txt'), sectionRows.join('\n') + '\n');
    fs.writeFileSync(path.join(cwd, '.taste-skill', 'copy.md'), notes);
    const r = node([path.join(skill, 'scripts', 'start.mjs'), 'plan', '--no-recent', '--section-plan', '.taste-skill/sections.txt', '--history', '.taste-skill/history.json', ...args], cwd);
    assert.equal(r.status, 0, r.stderr);
    return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(cwd, '.taste-skill', 'plan.json'), 'utf8')) };
  };
  const row = (id, beat, fam, shows) => `${id} | beat ${beat} | q | worked form | thread: the slot | ground page | family ${fam} | width content | shows ${shows} | built product UI`;
  const seam = [row('#top', 'central-view', 'hero', 'the practice week with the waitlist'), row('#patients', 'first-step', 'split', 'the booking page on a phone'),
    row('#waitlist', 'next-step', 'steps', 'one day column where a cancelled slot is filled from the waitlist'), row('#week', 'result', 'wide-product-view', 'the week per therapist and room'),
    row('#data', 'next-step', 'security', 'where patient data is stored'), row('#price', 'price', 'pricing', 'the price per therapist'), row('#close', 'close', 'closing-action', 'the trial button')];
  const notes = (shape, turnLine, sig) => `# Copy notes\n\n## Story\nShape: ${shape}\nThread: the slot Thursday 10:30\nTurn: ${turnLine}\nBookend: next Thursday full\nSpine:\n- H1: The calendar that fills its own gaps | beat: central-view | section: #top\n\n${sig ? 'Signature: ' + sig + '\n' : ''}`;
  for (const seed of ['p1', 'p2', 'p3']) {
    const { out, p } = plan('seam-' + seed, seam, notes('work-path (one slot through the work)', '#waitlist | change | a cancelled Thursday 10:30 is filled from the waitlist', '#top | the hero week rises | a scrubbed card'),
      ['--page', 'software', '--trade', 'saas', '--sections', '7', '--has', 'ui,plans:1', '--carry', 'steps', '--action', 'trial', '--seed', seed]);
    assert.equal(p.story, 'work-path', 'the notes\' Shape is the story');
    assert.deepEqual([p.turn.row, p.turn.kinds[0], p.turn.from], ['#waitlist', 'change', 'copy.md']);
    assert.equal(p.moment.row, '#waitlist', 'the big moment stands on the turn\'s row: ' + JSON.stringify(p.moment));
    assert.equal(p.moment.beat, 'next-step');
    assert.equal(p.moment.shows, 'change');
    if (p.moment.kind === 'scene') assert.equal(showsOf(scenes.find(s => s.id === p.moment.id))[0], 'change', p.moment.id);
    assert.match(out, /\n {2}turn {9}next-step on #waitlist, shows a change/);
    assert.match(out, /\n {2}entrance .* · shows: central-view/);
    // (2.5.5: a held architecture is the one held stage, on the turn; a signature off it is told to become it or stay small)
    if (p.moment.kind === 'architecture') {
      assert.match(out, /big moment +the architecture [\w-]+ \(the architecture line above\), showing the turn on #waitlist/);
      assert.match(out, /is the page's one held stage: make this signature that experience \([^)]*on #waitlist\), or keep the signature small/, 'a signature off the held stage is named');
    } else {
      assert.match(out, /\n {2}big moment .* · shows: next-step \(a change\)/);
      assert.match(out, /It stands off the turn \(#waitlist\)/, 'a signature off the turn is named');
    }
    for (const l of out.split('\n').filter(x => /^ {2}move \d/.test(x))) assert.match(l, /· shows: [\w-]+/, 'every move says what it shows: ' + l);
  }
  // the signature on the turn: the scene stands there (one job), and the shape's own turn without a Turn line
  {
    const { p } = plan('seam-sig', seam, notes('work-path', '#waitlist, where the cancelled slot is refilled', '#waitlist | the cancelled slot fills from the waitlist | the scene'),
      ['--page', 'software', '--trade', 'saas', '--sections', '7', '--has', 'ui,plans:1', '--carry', 'steps', '--action', 'trial', '--seed', 'p4']);
    assert.equal(p.moment.row, '#waitlist', 'the signature on the turn keeps the scene on it');
    assert.deepEqual(p.turn.kinds.slice(0, 2), ['change', 'steps'], 'no kind in the Turn line: the shape\'s kinds');
  }
  ok('start.mjs plan: the notes\' shape and turn, the big moment on the turn\'s row, shows: on the entrance, moves and big moment');

  // ---- the check: big-beat and big-many
  const W = (o) => storyMotionFindings({ stories, ...o }).map(w => w.check);
  assert.deepEqual(W({ plan: { story: 'work-path', big: { kind: 'scene', id: 'raster-cut', row: '#a' } } }), ['big-beat']);
  assert.deepEqual(W({ plan: { story: 'work-path', big: { kind: 'scene', id: 'raster-cut', row: '#a', beat: 'menu' } } }), ['big-beat']);
  assert.deepEqual(W({ plan: { story: 'work-path', big: { kind: 'scene', id: 'raster-cut', row: '#a', beat: 'next-step' } } }), []);
  const one = '<main><section id="a" data-big-scene="raster-cut"></section><section data-pattern="sec-faq-ask-line-only"></section></main>';
  const two = '<main><section id="a" data-big-scene="raster-cut"></section><section id="b"><div data-big-scene="route-journey"></div></section></main>';
  const kit = '<main><section id="a" data-big-scene="raster-cut"></section><section data-pattern="sec-pinned-giant-word-sequence"></section></main>';
  assert.equal(bigMoments(one).length, 1);
  assert.deepEqual(W({ html: one }), []);
  assert.deepEqual(W({ html: two }), ['big-many']);
  assert.deepEqual(W({ html: kit }), ['big-many']);
  assert.deepEqual(W({ html: '<!-- <section data-big-scene="x"></section> -->' + one }), [], 'a comment is no big moment');
  // the command line beside a page
  const page = path.join(tmp, 'checked');
  fs.mkdirSync(path.join(page, '.taste-skill'), { recursive: true });
  fs.writeFileSync(path.join(page, 'index.html'), two);
  fs.writeFileSync(path.join(page, '.taste-skill', 'plan.json'), JSON.stringify({ version: '2.5.4', story: 'problem-turn', big: { kind: 'scene', id: 'raster-cut', row: '#a' } }));
  const r = node([path.join(skill, 'scripts', 'story-motion.mjs'), path.join(page, 'index.html'), '--json']);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout).warns.map(w => w.check).sort(), ['big-beat', 'big-many']);
  ok('story-motion.mjs: big-beat when the big moment names no story beat, big-many for two big moments');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
