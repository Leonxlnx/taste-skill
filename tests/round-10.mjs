#!/usr/bin/env node
// The owner's rules (5 Dec: headlines past two lines, walls of text, tight sections, static pages, photographs beside
// drawn pictures), each check both ways: a fixture that passes and one that fails.
//   heading-lines, too-much-text, cramped, picture-mix, motion-missing (consistency.mjs, scripts/rule-checks.mjs) and
//   copy-lint's heading words and word budgets on .taste-skill/copy.md; the old motion checks relaxed to the contract.
//   node tests/round-10.mjs [--no-browser] [--only <group>]   (scratch in $TASTE_SKILL_TMP when set, else the OS temp
//   folder; the browser part runs consistency.mjs on fixture pages, one headless Chrome at a time)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const TMP = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'round-10-'));
const browser = !process.argv.includes('--no-browser');
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : '';
const want = (group) => !only || only === group;
const ok = (m) => console.log('ok - ' + m);
const node = (args, cwd = TMP) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true, timeout: 120000 });
const profile = process.env.TASTE_SKILL_CHROME_PROFILE || path.join(TMP, 'profile');
if (browser) fs.symlinkSync(path.join(SKILL, 'assets'), path.join(TMP, 'assets'), process.platform === 'win32' ? 'junction' : 'dir');

// consistency.mjs on one fixture page with only the owner's rule blocks (the other blocks off): its findings
const OTHERS = ['--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices'];
async function rules(name, html, args = []) {
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440,390', '--json', '--no-sweep', '--no-narrow', '--profile', profile, '--out', path.join(TMP, name), ...OTHERS, ...args], TMP, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
  const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
  const f = rep.widths.flatMap((w) => w.findings).filter((x) => /^(heading-lines|too-much-text|cramped|picture-mix|motion-missing)$/.test(x.check) || /^partly measured/.test(x.msg || ''));
  fs.writeFileSync(file + '.json', JSON.stringify(f, null, 1));
  return f;
}
const of = (f, check) => f.filter((x) => x.check === check);
const show = (f) => JSON.stringify(f.map((x) => `${x.check} ${x.sel}: ${x.msg}`), null, 1);

