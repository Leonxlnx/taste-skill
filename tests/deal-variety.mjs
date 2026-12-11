#!/usr/bin/env node
// node tests/deal-variety.mjs (Node 22). To run bounded batches, give each --kind the same --run-dir.
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import { fitsKind, needsMet, hasFor } from '../skills/taste-skill/scripts/moments.mjs';
import { kitPins, patternPins, PIN_MOVES } from '../skills/taste-skill/scripts/library.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadHeroes } from '../skills/taste-skill/scripts/lib/hero-sig.mjs';
import { kitManifest as kitManifestAll } from '../skills/taste-skill/scripts/lib/kit-manifest.mjs';   // manifest.json and its manifest-*.json fragments
import * as sceneDeal from '../skills/taste-skill/scripts/scene-deal.mjs';
import { readArchitectures } from '../skills/taste-skill/scripts/architecture.mjs';
const architectures = readArchitectures();
// the machine's recent deals (assets/layout/recent.mjs, on by default) stay out of this test's draws unless it names a file
process.env.TASTE_SKILL_RECENT ||= 'off';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/taste-skill');
const load = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const opt = key => { const i = process.argv.indexOf('--' + key); return i < 0 ? undefined : process.argv[i + 1]; };
const kinds = ['software', 'gaming', 'tech', 'product', 'service', 'place'];
const temp = process.env.TASTE_SKILL_TMP || os.tmpdir();
fs.mkdirSync(temp, { recursive: true });
const run = opt('run-dir') || fs.mkdtempSync(path.join(temp, 'deal-variety-'));
const cwd = path.join(run, 'project');
fs.mkdirSync(cwd, { recursive: true });
const historyFile = path.join(cwd, '.taste-skill/history.json');
const planFile = path.join(cwd, '.taste-skill/plan.json');
const seeds = load(path.join(root, 'library/ideas.json'));
const stories = load(path.join(root, 'library/stories.json'));
const moments = load(path.join(root, 'assets/moments/index.json')).moments;
const kitSections = kitManifestAll();
const libPatterns = new Map(Object.values(load(path.join(root, 'library/patterns.json')).families).flat().map(x => [x.id, x]));
let pinPairs = 0, pinPages = 0;
const headings = ['letters-assemble', 'word-highlight', 'word-rotate', 'lines-rise', 'giant-type-pass', 'liquid-type'];
for (const id of ['edge-split','colour-half','intro-rail','shopfronts','name-foot','story-line','menu-tabs','pantry-tiles','archive-prints','record-handoff','setup-by-environment','test-record','release-documents']) {
  assert.equal(seeds.filter(seed => seed.id === id).length, 1, 'missing or duplicate idea: ' + id);
}
const keys = 'architecture picture words scale wordmark deal rhythm parts demo gradient tools seed actionColour footerWordmark headline version kind pageType trade temper temperWhy sections palette type hero heroPeek heroBook entrance motionDeal headingReveal pictureReveal curve hover reveals nav footer close buttons mark grounds density align pictures compositions own ideas sub moments rides thirds big scene effect story turn pairs patterns'.split(' ');
const varied = 'palette type hero entrance nav footer close buttons mark grounds density align pictures compositions ideas sub moments scene effect'.split(' ');
const ENTRANCES = ['still', 'fade', 'rise', 'words', 'settle', 'aperture', 'unveil', 'product-at-work', 'stagger', 'set-type', 'line-blocks'];
const entrances = {}, headingReveals = {}, curves = {}, hovers = {}, pictureReveals = {};
const kindsToRun = opt('kind') ? [opt('kind')] : kinds;
const hasByKind = { software: 'ui,logo', gaming: 'setting', tech: 'ui', product: 'object', service: 'photo', place: 'photo' };
const textNeeds = {
  'marquee-row': ['list'], 'counter-rolls': ['figures'], 'pinned-chapters': ['steps'],
  'dot-becomes-the-full-stop': ['words'], 'wordmark-under-strain': ['words'], 'letter-physics': ['words'],
  'light-flood': ['words'], 'object-through-giant-type': ['words'], 'letter-bar-floods-the-ground': ['words'],
  'one-figure-reforms': ['steps', 'figures'], 'orbit-to-formation': ['figures'], 'route-journey': ['steps', 'figures'],
  'hinged-sheets': ['list', 'figures'], 'instrument-dial-stage': ['photos', 'figures'],
};
function checkNeeds(part, carry, assets) {
  for (const n of [...(part.needs?.list || []), ...(part.needs?.carry || []), ...(textNeeds[part.id] || [])]) {
    const [name, num] = n.split(':');
    if (name === 'pictures' && Number(num) === 0) continue;
    let required = { pictures: 'photos', 'product-photo': 'photos', names: 'list', series: 'list' }[name] || name;
    // photographs the page has meet a photos need, and the product's UI names its own parts (moments.mjs needsMet)
    const met = required === 'photos' && ['photo', 'film', 'archive', 'setting'].some((a) => assets.includes(a)) || required === 'list' && assets.includes('ui') && (part.needs?.list || []).includes('product-ui');
    if (['words', 'photos', 'list', 'steps', 'figures'].includes(required) && !met) assert(carry.includes(required), part.id + ' needs ' + n);
    if (name === 'pictures' && Number(num) > 8) assert(assets.includes('archive'));
    if (name === 'product-ui') assert(assets.includes('ui'));
    if (name === 'product-photo') assert(assets.includes('product') || assets.includes('object'));
    if (name === 'video') assert(assets.includes('film'));
    if (name === 'route') assert(assets.includes('route'));
    if (name === 'site') assert(assets.includes('site') || assets.includes('setting'));
  }
  if (part.needs?.photo && !/^optional/i.test(String(part.needs.photo))) assert(carry.includes('photos') || ['photo', 'film', 'archive', 'setting'].some((a) => assets.includes(a)), part.id + ' needs a photograph');
  if (part.needs?.ui) assert(assets.includes('ui'));
  if (part.needs?.object) assert(assets.includes('object'));
  if (part.needs?.mark) assert(assets.includes('logo'));
}
const table = [];
for (const kind of kindsToRun) {
  assert(kinds.includes(kind));
  const quiet = ['place', 'service', 'product'].includes(kind);
  const counts = {};
  const recentGrounds = [];
  const recentStories = [];
  let prev, minDelta = Infinity, previousIdeas = fs.existsSync(historyFile) ? load(historyFile).ideas || [] : [];
  for (let i = 0; i < 40; i++) {
    const sections = [5, 6, 7, 8, 9][i % 5];
    const long = i % 7 === 1;
    const materials = [undefined, '', 'words', 'list,figures', 'steps,photos', 'words,list,photos,steps,figures'][i % 6];
    const carry = materials === undefined ? (quiet ? ['photos'] : []) : materials.split(',').filter(Boolean);
    const assets = (i % 4 === 3 ? 'photo,art,ui,film,archive,product,route,logo,object' : hasByKind[kind]).split(',');
    const action = i % 3 === 0 && ['place', 'service'].includes(kind) ? 'booking' : kind === 'product' && i % 3 === 0 ? 'order' : 'contact';
    const booking = ['stay', 'table', 'class', null][i % 4];
    const args = [path.join(root, 'scripts/start.mjs'), 'plan', '--page', kind, '--has', assets.join(','),
      '--action', action, ...(action === 'booking' && booking ? ['--booking', booking] : []), '--sections', String(sections), '--seed', kind + '-' + i, '--no-recent',
      ...(materials === undefined ? [] : ['--carry', materials]), ...(long ? ['--long'] : [])];
    const result = spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true, timeout: 60000 });
    assert.equal(result.status, 0, kind + '/' + i + ': ' + (result.error || result.stderr));
    const p = load(planFile);
    const printed = result.stdout.slice(result.stdout.indexOf('==== PLAN'));
    assert(printed.startsWith('==== PLAN'));
    // the headline scale and alignment are dealt per page within the template's (deal-1 item 3); no wide view is dealt
    // on its own (audit-1: it forced the headline above the window), only a lively game's world on its photo hero
    assert.deepEqual(Object.keys(p).sort(), [...keys, 'moment', 'opening', 'scenes', 'colour', 'typeUse', 'heroScale', ...(p.heroAlign ? ['heroAlign'] : []), ...(p.heroBook ? ['bookPlace'] : []), ...(p.typeNext ? ['typeNext'] : []), ...(p.grade ? ['grade'] : []), 'typeEvents', ...(p.hero === 'place' ? ['heroForm'] : []), ...((p.temper !== 'quiet' && kind==='gaming' && p.hero==='photo') ? ['heroVariant'] : [])].sort());
    // one grade for the photographs (fix-40 deal item 10): the kit applies data-grade on <html>
    if (p.grade) assert(['warm', 'neutral', 'cool', 'mono'].includes(p.grade.id) && typeof p.grade.temp === 'number' && typeof p.grade.sat === 'number' && new RegExp('data-grade="' + p.grade.id + '" on <html>').test(printed), kind + '/' + i + ' grade ' + JSON.stringify(p.grade));
    {
      const entry = loadHeroes(path.join(root, 'assets/layout')).heroes.find(h => h.id === p.hero);
      assert((entry.scales || ['quiet']).includes(p.heroScale), kind + '/' + i + ': scale ' + p.heroScale + ' is not one ' + p.hero + ' takes');
      if (p.heroAlign) assert(entry.aligns.includes(p.heroAlign), kind + '/' + i + ': alignment ' + p.heroAlign + ' is not one ' + p.hero + ' takes');
      assert(new RegExp('^  hero size    ' + p.heroScale + ' \\(data-hero-scale="' + p.heroScale + '"', 'm').test(printed), kind + '/' + i + ': no hero size line');
    }
    if (p.hero === 'place') assert.ok(['band','bleed','split','name','foot'].includes(p.heroForm));
    assert.equal(p.version, '2.5.4');
    // the plan names the finished pair of each visual (assets/craft/pairs) and asks for the signature move
    for (const id of [p.pairs.hero, ...p.pairs.views, ...(p.pairs.sections || []).flat()].filter(Boolean)) assert(fs.existsSync(path.join(root, 'assets/craft/pairs', id + '.html')), kind + '/' + i + ': the plan names a pair that does not exist: ' + id);
    assert(/^  signature    /m.test(printed), kind + '/' + i + ': no signature line in the PLAN');
    assert.equal(p.kind, kind);
    // no brief words: a game is lively, every other kind quiet (references/expressive.md)
    assert.equal(p.temper, kind === 'gaming' ? 'lively' : 'quiet');
    assert.equal(p.sections, Math.max(sections,stories.find(s => s.id===p.story).beats.filter(b=>b.required).length));
    assert.equal(p.own, p.sections < 6 ? 1 : 2);
    // The retired no-material effects used to fill every slot. Check the actual remaining pool.
    const eligible = moments.filter(m => !m.retired && m.weight > 0 && m.counts !== false && !m.pointerOnly
      && fitsKind(m, kind, { temper: p.temper }) && needsMet(m, hasFor(kind, assets.join(',')), new Set(carry)).length === 0   // (the page's temper: word-highlight is a loud page's only, clean-10a item 3)
      && !(action !== 'contact' && m.fits.every(f => f === 'closing')));
    // a quiet page takes no moment; a lively one takes one, beside a scene one at most and in another third
    if (p.temper === 'quiet') assert.equal(p.moments.length, 0, kind + '/' + i + ' moment count');
    else if (!p.scene) assert.equal(p.moments.length, Number(eligible.length > 0), kind + '/' + i + ' moment count');
    else { assert(p.moments.length <= 1, kind + '/' + i + ': two moments beside a scene'); for (const id of p.moments) assert(p.thirds[id] && p.thirds[id] !== p.moment.third, kind + '/' + i + ': ' + id + ' in the third of the scene'); }
    // every page is dealt one big moment, whatever its temper (2.5.4 motion-1): its scene, else a kit section that holds its
    // stage, else (story-motion) the story's turn as the builder's own held stage when nothing shows the turn's kind; each
    // names a beat of the page's story
    // (2.5.5, deal-35: a page of five sections or more is dealt a built architecture; one that holds the screen is the
    // page's one held stage, on the turn, and no scene or big kit section is dealt beside it. plan.json keeps the held
    // stage as moment; big is the page's one big piece { id, row, how } and scenes holds a role for every row)
    assert(p.moment && ['scene', 'kit', 'own', 'architecture'].includes(p.moment.kind), kind + '/' + i + ': no big moment dealt');
    if (p.sections >= 5) assert.notEqual(p.architecture, 'classic-stack', kind + '/' + i + ': a page of ' + p.sections + ' sections on the classic stack');
    assert.equal(p.moment.kind === 'architecture', !!architectures.find(a => a.id === p.architecture)?.holds, kind + '/' + i + ': the held architecture ' + p.architecture + ' and the big moment ' + JSON.stringify(p.moment) + ' disagree');
    assert(p.big && sceneDeal.BIG_IDS.includes(p.big.id) && p.big.row && p.big.how, kind + '/' + i + ': no big piece { id, row, how }: ' + JSON.stringify(p.big));
    assert(new RegExp('^  big          ' + p.big.id + ' on ', 'm').test(printed) && /^  scenes       /m.test(printed), kind + '/' + i + ': no big or scenes line');
    {
      const f = sceneDeal.sceneFacts(p.scenes, p.big);
      assert(p.scenes.length === p.rhythm.sequence.length && p.scenes.some(s => s.id === p.big.row), kind + '/' + i + ': scenes ' + JSON.stringify(p.scenes) + ' big ' + p.big.row);
      if (p.scenes.length >= 5) assert(f.subjects >= 3 && f.loud >= 2, kind + '/' + i + ': scenes ' + p.scenes.map(s => s.role + '/' + s.heading).join(' '));
      assert(f.practical <= 2 && f.practicalEarly === 0 && f.twins === 0 && f.quiet <= 2, kind + '/' + i + ': scenes ' + p.scenes.map(s => s.role).join(' '));
    }
    assert(stories.find(st => st.id === p.story).beats.some(b => b.id === p.moment.beat), kind + '/' + i + ': the big moment names no beat of ' + p.story + ': ' + JSON.stringify(p.moment));
    if (p.moment.kind === 'architecture') { assert.equal(p.moment.id, p.architecture); assert(!p.scene, kind + '/' + i + ': a scene beside the held architecture'); assert.equal(p.moment.beat, p.turn.beat, kind + '/' + i + ': the held architecture is not on the turn'); assert(!p.patterns.sections.some(s => kitSections.find(m => m.id === s.id)?.big), kind + '/' + i + ': a big kit section beside the held architecture'); }
    else if (p.scene) assert.deepEqual([p.moment.kind, p.moment.id], ['scene', p.scene]);
    else if (p.moment.kind === 'own') assert.equal(p.moment.beat, p.turn.beat, kind + '/' + i + ': the own big moment is not the turn');
    else {
      assert(kitSections.find(m => m.id === p.moment.id)?.big, kind + '/' + i + ': ' + p.moment.id + ' is no big kit section');
      assert(p.patterns.sections.some(s => s.id === p.moment.id && s.row === p.moment.row && s.kit), kind + '/' + i + ': the big kit section is not among the dealt patterns');
    }
    if (p.moment.kind === 'architecture') assert(new RegExp('^  big moment   the architecture ' + p.moment.id + ' ', 'm').test(printed) && /^  scene +none: the architecture/m.test(printed), kind + '/' + i + ': no big moment line for the held architecture');
    else assert(new RegExp('^  big moment   ' + (p.moment.kind === 'own' ? 'your own, on ' : 'the (scene|kit section) ' + p.moment.id), 'm').test(printed), kind + '/' + i + ': no big moment line');
    if (p.moment.kind !== 'architecture') assert(new RegExp('^  big moment   .* · shows: ' + p.moment.beat + '\\b', 'm').test(printed), kind + '/' + i + ': the big moment line does not say what it shows');
    // it stands in the middle: never the first content row of a longer page, never the close; a scene's row takes no
    // pattern and no move, and no big kit section stands beside a scene (r11 Moss, Fika, Kanto)
    const content = p.rhythm.sequence.map((f, j) => ({ id: 'section ' + (j + 1) + ' (' + f + ')', f })).filter((r, j) => j > 0 && r.f !== 'closing-action');
    if (p.moment.row) assert(!(content.length >= 3 && p.moment.row === content[0].id) && !/closing-action/.test(p.moment.row), kind + '/' + i + ': the big moment stands on ' + p.moment.row);
    if (p.moment.kind === 'scene') {
      assert(!p.patterns.sections.some(s => kitSections.find(m => m.id === s.id)?.big), kind + '/' + i + ': a big kit section beside the scene');
      if (p.moment.row) assert(!p.patterns.sections.some(s => s.row === p.moment.row) && !p.patterns.motion.some(m => String(m.on).startsWith(p.moment.row + ' ') || m.on === p.moment.row), kind + '/' + i + ': a pattern or move on the scene\'s row');
    }
    // never two pinned stages side by side (the scene, a kit section that pins, a pattern whose motion pins, a pin move):
    // one plain section at least between them (r11 Haus Alma)
    {
      const ids = content.map(r => r.id), pins = new Set();
      if (p.moment.kind === 'scene' && p.moment.row) pins.add(p.moment.row);
      for (const s of p.patterns.sections) if (kitPins(kitSections.find(m => m.id === s.id)) || patternPins(libPatterns.get(s.id))) pins.add(s.row);
      // (a pin move built in place beside the held stage pins nothing: deal-41 item 1)
      for (const m of p.patterns.motion) if (PIN_MOVES.includes(m.kind) && !m.inPlace) { const r = ids.find(id => String(m.on) === id || String(m.on).startsWith(id + ' (')); if (r) pins.add(r); }
      const beside = ids.filter((id, j) => pins.has(id) && pins.has(ids[j + 1]));
      assert.deepEqual(beside, [], kind + '/' + i + ': two pinned stages side by side at ' + beside.join(', ') + ' (pinned ' + [...pins].join(', ') + ')');
      if (pins.size >= 2) pinPairs++;
      if (pins.size) pinPages++;
    }
    assert(!/^  timing .*build every reveal and move/m.test(printed), kind + '/' + i + ': the timing line still cuts dealt moves down to a reveal');
    counts.big = counts.big || {}; counts.big[p.moment.kind] = (counts.big[p.moment.kind] || 0) + 1;
    // every page enters and reveals (quiet pages too) and deals from the library: up to 6 section patterns on content
    // rows (4 when the page has four content rows), two hero blueprints, a text split reveal and two scroll moves or more
    // the entrance is dealt from the deck and printed as dealt (motion-fix item 1: 340 of 340 plans printed the stagger)
    assert(ENTRANCES.includes(p.entrance), kind + '/' + i + ' entrance ' + p.entrance);
    assert(new RegExp('^  entrance +data-enter="' + p.entrance + '" on the hero', 'm').test(printed), kind + '/' + i + ': the plan prints another entrance than the dealt ' + p.entrance);
    assert.equal(p.motionDeal, 2);
    entrances[p.entrance] = (entrances[p.entrance] || 0) + 1;
    // one heading reveal a page, dealt and printed (motion-fix item 2: 340 of 340 plans printed data-reveal="lines" on every heading)
    assert(['fade', 'words', 'blur', 'none', 'lines'].includes(p.headingReveal), kind + '/' + i + ' heading reveal ' + p.headingReveal);
    assert(new RegExp('^  headings +data-heading-reveal="' + p.headingReveal + '" on <html>', 'm').test(printed), kind + '/' + i + ': the plan does not print the dealt heading reveal');
    assert(!/data-reveal="lines" on (its h2|every heading)/.test(printed), kind + '/' + i + ': the plan still asks for line masks on every heading');
    headingReveals[p.headingReveal] = (headingReveals[p.headingReveal] || 0) + 1;
    // reveals in two sizes (2.5.4 fix-25): the picture reveal is dealt and printed as dealt
    // (clean-1 item 2: the quiet fade on every page)
    assert(p.pictureReveal === 'fade' && new RegExp('^  reveal size +data-picture-reveal="' + p.pictureReveal + '" on <html>', 'm').test(printed), kind + '/' + i + ': the plan does not print the dealt picture reveal ' + p.pictureReveal);
    pictureReveals[p.pictureReveal] = (pictureReveals[p.pictureReveal] || 0) + 1;
    assert(['out', 'soft'].includes(p.curve) && new RegExp('^  curve +data-curve="' + p.curve + '" on <html>', 'm').test(printed), kind + '/' + i + ' curve ' + p.curve);
    curves[p.curve] = (curves[p.curve] || 0) + 1;
    // the hover is dealt: colour and fill, no lift printed (motion-fix item 4; motion-1: none of 14 admired sites lifts)
    assert(['colour', 'lift'].includes(p.hover) && !/a button lifts 2px/.test(printed) && (p.hover === 'lift') === /^  hover layer +data-hovers="lift"/m.test(printed), kind + '/' + i + ' hover ' + p.hover);
    hovers[p.hover] = (hovers[p.hover] || 0) + 1;
    assert.equal(p.reveals, 'rise');
    assert(!/^  moment +none/m.test(printed) && !/^  reveals +none/m.test(printed));
    assert(p.patterns.sections.length <= 6 && p.patterns.sections.every(s => s.form && s.row), kind + '/' + i + ' patterns ' + JSON.stringify(p.patterns.sections));
    // one hero to build, the dealt one: no library hero is offered beside it as an alternative (deal-1 item 2: the builder
    // took its favourite whenever one was offered)
    assert.equal(p.patterns.heroes.length, 0, kind + '/' + i + ': hero alternatives dealt ' + JSON.stringify(p.patterns.heroes));
    assert(!/^  hero option /m.test(printed) && (printed.match(/^  hero  +/gm) || []).length === 1, kind + '/' + i + ': the PLAN prints more than one hero to build');
    // (clean-1 item 1: beside the held stage at most one move, never the studied heading move; was three or four)
    assert(p.patterns.motion.length <= 1, kind + "/" + i + " moves " + JSON.stringify(p.patterns.motion) + " big " + JSON.stringify(p.moment) + " rows " + p.rhythm.sequence);
    assert(!p.patterns.motion.some(m => m.kind === 'text-split-reveal'), kind + '/' + i + ': the studied heading move is no longer dealt');
    for (const s of p.patterns.sections) assert(printed.includes(s.id + ' on ' + s.row + ': '), 'the PLAN does not print ' + s.id);
    for (const m of p.patterns.motion) assert(printed.includes(m.id + ' (' + m.kind + ') on '));
    assert(p.moments.every(id => eligible.some(m => m.id === id)));
    assert.equal(p.grounds.bySection.length, p.sections);
    assert.equal(p.grounds.bySection[0], 'page');
    // the story shape: one that lists the kind, printed with its beats, never one of the last three; a chapters or
    // two-part-promise page takes the chapters ground pattern (one ground per chapter run or half), every other page
    // keeps the dealt pattern, away from the last two
    const story = stories.find(st => st.id === p.story);
    assert(story && story.kinds.includes(kind), kind + '/' + i + ' story ' + p.story);
    // (no --brief names a signer here, so the letter is never dealt: fix-16a item 2)
    assert.notEqual(p.story, 'letter', kind + '/' + i + ': the letter was dealt with no one named to sign it');
    assert(!recentStories.slice(-Math.min(3, stories.filter(st => st.kinds.includes(kind) && st.id !== 'letter').length - 1)).includes(p.story), kind + '/' + i + ' story repeated: ' + p.story);
    recentStories.push(p.story);
    assert(printed.includes('  story        ' + p.story + ': ' + story.line));
    story.beats.forEach((b, ix) => assert(printed.includes('beat ' + (ix + 1)), 'beat ' + (ix + 1) + ' not printed'));
    if (p.temper === 'quiet') {
      assert(['one','band','chapters'].includes(p.grounds.pattern));
      assert(new Set(p.grounds.bySection).size <= 2);
      if (p.grounds.pattern === 'one') assert(p.grounds.bySection.every(g => g === 'page'));
      if (p.grounds.pattern === 'band') assert.equal(p.grounds.bySection.filter(g => g !== 'page').length, 1);
      if (p.grounds.pattern === 'chapters') assert(p.sections >= 8);
    } else if (['chapters', 'two-part-promise'].includes(p.story)) {
      assert.equal(p.grounds.pattern, 'chapters');
      const changes = p.grounds.bySection.slice(1).filter((g, ix) => g !== p.grounds.bySection[ix]).length;
      assert(changes <= 3, 'chapters grounds change ' + changes + ' times');
      recentGrounds.push(null);   // the dealt pattern under it stays in the history unseen
    } else {
      assert.notEqual(p.grounds.pattern, 'chapters');
      assert(!recentGrounds.slice(-2).includes(p.grounds.pattern));
      recentGrounds.push(p.grounds.pattern);
    }
    const fields = Object.fromEntries(printed.split('\n').flatMap(line => {
      const match = line.match(/^  ([a-z]+(?: [0-9])?)\s{2,}(.+)$/);
      return match ? [[match[1], match[2]]] : [];
    }));
    for (const key of ['hero', 'nav', 'footer', 'align', 'pictures']) assert(fields[key].startsWith(p[key]));
    assert(fields.palette.startsWith(p.palette + ', type ' + p.type + ':'));
    assert(fields.density.includes('data-density="' + p.density + '"'));
    // (clean-4 item 5: the grounds line reads the scenes' grounds, the frame's own deal stays in plan.json grounds)
    const sceneGrounds = new Set(p.scenes.map(s => s.ground)), groundCount = sceneGrounds.size;
    assert(fields.grounds.startsWith(groundCount + (groundCount === 1 ? ' ground: --p-' : ' grounds: --p-')), fields.grounds);
    for (const g of sceneGrounds) assert(fields.grounds.includes(g), g + ' not in the grounds line: ' + fields.grounds);
    assert(!p.ideas.includes('meter') || carry.includes('figures'));
    assert(!p.ideas.includes('week-strip') || carry.includes('steps'));
    assert.notEqual(p.hero, 'triptych'); // no three distinct subjects declared
    assert(fields.close.startsWith(p.close || 'none'));
    assert(fields.scene.startsWith(p.scene || 'none'));
    assert(fields.effect.startsWith(p.effect || 'none'));
    assert.equal(p.seed,kind+'-'+i);
    assert.equal(new Set(p.parts.map(part=>part.id)).size,p.parts.length);
    assert.equal(!!p.demo,p.parts.some(part=>part.id==='demo-loop'));
    if (p.demo) assert(kind==='software' && assets.includes('ui'));
    if (p.gradient && !p.gradient.moving) assert.equal(p.effect,null);
    for (const part of p.parts) assert(printed.includes(part.path));
    assert(fields.tools.startsWith(p.tools));
    for (const name of p.sub) assert(printed.includes('/subskills/' + name + '/SKILL.md'));
    for (const id of p.moments) {
      const m = moments.find(m => m.id === id);
      checkNeeds(m, carry, assets);
      if (quiet) assert.equal(m.webgl, 0);
      if (headings.includes(id)) {
        assert(['h2', 'close', 'statement'].includes(p.rides[id]));
        const line = printed.split('\n').find(l => /^\s*moment \d/.test(l) && l.includes(id));
        assert(line && /on the h2|on the close's heading|thin statement section/.test(line), String(line));
        if (!carry.includes('words')) assert(!line.includes('statement section'));
      }
    }
    assert(Object.values(p.rides).filter(r => r === 'statement').length <= (carry.includes('words') ? 1 : 0));
    assert(!p.moments.length || p.moments.some(id => moments.find(m => m.id === id).phoneRuns));
    if (p.scene) {
      const s = load(path.join(root, 'assets/scenes', p.scene, 'meta.json'));
      // a type scene dealt where nothing fits the material carries the page's own claim as its words (motion-fix item 5)
      if (p.moment?.words) {
        assert(!(s.needs?.list || []).some(n => !/^(?:pictures:0|names:\d+)$/.test(n)), kind + '/' + i + ': ' + p.scene + ' took the claim as its words but needs material');
        checkNeeds(s, [...carry, 'words'], assets);
        assert(/carries the page's own main claim/.test(printed), kind + '/' + i + ': the scene line does not say the claim is its words');
      } else checkNeeds(s, carry, assets);
      if (quiet) assert.equal(s.webgl || 0, 0);
      // a bold or WebGL scene only on a lively or loud page, or on tech and gaming
      if (p.temper === 'quiet' && !['tech', 'gaming'].includes(kind)) assert(s.intensity !== 'bold' && !s.webgl, kind + '/' + i + ': a quiet page was dealt the bold scene ' + p.scene);
    }
    if (quiet) assert.equal(p.effect, null);
    if (p.hero === 'film') assert(assets.includes('film'));
    // the product stage takes a photograph, the client's art or a cut-out or drawing of the object (deal.mjs deals it evenly
    // where the material meets it: deal-1 item 1)
    if (p.hero === 'product') assert(['photo', 'art', 'object'].some(a => assets.includes(a)), kind + '/' + i + ': the product hero with no picture of the product');
    assert.equal(p.heroBook, kind === 'place' && action === 'booking' && !!booking);
    // a booking is no longer always close-form (2.5.4 deal-2): its form is dealt among the form compositions, and the close
    // is close-form exactly when the form is
    if (p.heroBook) { assert(p.compositions.form, kind + '/' + i + ': a booking page with no form composition'); assert.equal(p.close === 'close-form', p.compositions.form === 'close-form', kind + '/' + i + ': close ' + p.close + ' beside the form ' + p.compositions.form); }
    // the booking bar's place is dealt with it (deal-1 item 6)
    if (p.heroBook) assert(['foot', 'words', 'section', 'nav', 'ride'].includes(p.bookPlace), kind + '/' + i + ': a booking page with no dealt bar place');
    if (action === 'trial' || action === 'visit') {
      assert.notEqual(p.close, 'close-form');
      assert(!('form' in p.compositions));
    }
    if (p.hero === 'centred' && assets.includes('ui')) assert.equal(p.heroPeek, true);
    if (p.heroPeek) assert(assets.includes('ui') && printed.includes('class hero--peek'));
    if (['place', 'service', 'tech'].includes(kind)) assert(!p.sub.includes('mascot'));
    assert.equal(p.sub.includes('brand-mark'), !assets.includes('logo'));
    assert.equal(p.ideas.length, 4);
    assert.equal(new Set(p.ideas).size, 4);
    assert(p.ideas.every(id => !previousIdeas.includes(id)), 'one of the last eight seed deals came back');
    const available = seeds.filter(s => s.kinds.includes(kind) && !previousIdeas.includes(s.id));
    const picked = p.ideas.map(id => available.find(s => s.id === id));
    assert(picked.every(Boolean));
    assert.equal(new Set(picked.map(s => s.shape)).size, Math.min(4, new Set(available.map(s => s.shape)).size));
    previousIdeas = [...previousIdeas, ...p.ideas].slice(-8);
    assert.deepEqual(load(historyFile).ideas, previousIdeas);
    if (prev) {
      const delta = varied.filter(k => JSON.stringify(prev[k]) !== JSON.stringify(p[k])).length;
      minDelta = Math.min(minDelta, delta);
      assert(delta >= 5, kind + '/' + i + ': ' + delta + ' different parts');
      for (const k of ['density', 'align', 'pictures']) assert.notEqual(prev[k], p[k]);
    }
    const count = (part, value) => {
      counts[part] ||= {};
      counts[part][value] = (counts[part][value] || 0) + 1;
    };
    for (const [slot, composition] of Object.entries(p.compositions)) {
      for (const id of [].concat(composition)) count('composition.' + slot, id);
    }
    for (const ride of Object.values(p.rides)) count('rides', ride);
    for (const [k, v] of Object.entries(p)) {
      if (['version', 'kind', 'trade', 'rides', 'compositions', 'temperWhy'].includes(k)) continue;
      const values = k === 'grounds' ? [v.pattern] : [].concat(v);
      for (const value of values) count(k, value);
    }
    if (i === 0 || (kind === 'software' && p.heroPeek && !fs.existsSync(path.join(run, 'sample-peek.txt')))) {
      fs.writeFileSync(path.join(run, i === 0 ? 'sample-' + kind + '.txt' : 'sample-peek.txt'), printed);
    }
    prev = p;
  }
  assert(Object.keys(counts.grounds).filter(g => g !== 'chapters').length >= 2, kind + ' ground patterns ' + Object.keys(counts.grounds));
  assert(Object.keys(counts.story).length >= 3, kind + ' story shapes ' + Object.keys(counts.story));
  fs.writeFileSync(path.join(run, 'counts-' + kind + '.json'), JSON.stringify({ counts, minDelta }, null, 2));
  const part = k => Object.entries(counts[k]).map(([v, n]) => v + ' ' + n).join(', ');
  table.push({ kind, pages: 40, grounds: part('grounds'), density: part('density'), scenes: 40 - (counts.scene.null || 0), minDelta });
  console.log(kind + ' · part frequencies');
  for (const key of Object.keys(counts)) console.log('  ' + key + '  ' + part(key));
}
// a link action (a store, download or install) is never dealt a form, named by --action link or read from the armed
// gate's --primary (r8: "Buy on Steam" with no --action was dealt close-form); a form action keeps its form
if (!opt('kind') || opt('kind') === 'gaming') {
  const linkDir = path.join(run, 'link');
  const deal = (label, args, primary) => {
    fs.rmSync(linkDir, { recursive: true, force: true });
    fs.mkdirSync(path.join(linkDir, '.taste-skill'), { recursive: true });
    if (primary) fs.writeFileSync(path.join(linkDir, '.taste-skill/gate.json'), JSON.stringify({ marker: { page: 'index.html', kind: 'gaming', primary } }));
    const result = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', 'gaming', '--has', 'art', '--no-recent', ...args],
      { cwd: linkDir, encoding: 'utf8', windowsHide: true, timeout: 60000 });
    assert.equal(result.status, 0, label + ': ' + (result.error || result.stderr));
    return { p: load(path.join(linkDir, '.taste-skill/plan.json')), out: result.stdout };
  };
  for (let i = 0; i < 4; i++) {
    for (const [label, args, primary] of [['--action link', ['--action', 'link'], null], ['armed Buy on Steam', [], 'Buy on Steam'], ['armed Download on the App Store', [], 'Download on the App Store']]) {
      const { p, out } = deal(label, [...args, '--seed', 'link-' + i], primary);
      assert.notEqual(p.close, 'close-form', label + ': a link action was dealt close-form');
      assert(!('form' in p.compositions), label + ': a link action was dealt a form composition');
      assert(/^  destination  Use a link button to the store/m.test(out), label + ': no link destination line');
    }
    for (const [label, args, primary] of [['no action', [], null], ['armed Preorder', [], 'Preorder the deluxe box'], ['--action order', ['--action', 'order'], 'Buy on Steam']]) {
      const { p, out } = deal(label, [...args, '--seed', 'form-' + i], primary);
      assert('form' in p.compositions, label + ': a form action lost its form composition');
      assert(!/^  destination  Use a link button to the store/m.test(out), label + ': read as a link');
    }
  }
  console.log('ok - a link action (named or read from the armed primary) is never dealt a form; a form action keeps it');
}
// a page with nothing in --has or --carry (motion-audit-2: product and tech, 102 of 340 default deals) is dealt a scene,
// a type scene on the page's own claim where nothing else fits; the two kit sections only when no scene fits at all
if (kindsToRun.includes('product') || kindsToRun.includes('tech')) {
  // (story-motion: the scene follows the story's turn; where none shows it the turn is the builder's own held stage, so
  // the spread is counted over scenes and own turns, each own one by its story and beat)
  const bigs = { scene: 0, kit: 0, own: 0, architecture: 0, none: 0 }, ids = {};
  for (const kind of ['product', 'tech']) for (let i = 0; i < 8; i++) {
    const dir = path.join(run, 'bare-' + kind + '-' + i);
    fs.mkdirSync(dir, { recursive: true });
    const r = spawnSync(process.execPath, [path.join(root, 'scripts/start.mjs'), 'plan', '--page', kind, '--sections', String(6 + i % 3), '--seed', 'bare-' + kind + '-' + i], { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 60000 });
    assert.equal(r.status, 0, 'bare ' + kind + '/' + i + ': ' + (r.error || r.stderr));
    const p = load(path.join(dir, '.taste-skill/plan.json'));
    bigs[p.moment?.kind || 'none']++;
    const key = p.moment?.kind === 'scene' ? p.moment.id : p.moment?.kind === 'own' ? 'own ' + p.story + '/' + p.moment.beat : p.moment?.kind === 'architecture' ? 'architecture ' + p.moment.id : null;
    if (key) ids[key] = (ids[key] || 0) + 1;
  }
  assert(bigs.kit <= 2 && bigs.none === 0, 'bare product and tech deals still fall back to the kit sections: ' + JSON.stringify(bigs));
  assert(Object.keys(ids).length >= 3, 'bare deals spread over fewer than three big moments: ' + JSON.stringify(ids));
  console.log('ok - a page with no --has or --carry is dealt a scene (' + JSON.stringify(bigs) + '): ' + Object.entries(ids).map(([k, n]) => k + ' ' + n).join(', '));
}
{
  // (motion-1: about half the pages are dealt no entrance, still; the moving ones spread as before)
  const all = Object.values(entrances).reduce((a, b) => a + b, 0), moving = Object.entries(entrances).filter(([k]) => k !== 'still');
  const total = moving.reduce((a, [, n]) => a + n, 0), top = Math.max(...moving.map(([, n]) => n));
  if (!opt('kind')) {
    assert(Object.keys(entrances).length >= 6, 'fewer than six hero entrances dealt: ' + JSON.stringify(entrances));
    assert((entrances.still || 0) / all >= 0.3 && (entrances.still || 0) / all <= 0.6, 'no entrance on far from half the pages: ' + JSON.stringify(entrances));
    assert(top / total <= 0.4, 'one hero entrance on more than 40% of the deals: ' + JSON.stringify(entrances));
    assert((entrances.stagger || 0) / total <= 0.15, 'the line-mask stagger on more than 15% of the deals: ' + JSON.stringify(entrances));
  }
  const hTotal = Object.values(headingReveals).reduce((a, b) => a + b, 0);
  if (!opt('kind')) {
    assert(Object.keys(headingReveals).length >= 5, 'fewer than five heading reveals dealt: ' + JSON.stringify(headingReveals));
    assert((headingReveals.lines || 0) / hTotal <= 0.25, 'line masks on more than a quarter of the pages: ' + JSON.stringify(headingReveals));
  }
  // (motion-1: one expo-out kin, out or soft; the plain ease and the card lift are no longer dealt)
  if (!opt('kind')) assert(Object.keys(curves).length === 2 && !curves.ease && Math.max(...Object.values(curves)) / hTotal <= 0.7, 'the curve is not dealt over the two expo-out kin: ' + JSON.stringify(curves));
  if (!opt('kind')) assert(!hovers.lift, 'the card lift is dealt: ' + JSON.stringify(hovers));
  console.log('ok - the hover is dealt: ' + Object.entries(hovers).map(([k, n]) => k + ' ' + n).join(', '));
  console.log('ok - one curve a page, dealt: ' + Object.entries(curves).map(([k, n]) => k + ' ' + n).join(', '));
  if (!opt('kind')) assert(Object.keys(pictureReveals).length === 1 && pictureReveals.fade, 'the picture reveal is not dealt over both sizes: ' + JSON.stringify(pictureReveals));
  console.log('ok - the quiet picture fade on every page: ' + Object.entries(pictureReveals).map(([k, n]) => k + ' ' + n).join(', '));
  console.log('ok - one heading reveal a page, dealt: ' + Object.entries(headingReveals).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', '));
  console.log('ok - the hero entrance is dealt and printed as dealt: ' + Object.entries(entrances).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', '));
}
console.log('ok - no two pinned stages side by side: ' + pinPages + ' deals with a pinned stage, ' + pinPairs + ' with two or more, each with a plain section between');
console.table(table);
console.log('Detailed counts and printed PLAN samples: ' + run);