// ---------------------------------------------------------------- the fixture page
// A page that keeps every rule: short headings, short sections, the kit's air, photographs only, a staggered hero, a
// reveal in every section, a parallax picture on a view timeline and a held stage of three steps, hover transitions,
// and a reduced-motion rule. Each failing fixture breaks one rule of it.
const WORDS = (n, w = 'oak') => Array.from({ length: n }, (_, i) => (i % 9 === 8 ? w + '.' : w)).join(' ');
function page(o = {}) {
  const pad = o.pad ?? 128, gap = o.gap ?? 24, head = o.head ?? 56;
  let css = `*{box-sizing:border-box}body{margin:0;font:18px/1.5 Georgia,serif;color:#222;background:#fbfaf7}
.wrap{max-width:1200px;margin:0 auto;padding:0 48px}main>section{padding:${pad}px 0}
h1{font:400 clamp(40px,5.8vw,84px)/1.02 Georgia,serif;margin:0;max-width:${o.h1w || '24ch'}}h2{font:400 clamp(32px,3.9vw,56px)/1.06 Georgia,serif;margin:0;max-width:22ch}h3{font-size:22px;margin:0 0 8px}
.head{margin-bottom:${head}px}.lead{font-size:20px;margin:20px 0 0;max-width:40ch}p{margin:0 0 12px}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:${gap}px}.card{background:#fff;border-radius:12px;padding:24px;${o.noHover ? '' : 'transition:transform .2s ease,box-shadow .2s ease;'}}
.card:hover{transform:translateY(-4px)}.btn{display:inline-block;margin-top:28px;padding:14px 22px;background:#222;color:#fff;border-radius:999px;text-decoration:none;${o.noHover ? '' : 'transition:background-color .2s ease;'}}
.pic{display:block;width:100%;height:380px;object-fit:cover;border-radius:12px}.split{display:grid;grid-template-columns:1fr 1fr;gap:${o.edge ?? 64}px;align-items:start}
.pin{height:260vh;padding:0 !important}.stage{position:sticky;top:0;height:100vh;display:grid;place-items:center;overflow:hidden}.stage .wrap{width:100%}
.steps{position:relative;height:200px;margin-top:56px}.card .pic{margin-bottom:${o.cardPic ?? 16}px}.step{position:absolute;inset:0;font-size:32px}
@media (max-width:600px){main>section{padding:${o.padPhone ?? 80}px 0}.wrap{padding:0 20px}h1{font-size:40px}h2{font-size:32px}.cards,.split{grid-template-columns:1fr}.head{margin-bottom:40px}}
${o.still ? '' : `@keyframes up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.hero .e{animation:up .8s cubic-bezier(.16,1,.3,1) both}.hero .e:nth-child(2){animation-delay:.08s}.hero .e:nth-child(3){animation-delay:.16s}.hero .e:nth-child(4){animation-delay:.24s}
.rv{opacity:0;transform:translateY(24px);transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1)}.rv.in{opacity:1;transform:none}
@keyframes drift{from{transform:translateY(60px)}to{transform:translateY(-60px)}}.par{animation:drift linear both;animation-timeline:view()}
.step{opacity:0;transform:translateY(20px);transition:opacity .3s,transform .3s}.step.on{opacity:1;transform:none}`}
${o.badReduced ? '' : '@media (prefers-reduced-motion:reduce){.rv,.step{opacity:1;transform:none;transition:none}.hero .e{animation:none}.par{animation:none}}'}
${o.css || ''}`;
  // a runtime that keeps still for a headless browser (as the kit's motion.js does for HeadlessChrome): its motion lives
  // under html.live, set only for a visitor's browser
  const gate = o.uaGate ? `<script>if(!/HeadlessChrome/.test(navigator.userAgent))document.documentElement.classList.add('live')</script>` : '';
  if (o.uaGate) for (const s of ['.hero .e{', '.hero .e:nth-child', '.rv{', '.rv.in{', '.par{', '.step{', '.step.on{']) css = css.split(s).join('.live ' + s);
  const js = o.still ? '' : `<script>
const io=new IntersectionObserver((es)=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}},{rootMargin:'0px 0px -10% 0px'});
${o.badReduced ? "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)" : ''}document.querySelectorAll('.rv').forEach((el)=>io.observe(el));
if(matchMedia('(prefers-reduced-motion: reduce)').matches&&${o.badReduced ? 'false' : 'true'})document.querySelectorAll('.rv').forEach((el)=>el.classList.add('in'));
const pin=document.querySelector('.pin'),steps=[...document.querySelectorAll('.step')];
const tick=()=>{if(!pin)return;const r=pin.getBoundingClientRect(),p=Math.min(.999,Math.max(0,-r.top/(r.height-innerHeight)));const k=Math.floor(p*steps.length);steps.forEach((s,i)=>s.classList.toggle('on',i===k));};
addEventListener('scroll',tick,{passive:true});tick();
</script>`;
  const rv = o.still ? '' : ' rv';
  const hero = o.hero || `<section class="hero"><div class="wrap"><h1 class="e">${o.h1 || 'Kitchens built in oak for homes in Leeds'}</h1><p class="lead e">${o.heroLead || 'Made to measure in our workshop, fitted in four weeks.'}</p><a class="btn e" href="#visit">Book a visit</a><img class="pic e" src="assets/layout/img/photo-1068.jpg" alt="An oak kitchen" style="margin-top:40px"></div></section>`;
  const work = `<section id="work"><div class="wrap"><div class="head${rv}"><h2>${o.h2 || 'Three kitchens from this year'}</h2>${o.lead2 ? `<p class="lead">${o.lead2}</p>` : ''}</div>
<div class="cards">${[1081, 465, 559].map((n, i) => `<a class="card${rv}" href="#visit"><img class="pic" src="assets/layout/img/photo-${n}.jpg" alt="Kitchen ${i + 1}" style="height:220px"><h3>Kitchen ${i + 1}</h3><p>${o.cardText || 'Oak fronts, a stone top.'}</p></a>`).join('')}</div></div></section>`;
  const story = `<section id="story"><div class="wrap split"><div class="${rv.trim()}"><h2>How a kitchen is made</h2>${o.story || '<p>We measure, draw and build in the workshop, then fit in two days.</p>'}</div>
<img class="pic par" src="assets/layout/img/photo-1081.jpg" alt="The workshop"></div></section>`;
  const stage = o.noPin ? '' : `<section class="pin" id="steps"><div class="stage"><div class="wrap"><h2${rv ? ' class="rv"' : ''}>Four weeks, three steps</h2><div class="steps"><p class="step">Week one: we measure.</p><p class="step">Weeks two and three: we build.</p><p class="step">Week four: we fit.</p></div></div></div></section>`;
  const visit = `<section id="visit"><div class="wrap"><div class="head${rv}"><h2>Visit the workshop</h2></div><p class="${rv.trim()}">Open Monday to Friday, eight to five.</p>${o.extra || ''}</div></section>`;
  return `<!doctype html><html lang="en" data-type="${o.type || 'service'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Larch &amp; Co: oak kitchens for homes in Leeds</title>${gate}<style>${css}</style></head><body><main>${hero}${work}${story}${stage}${visit}${o.more || ''}</main>${js}</body></html>`;
}

// ---------------------------------------------------------------- copy-lint: heading words and the draft's budgets
function copyLint(name, html, notes) {
  const dir = fs.mkdtempSync(path.join(TMP, name + '-'));
  fs.mkdirSync(path.join(dir, '.taste-skill'));
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  fs.writeFileSync(path.join(dir, '.taste-skill', 'copy.md'), notes);
  const lint = (f) => { const r = node([path.join(SKILL, 'scripts/copy-lint.mjs'), f, '--json'], dir); assert.ok([0, 1].includes(r.status), name + ': ' + r.stderr); return JSON.parse(r.stdout).files[0]; };
  return { page: lint(path.join(dir, 'index.html')), notes: lint(path.join(dir, '.taste-skill', 'copy.md')) };
}
if (want('copy')) {
  const html = (h2) => `<!doctype html><html lang="en"><head><title>Larch &amp; Co: oak kitchens for homes in Leeds</title></head><body><main><section><h1>Kitchens built in oak for homes in Leeds</h1></section><section><h2>${h2}</h2><p>Oak fronts and stone tops.</p></section></main></body></html>`;
  const notes = (draft) => `# Copy notes: Larch & Co\n\n## Fact sheet\nWhat it is: oak kitchens.\n\n## Voice card\nRegister: plain.\n\n## Draft\n${draft}\n\n## Client must supply\n- nothing\n`;
  const id = (rep, k) => rep.findings.filter((f) => f.id === k);
  const short = copyLint('heads-short', html('Three kitchens from this year'), notes('H1: Kitchens built in oak for homes in Leeds\nLead: Made to measure, fitted in four weeks.\nH2: Three kitchens from this year\nBody: Oak fronts and stone tops.'));
  assert.equal(id(short.page, 'copy-heading-words').length, 0, 'an 8-word h1 and a 5-word h2: ' + JSON.stringify(short.page.findings.map((f) => f.id)));
  assert.equal(id(short.notes, 'copy-budget').length, 0, 'a short draft: ' + JSON.stringify(id(short.notes, 'copy-budget')));
  const nine = copyLint('heads-nine', html('Every kitchen we build starts with a visit to your home'), notes('H2: Every kitchen we build starts with a visit to your home'));
  assert.deepEqual(id(nine.page, 'copy-heading-words').map((f) => f.sev), ['WARN'], 'an 11-word h2 WARNs: ' + JSON.stringify(nine.page.findings.map((f) => f.id + ' ' + f.sev)));
  const long = copyLint('heads-long', html('Every single kitchen that we build in the workshop starts with a long visit to your home'), notes('H1: Kitchens built in oak for homes in Leeds\nH2: Every single kitchen that we build in the workshop starts with a long visit to your home'));
  assert.deepEqual(id(long.page, 'copy-heading-words').map((f) => f.sev), ['FAIL'], 'a 17-word h2 FAILs');
  assert.match(id(long.page, 'copy-heading-words')[0].msg, /17 words/);
  assert.deepEqual(id(long.notes, 'copy-heading-words').map((f) => f.sev), ['FAIL'], 'the draft\'s h2 too');
  ok('copy-lint: an h1 or h2 over 8 words WARNs, over 11 FAILs, on the page and in the draft');
  const wall = notes(['H1: Kitchens built in oak for homes in Leeds', 'Lead: ' + WORDS(26), 'H2: How a kitchen is made', 'Body: ' + WORDS(45), 'Body: ' + WORDS(30), 'H2: Visit the workshop', 'Body: Open Monday to Friday.'].join('\n'));
  const W = copyLint('budget-wall', html('How a kitchen is made'), wall);
  const B = id(W.notes, 'copy-budget');
  assert.ok(B.some((f) => f.sev === 'FAIL' && /"How a kitchen is made" holds 75 running words \(60/.test(f.msg)), 'a 75-word section: ' + JSON.stringify(B.map((f) => f.msg)));
  assert.ok(B.some((f) => /paragraph of 45 words/.test(f.msg)), 'a 45-word paragraph');
  assert.ok(B.some((f) => /lead of 26 words/.test(f.msg)), 'a 26-word lead');
  assert.ok(B.some((f) => /the hero ".*" holds 34 words/.test(f.msg)), 'a 34-word hero');
  assert.ok(!id(W.page, 'copy-budget').length, 'the page itself is measured by the browser (too-much-text), not by copy-lint');
  const page800 = notes(Array.from({ length: 14 }, (_, i) => `H2: Section ${i + 1}\nBody: ${WORDS(50)}`).join('\n'));
  assert.ok(id(copyLint('budget-page', html('x'), page800).notes, 'copy-budget').some((f) => /700 running words \(650/.test(f.msg)), 'the page budget');
  ok('copy-lint: the draft in copy.md keeps the budgets (section 60, paragraph 40, lead 22, hero 32, page 650)');
}

// ---------------------------------------------------------------- the old motion checks, relaxed to the contract
if (want('relaxed')) {
  const ml = (name, css) => { const f = path.join(TMP, name + '.css'); fs.writeFileSync(f, css); const r = node([path.join(SKILL, 'scripts/motion-lint.mjs'), f, '--json']); return JSON.parse(r.stdout).files[0].findings.map((x) => x.id); };
  const contract = ml('contract', `.btn:hover{transform:translateY(-2px)}.card:hover{transform:translateY(-4px) scale(1.01)}
@keyframes rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}.reveal h2 .line{animation:rise .8s cubic-bezier(.16,1,.3,1) both}
@keyframes open{from{clip-path:inset(0 0 100% 0);transform:scale(1.08)}to{clip-path:inset(0);transform:none}}.reveal img{animation:open .9s cubic-bezier(.22,1,.36,1) both}
.hero img[data-enter]{animation:open .9s cubic-bezier(.22,1,.36,1) both}.list > li:nth-child(2){animation-delay:80ms}
@media (prefers-reduced-motion:reduce){*{animation:none}}`);
  for (const id of ['hover-shift', 'reveal-heavy', 'entrance-heavy', 'motion-stagger']) assert.ok(!contract.includes(id), id + ' on what the contract asks: ' + contract);
  const over = ml('over', `.btn:hover{transform:rotate(4deg)}.card:hover{transform:translateY(-20px)}
@keyframes far{from{opacity:0;transform:translateY(120px)}to{opacity:1;transform:none}}.reveal p{animation:far .8s cubic-bezier(.16,1,.3,1) both}
@keyframes blur{from{filter:blur(12px)}to{filter:none}}.hero h1[data-enter]{animation:blur .8s cubic-bezier(.16,1,.3,1) both}.list > li:nth-child(2){animation-delay:400ms}
@media (prefers-reduced-motion:reduce){*{animation:none}}`);
  for (const id of ['hover-shift', 'reveal-heavy', 'entrance-heavy', 'motion-stagger']) assert.ok(over.includes(id), id + ' still WARNs past the contract: ' + over);
  ok('motion-lint: hover motion, a 24px rise, a heading by line, a picture by clip or scale and a 60-90ms stagger pass; a tilt, 120px of travel, a blur and a 400ms stagger still WARN');
}

// ---------------------------------------------------------------- the r10 builders' notes on the deal (fix-16a)
// start.mjs plan in a fresh folder: the printed PLAN and plan.json
const planRun = (args, dir = fs.mkdtempSync(path.join(TMP, 'plan-'))) => {
  fs.mkdirSync(path.join(dir, '.taste-skill'), { recursive: true });
  const r = node([path.join(SKILL, 'scripts/start.mjs'), 'plan', '--no-recent', ...args], dir);
  assert.equal(r.status, 0, args.join(' ') + ': ' + (r.error || r.stderr));
  return { out: r.stdout, p: JSON.parse(fs.readFileSync(path.join(dir, '.taste-skill/plan.json'), 'utf8')), dir };
};
if (want('letter')) {
  // the signed letter only for a brief that names someone to sign it (r10 Lumen and Studio Vale: dealt with no one)
  const nobody = 'Studio Vale designs interiors for canal houses in Amsterdam.';
  const named = 'Studio Vale designs interiors for canal houses in Amsterdam, run by Ines Vale and two architects.';
  const stories = (brief) => Array.from({ length: 12 }, (_, i) => planRun(['--page', 'service', '--carry', 'words', '--action', 'contact', '--brief', brief, '--seed', 'letter-' + i, '--no-record']).p.story);
  const without = stories(nobody), withName = stories(named);
  assert.ok(!without.includes('letter'), 'a brief that names no one was dealt the letter: ' + without);
  assert.ok(withName.includes('letter'), 'a brief that names its founder never deals the letter: ' + withName);
  assert.equal(planRun(['--page', 'service', '--brief', nobody, '--story', 'letter', '--no-record']).p.story, 'letter', '--story letter still chooses it');
  ok('the story letter is dealt only when the brief names someone to sign it (12 seeds each way); --story letter still chooses it');
}

if (want('lit')) {
  // the lit ground (data-ground) is dealt once and kept: every print of a kept deal and a --story run name the same one
  // (r10 Moss, Harborline: it changed on every print and when the story alone was dealt again)
  const first = planRun(['--page', 'software', '--has', 'ui', '--carry', 'steps', '--seed', 'lit-1']);
  const litOf = (out) => (out.match(/^  grounds +.* Use data-ground="(sand|sky|sage)" on <html>\./m) || [])[1];
  const lits = [litOf(first.out)];
  for (let i = 0; i < 5; i++) lits.push(litOf(planRun(['--page', 'software', '--has', 'ui', '--carry', 'steps', '--seed', 'lit-1'], first.dir).out));
  const other = first.p.story === 'work-path' ? 'problem-turn' : 'work-path';
  const restoried = planRun(['--page', 'software', '--has', 'ui', '--carry', 'steps', '--seed', 'lit-1', '--story', other], first.dir);
  assert.equal(restoried.p.story, other);
  lits.push(litOf(restoried.out));
  assert.ok(lits[0] && lits.every((l) => l === lits[0]), 'the lit ground moved between prints: ' + lits);
  assert.equal(restoried.p.grounds.lit, lits[0], 'plan.json keeps the lit ground with the grounds');
  const place = planRun(['--page', 'place', '--seed', 'lit-2']);
  assert.ok(!place.p.grounds.lit && !/data-ground=/.test(place.out), 'a place page is dealt no lit ground');
  ok('the lit ground is dealt once, kept in plan.json and printed the same on every print and after --story');
}

if (want('grounds')) {
  // a quiet page stands on two grounds at most with the footer's own counted (r10 Harborline: a footer type asked for a
  // third), and a colour turn only where the sections have a second ground (r10 Studio Vale: one ground and a colour turn)
  const FOOT = { 'footer-dark': 'ground-inverse', 'footer-statement': 'ground-lit' };
  const dir = fs.mkdtempSync(path.join(TMP, 'grounds-'));
  let footers = 0, turns = 0;
  for (const kind of ['software', 'service', 'product', 'tech']) for (let i = 0; i < 12; i++) {
    const { p, out } = planRun(['--page', kind, '--sections', String(7 + (i % 3)), '--seed', 'grounds-' + kind + '-' + i, '--no-record', '--redeal'], dir);
    assert.equal(p.temper, 'quiet');
    const all = new Set([...p.grounds.bySection, ...(FOOT[p.footer] ? [FOOT[p.footer]] : [])]);
    assert.ok(all.size <= 2, `${kind}/${i}: ${[...all].join(', ')} with ${p.footer}: three grounds on a quiet page`);
    if (FOOT[p.footer]) { footers++; assert.match(out, new RegExp(`^  grounds +.*The ${p.footer} stands on the (dark|lit) ground`, 'm')); }
    for (const m of p.patterns.motion.filter((x) => x.kind === 'colour-turn')) {
      turns++;
      assert.ok(new Set(p.grounds.bySection).size > 1, `${kind}/${i}: a colour turn on a page whose sections stand on one ground`);
      assert.match(out, new RegExp(`^  move \\d +${m.id} \\(colour-turn\\) on .*: it turns that section to the dealt (tint|dark|brand)`, 'm'));
    }
  }
  assert.ok(footers > 0, 'no footer with a ground of its own in 48 deals');
  const { dealLibrary } = await import('file:///' + path.join(SKILL, 'scripts/library.mjs').split(path.sep).join('/'));
  const { rng } = await import('file:///' + path.join(SKILL, 'scripts/moments.mjs').split(path.sep).join('/'));
  const rows = [{ id: '#belief', family: 'editorial-statement', shows: 'what the studio believes' }, { id: '#close', family: 'closing-action', shows: 'nothing' }];
  const kinds = (second) => Array.from({ length: 20 }, (_, i) => dealLibrary({ kind: 'service', rows, content: {}, rand: rng('turn-' + i), secondGround: second }).motion.map((m) => m.kind)).flat();
  assert.ok(kinds(true).includes('colour-turn'), 'a statement row on two grounds is never dealt a colour turn');
  assert.ok(!kinds(false).includes('colour-turn'), 'a page on one ground was dealt a colour turn');
  ok(`a quiet page keeps two grounds with its footer (${footers} footers with a ground of their own in 48 deals); a colour turn only on two section grounds (${turns} dealt)`);
}

if (want('violet')) {
  // never violet: the gradient's four hues and every colour of a dealt palette stay out of OKLCH 268-332 (r10 Pebble: the
  // dealt gradient held violet; a red or pink accent's spectrum ran through magenta into it)
  const colour = await import('file:///' + path.join(SKILL, 'tools/lib/colour.js').split(path.sep).join('/'));
  const { color } = await import('file:///' + path.join(SKILL, 'assets/effects/fx.js').split(path.sep).join('/'));
  const hue = (c) => colour.oklch(c)[2];
  const violet = (c) => colour.oklch(c)[1] > 0.03 && colour.violetHue(hue(c));
  assert.ok(violet('#8a2be2') && violet('#b474f3') && !violet('#d1150a') && !violet('#3f6a92'), 'the violet band itself');
  for (const accent of ['#d1150a', '#ff488b', '#f74b60', '#cf0a9f', '#f53fd6', '#fe7141', '#3f6a92', '#55795e']) {
    const hues = colour.spectrum(accent, 0.88);
    assert.equal(hues.length, 4);
    assert.ok(!hues.some(violet), accent + ' gives a violet hue: ' + hues.join(', '));
  }
  for (let h = 0; h < 360; h += 7) {
    const a = colour.fromLch(0.62, 0.15, h * Math.PI / 180);
    if (violet(a)) continue;   // a violet accent is never dealt
    assert.ok(!colour.spectrum(a, 0.88).some(violet), 'hue ' + h + ': ' + colour.spectrum(a, 0.88).join(', '));
  }
  const pals = JSON.parse(fs.readFileSync(path.join(SKILL, 'library/palettes.json'), 'utf8'));
  for (const p of pals) assert.ok(!colour.spectrum(p.accent, 0.88).some(violet), p.id + ': its gradient carries violet');
  // the deal: palettes and gradients printed by start.mjs plan on pages that take a show gradient
  let gradients = 0;
  for (let i = 0; i < 16; i++) {
    const { p } = planRun(['--page', i % 2 ? 'software' : 'tech', '--has', 'ui', '--seed', 'violet-' + i, '--no-record']);
    const pal = pals.find((x) => x.id === p.palette);
    assert.ok(pal && ![pal.bg, pal.surface, pal.ink, pal.muted, pal.accent, ...(pal.fields || []).flatMap((f) => [f.bg, f.ink])].filter(Boolean).some((c) => { const [, C, H] = color.lch(c); return C > 0.03 && H >= 268 && H <= 332; }), 'a violet colour in the dealt palette ' + p.palette);
    if (p.gradient?.hues) { gradients++; assert.ok(!p.gradient.hues.some(violet), 'the dealt gradient ' + p.gradient.hues.join(', ')); }
  }
  assert.ok(gradients > 0, 'no show gradient in 16 deals');
  ok(`never violet: the gradient spectrum of every accent and every palette, and ${gradients} dealt gradients, stay out of OKLCH 268-332`);
}

if (want('palette-ink')) {
  // the palette script never prints #000 (references/system.md: one near-black ink, never #000; r10 Harborline): a light
  // accent's label is the scheme's own near-black
  const black = /#000(?:000)?\b/i;
  let dark = 0;
  for (const brand of ['#f2b84b', '#e9e4d8', '#9fd3c7', '#3f6a92']) for (const preset of ['light', 'dark']) for (const temperature of ['true', 'brand']) for (const format of ['css', 'json']) {
    const r = node([path.join(SKILL, 'tools/palette.mjs'), '--brand', brand, '--preset', preset, '--temperature', temperature, '--format', format]);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!black.test(r.stdout), `palette.mjs --brand ${brand} --preset ${preset} --temperature ${temperature} --format ${format} prints #000: ${r.stdout.match(/.*#000.*/)?.[0]}`);
    const label = r.stdout.match(/--p-accent-ink: (#[0-9a-f]{6})/i)?.[1];
    if (label && label !== '#ffffff') dark++;
  }
  assert.ok(dark > 0, 'no light accent took a dark label');
  const css = node([path.join(SKILL, 'scripts/start.mjs'), 'css', '--page', 'software', '--brand', '#f2b84b', '--type', JSON.parse(fs.readFileSync(path.join(SKILL, 'library/type.json'), 'utf8')).find((t) => (t.kinds || {}).software > 0).id, '--history', path.join(TMP, 'palette-ink-history.json')]);
  assert.equal(css.status, 0, css.stderr);
  assert.ok(!black.test(css.stdout.slice(css.stdout.indexOf(':root'))), 'start.mjs css --brand prints #000: ' + css.stdout.match(/.*#000.*/)?.[0]);
  ok(`the palette script prints no #000: ${dark} light accents take the scheme's near-black label`);
}

if (want('art')) {
  // --has art is files the client supplied, never a style the brief names (r10 Moss: "pixel-art" counted as client art)
  const artLine = (brief, page = 'gaming') => (planRun(['--page', page, '--has', 'art', '--brief', brief, '--no-record']).out.match(/^  art +(.*)$/m) || [])[1] || '';
  for (const brief of ['Moss & Ember, a cosy pixel-art farming game on Steam.', 'A puzzle game in a line art style.', 'A fishing game with 16-bit art and chiptune music.', 'Drawn in a watercolour style, a slow game about tides.']) {
    const l = artLine(brief);
    assert.match(l, /^left out: --has art is the client's own artwork in hand, and the brief names none\. Art means files the client supplied, never a style the brief names/, brief + ': ' + l);
  }
  for (const brief of ['Moss & Ember, a cosy pixel-art farming game; the studio supplies its sprites and key art.', 'A farming game. Key art and a sprite sheet are attached.', 'The client provides its pixel-art illustrations of every crop.']) {
    assert.match(artLine(brief), /^the client's own artwork, named in the brief as supplied files/, brief);
  }
  assert.match(artLine('A habit app; the client supplies its illustrations of the pebble mascot', 'software'), /^the client's own artwork/);
  assert.match(fs.readFileSync(path.join(SKILL, 'SKILL.md'), 'utf8'), /files the client supplied, never a style the brief names/);
  ok('--has art holds only for art the brief says the client supplies; a style it names (pixel art, line art, 16-bit art) is left out, and the plan and SKILL.md say so');
}

if (!browser) { console.log('(--no-browser: the browser checks were not run)'); process.exit(0); }

// ---------------------------------------------------------------- the browser checks, both ways
if (want('pass')) {
  const f = await rules('good', page());
  assert.deepEqual(f, [], 'the page that keeps every rule: ' + show(f));
  ok('a page that keeps every rule passes heading-lines, too-much-text, cramped, picture-mix and motion-missing');
}
if (want('heading-lines')) {
  const f = await rules('heads', page({ h2: 'Every kitchen we build here in the workshop starts with a long visit to your own home', h1: 'Kitchens', hero: null, noPin: true, css: '.x{}' }), ['--no-motion']);
  const H = of(f, 'heading-lines');
  assert.equal(H.length, 1, 'one finding for the long h2: ' + show(f));
  assert.match(H[0].msg, /runs to \d lines at 1440px \(2 at most\)/);
  assert.match(H[0].msg, /1024px/); assert.match(H[0].msg, /390px \(3 at most\)/);
  assert.match(H[0].fix, /cut it to \d+ words or fewer \(it has 17\), or widen the heading box/);
  const narrow = await rules('heads-narrow', page({ h1w: '9ch', noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  assert.ok(of(narrow, 'heading-lines').some((x) => /the h1 "Kitchens built in oak for homes in Leeds" runs to [34] lines at 1440px/.test(x.msg) && /max-width/.test(x.msg)), 'a box too narrow for 8 words: ' + show(narrow));
  ok('heading-lines: a 17-word h2 FAILs at 1440, 1024, 768 and 390 in one finding; an 8-word h1 in a 9ch box FAILs and names the box');
}
if (want('too-much-text')) {
  const faq = `<details><summary>Do you fit outside Leeds?</summary><p>${WORDS(120)}</p></details>`;
  const menu = `<dl data-list>${Array.from({ length: 10 }, (_, i) => `<dt>Oak door ${i}</dt><dd>${WORDS(8)}</dd>`).join('')}</dl><table><tr><td>${WORDS(60)}</td></tr></table><form><label>Your name and the town you live in</label><input></form>`;
  const pass = await rules('text-lists', page({ extra: faq + menu, noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  assert.equal(of(pass, 'too-much-text').length, 0, 'FAQ answers, a [data-list], a table and a form are no running text: ' + show(pass));
  const f = await rules('text-wall', page({ story: `<p>${WORDS(45)}</p><p>${WORDS(30)}</p>`, lead2: WORDS(26), heroLead: WORDS(30), noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  const T = of(f, 'too-much-text');
  assert.ok(T.some((x) => /#story "How a kitchen is made" holds 75 running words \(60 a section at most\)/.test(x.msg) && /cut "oak oak/.test(x.fix) && /45 words/.test(x.fix)), 'the section, its count and the paragraph to cut first: ' + show(T));
  assert.ok(T.some((x) => /a paragraph of 45 words in #story/.test(x.msg)), 'the paragraph over 40');
  assert.ok(T.some((x) => /a lead of 26 words in #work/.test(x.msg)), 'the lead over 22');
  assert.ok(T.some((x) => /the hero .* holds 3\d words/.test(x.msg)), 'the hero over 32: ' + show(T));
  const big = await rules('text-page', page({ noPin: true, more: Array.from({ length: 13 }, (_, i) => `<section id="s${i}"><div class="wrap"><h2>Part ${i}</h2><p>${WORDS(38)}</p><p>${WORDS(20)}</p></div></section>`).join('') }), ['--no-motion', '--rules-widths', '1440']);
  assert.ok(of(big, 'too-much-text').some((x) => /the page holds \d+ running words \(650 at most/.test(x.msg)), 'the page over 650: ' + show(big));
  const soft = await rules('text-software', page({ type: 'software', noPin: true, more: Array.from({ length: 13 }, (_, i) => `<section id="s${i}"><div class="wrap"><h2>Part ${i}</h2><p>${WORDS(38)}</p><p>${WORDS(20)}</p></div></section>`).join('') }), ['--no-motion', '--rules-widths', '1440']);
  assert.ok(!of(soft, 'too-much-text').some((x) => /the page holds/.test(x.msg)), 'a software page may hold 800: ' + show(soft));
  ok('too-much-text: a section over 60, a paragraph over 40, a lead over 22, a hero over 32 and a page over 650 FAIL; lists, tables, forms and FAQ answers do not count');
}
if (want('cramped')) {
  const f = await rules('tight', page({ pad: 48, padPhone: 32, head: 12, gap: 8, edge: 6, noPin: true }), ['--no-motion', '--rules-widths', '1440,390']);
  const C = of(f, 'cramped');
  assert.ok(C.some((x) => /#work "Three kitchens from this year" is padded top 4\dpx and bottom 4\dpx from its content at 1440px \(104 at least; on one ground with its neighbours: 9\dpx above and 9\dpx below between the contents, 208 at least\)/.test(x.msg) && /at 390px \(64 at least/.test(x.msg)), 'the padding at both widths in one finding: ' + show(C));
  assert.ok(C.some((x) => /the heading block sits 12px above .* at 1440px \(40 at least\)/.test(x.msg)), 'the heading block to its cards: ' + show(C));
  assert.ok(C.some((x) => /cards in one row of #work .* stand 8px apart at 1440px/.test(x.msg)), 'the card gap');
  assert.ok(C.some((x) => /#story h2 "How a kitchen is made" sits 6px from the edge of #story img\.pic/.test(x.msg)), 'text against a picture: ' + show(C));
  const card = await rules('card-pic', page({ cardPic: 4, noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  assert.ok(of(card, 'cramped').some((x) => /#work h3 "Kitchen 1" sits 4px from the edge of #work img\.pic/.test(x.msg)), 'a card title 4px under its picture: ' + show(card));
  const compact = await rules('compact', page({ pad: 48, noPin: true, css: 'main>section.section--compact{padding:48px 0}' }).replace('<section id="work">', '<section id="work" class="section--compact">'), ['--no-motion', '--rules-widths', '1440']);
  assert.ok(!of(compact, 'cramped').some((x) => /#work .* is padded/.test(x.msg)), '.section--compact is left alone: ' + show(compact));
  ok('cramped: section padding, the heading block, the card gap and text against a picture FAIL, measured from boxes; .section--compact passes');
}
if (want('picture-mix')) {
  const blob = `<svg viewBox="0 0 300 300" width="300" height="300" style="display:block"><path d="M40 200 C80 80 220 80 260 200 Z" fill="#c8a978"/><circle cx="110" cy="150" r="30" fill="#7a5c3a"/><circle cx="190" cy="150" r="30" fill="#7a5c3a"/><ellipse cx="150" cy="230" rx="60" ry="20" fill="#3d2b1f"/><path d="M60 260 L240 260" stroke="#222" stroke-width="4"/></svg>`;
  const chart = `<svg viewBox="0 0 400 260" width="400" height="260" style="display:block"><line x1="40" y1="220" x2="380" y2="220" stroke="#222"/><line x1="40" y1="20" x2="40" y2="220" stroke="#222"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${60 + i * 60}" y="${200 - i * 30}" width="40" height="${20 + i * 30}" fill="#7a5c3a"/><text x="${70 + i * 60}" y="240" font-size="12">${2020 + i}</text>`).join('')}</svg>`;
  const pass = await rules('mix-chart', page({ extra: `<div style="margin-top:40px">${chart}</div>`, noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  assert.equal(of(pass, 'picture-mix').length, 0, 'a chart beside photographs: ' + show(pass));
  const f = await rules('mix-blob', page({ extra: `<div style="margin-top:40px">${blob}</div>`, noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  const M = of(f, 'picture-mix');
  assert.equal(M.length, 1, 'a drawn picture beside photographs: ' + show(f));
  assert.match(M[0].msg, /photographs \(\d+, like .*photo-\d+\.jpg\) and drawn illustrations \(1, like #visit svg/);
  assert.match(M[0].fix, /choose one picture language/);
  const marked = await rules('mix-marked', page({ extra: `<div data-drawn style="width:200px;height:200px;background:#c8a978"></div>`, noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  assert.equal(of(marked, 'picture-mix').length, 1, 'data-drawn counts whatever it is: ' + show(marked));
  ok('picture-mix: a drawn svg or a data-drawn picture beside photographs FAILs, naming both; a chart does not count');
}
if (want('motion-missing')) {
  const f = await rules('still', page({ still: true, noHover: true, noPin: true }), ['--no-rules']);
  const M = of(f, 'motion-missing');
  for (const re of [/the hero moves nothing in its first 1\.5 s/, /0 of \d content sections reveal/, /no scroll-driven moment/, /buttons? of \d+ ha(s|ve) no hover transition/, /cards? of \d+ ha(s|ve) no hover transition/])
    assert.ok(M.some((x) => re.test(x.msg)), re + ': ' + show(M));
  assert.ok(M.every((x) => /references\/motion\.md, assets\/sections\//.test(x.fix)), 'each points to motion.md and the sections');
  const one = await rules('one-moment', page({ noPin: true }), ['--no-rules']);
  assert.ok(of(one, 'motion-missing').some((x) => /one scroll-driven moment/.test(x.msg)) && of(one, 'motion-missing').length === 1, 'the parallax alone is one moment: ' + show(one));
  const reduced = await rules('reduced', page({ badReduced: true }), ['--no-rules']);
  assert.ok(of(reduced, 'motion-missing').some((x) => /under reduced motion \d+ parts? stays? hidden/.test(x.msg)), 'reveals left at opacity 0 under reduced motion: ' + show(reduced));
  const gated = await rules('ua-gated', page({ uaGate: true }), ['--no-rules']);
  assert.deepEqual(of(gated, 'motion-missing'), [], 'motion that keeps still for HeadlessChrome is measured as a visitor sees it: ' + show(gated));
  ok('motion-missing: a static page FAILs the entrance, the reveals, the moments and the hovers; one moment is not two; reduced motion must end visible; a runtime that keeps still for a headless browser is measured as a visitor sees it');
}
console.log('round-10: all checks passed');
