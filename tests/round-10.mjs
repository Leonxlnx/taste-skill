#!/usr/bin/env node
// The owner's rules (5 Dec: headlines past two lines, walls of text, tight sections, static pages, photographs beside
// drawn pictures), each check both ways: a fixture that passes and one that fails.
//   heading-lines, too-much-text, cramped, picture-mix, motion-missing (consistency.mjs, scripts/rule-checks.mjs) and
//   copy-lint's heading words and word budgets on .taste-skill/copy.md; the old motion checks relaxed to the contract.
//   node tests/round-10.mjs [--no-browser] [--only <group>]   (scratch in $TASTE_SKILL_TMP when set, else the OS temp
//   folder; the browser part runs consistency.mjs on fixture pages, one headless Chrome at a time)
process.env.TASTE_SKILL_PLAN ||= 'verbose';   // (clean-1 item 4: the plan prints the short form by default; these checks read the long one)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCheck, runCheckSync } from './run-check.mjs';
// the machine's recent deals (assets/layout/recent.mjs, on by default) stay out of this test's draws unless it names a file
process.env.TASTE_SKILL_RECENT ||= 'off';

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
@media (max-width:600px){main>section{padding:${o.padPhone ?? 80}px 0}.wrap{padding:0 20px}h1{font-size:clamp(28px,8vw,40px)}h2{font-size:32px}.cards,.split{grid-template-columns:1fr}.head{margin-bottom:40px}}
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
  const hero = o.hero || `<section class="hero"><div class="wrap"><h1 class="e">${o.h1 || 'Oak kitchens built for homes in Leeds'}</h1><p class="lead e">${o.heroLead || 'Made to measure in our workshop, fitted in four weeks.'}</p><a class="btn e" href="#visit">Book a visit</a><img class="pic e" src="assets/layout/img/photo-1068.jpg" alt="An oak kitchen" style="margin-top:40px"></div></section>`;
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
  const html = (h2) => `<!doctype html><html lang="en"><head><title>Larch &amp; Co: oak kitchens for homes in Leeds</title></head><body><main><section><h1>Oak kitchens built for homes in Leeds</h1></section><section><h2>${h2}</h2><p>Oak fronts and stone tops.</p></section></main></body></html>`;
  const notes = (draft) => `# Copy notes: Larch & Co\n\n## Fact sheet\nWhat it is: oak kitchens.\n\n## Voice card\nRegister: plain.\n\n## Draft\n${draft}\n\n## Client must supply\n- nothing\n`;
  const id = (rep, k) => rep.findings.filter((f) => f.id === k);
  const short = copyLint('heads-short', html('Three kitchens from this year'), notes('H1: Oak kitchens built for homes in Leeds\nLead: Made to measure, fitted in four weeks.\nH2: Three kitchens from this year\nBody: Oak fronts and stone tops.'));
  assert.equal(id(short.page, 'copy-heading-words').length, 0, 'a 7-word h1 and a 5-word h2: ' + JSON.stringify(short.page.findings.map((f) => f.id)));
  assert.equal(id(short.notes, 'copy-budget').length, 0, 'a short draft: ' + JSON.stringify(id(short.notes, 'copy-budget')));
  const nine = copyLint('heads-nine', html('Every kitchen we build starts with a visit to your home'), notes('H2: Every kitchen we build starts with a visit to your home'));
  assert.deepEqual(id(nine.page, 'copy-heading-words').map((f) => f.sev), ['WARN'], 'an 11-word h2 WARNs: ' + JSON.stringify(nine.page.findings.map((f) => f.id + ' ' + f.sev)));
  const long = copyLint('heads-long', html('Every single kitchen that we build in the workshop starts with a long visit to your home'), notes('H1: Oak kitchens built for homes in Leeds\nH2: Every single kitchen that we build in the workshop starts with a long visit to your home'));
  assert.deepEqual(id(long.page, 'copy-heading-words').map((f) => f.sev), ['FAIL'], 'a 17-word h2 FAILs');
  assert.match(id(long.page, 'copy-heading-words')[0].msg, /17 words/);
  assert.deepEqual(id(long.notes, 'copy-heading-words').map((f) => f.sev), ['FAIL'], 'the draft\'s h2 too');
  ok('copy-lint: an h1 or h2 over 7 words WARNs, over 11 FAILs, on the page and in the draft (clean-1 item 6: headlines of 2 to 7 words)');
  const wall = notes(['H1: Oak kitchens built for homes in Leeds', 'Lead: ' + WORDS(26), 'H2: How a kitchen is made', 'Body: ' + WORDS(45), 'Body: ' + WORDS(30), 'H2: Visit the workshop', 'Body: Open Monday to Friday.'].join('\n'));
  const W = copyLint('budget-wall', html('How a kitchen is made'), wall);
  const B = id(W.notes, 'copy-budget');
  assert.ok(B.some((f) => f.sev === 'FAIL' && /"How a kitchen is made" holds 75 running words \(40 beside its heading/.test(f.msg)), 'a 75-word section: ' + JSON.stringify(B.map((f) => f.msg)));
  assert.ok(B.some((f) => /paragraph of 45 words/.test(f.msg)), 'a 45-word paragraph');
  assert.ok(B.some((f) => /lead of 26 words/.test(f.msg)), 'a 26-word lead');
  assert.ok(B.some((f) => /the hero ".*" holds 33 words/.test(f.msg)), 'a 33-word hero');
  assert.ok(!id(W.page, 'copy-budget').length, 'the page itself is measured by the browser (too-much-text), not by copy-lint');
  const page800 = notes(Array.from({ length: 14 }, (_, i) => `H2: Section ${i + 1}\nBody: ${WORDS(50)}`).join('\n'));
  assert.ok(id(copyLint('budget-page', html('x'), page800).notes, 'copy-budget').some((f) => /700 running words \(650/.test(f.msg)), 'the page budget');
  ok('copy-lint: the draft in copy.md keeps the budgets (section 40 beside its heading, paragraph 40, lead 18, hero 32, page 650)');
  // clean-1 item 6: a 20-word lead FAILs at 18; neighbouring headings that share a noun WARN
  const L20 = copyLint('budget-lead', html('How a kitchen is made'), notes(['H1: Oak kitchens built for homes in Leeds', 'Lead: ' + WORDS(10), 'H2: How a kitchen is made', 'Lead: ' + WORDS(20)].join(String.fromCharCode(10))));
  assert.ok(id(L20.notes, 'copy-budget').some((f) => /lead of 20 words.*\(18 at most\)/.test(f.msg)), 'a 20-word lead: ' + JSON.stringify(id(L20.notes, 'copy-budget').map((f) => f.msg)));
  const two = '<!doctype html><html lang="en"><head><title>Larch &amp; Co: oak kitchens for homes in Leeds</title></head><body><main><section><h1>Oak kitchens built for homes in Leeds</h1></section><section><h2>Three kitchens from this year</h2><p>Oak fronts.</p></section><section><h2>Small kitchens for city flats</h2><p>Stone tops.</p></section></main></body></html>';
  const E2 = copyLint('heads-neighbours', two, notes('H1: Oak kitchens built for homes in Leeds'));
  assert.ok(id(E2.page, 'copy-heading-echo').some((f) => f.sev === 'WARN' && /kitchens/.test(JSON.stringify(f))), 'neighbouring headings sharing "kitchens" WARN: ' + JSON.stringify(E2.page.findings.map((f) => f.id)));
  ok('copy-lint: a 20-word lead FAILs (18 at most); neighbouring headings that share a noun WARN copy-heading-echo');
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

  const site = path.join(TMP, 'built-site'), about = path.join(site, 'about', 'index.html');
  fs.mkdirSync(path.join(site, 'css'), { recursive: true });
  fs.mkdirSync(path.dirname(about));
  fs.writeFileSync(path.join(site, 'css', 'site.css'), '.panel{transition:all .3s ease-out}');
  const html = '<!doctype html><link rel="stylesheet" href="/css/site.css"><h1>Hours</h1>';
  fs.writeFileSync(path.join(site, 'index.html'), html);
  fs.writeFileSync(about, html);
  const linked = (...args) => JSON.parse(node([path.join(SKILL, 'scripts/motion-lint.mjs'), ...args, '--json']).stdout).files[0].findings.map((x) => x.id);
  assert.ok(linked(path.join(site, 'index.html')).includes('motion-transition-all'), 'a /css/site.css link is read from the page\'s folder');
  assert.ok(linked(about, '--root', site).includes('motion-transition-all'), 'a /css/site.css link is read from --root');
  ok('motion-lint: a stylesheet linked from the site root is read');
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
  // (clean-4 item 5: the lit ground of the UI frames only, never a section's ground)
  const litOf = (out) => (out.match(/^  grounds +.* Use data-ground="(sand|sky|sage)" on <html>: the lit ground of the UI frames/m) || [])[1];
  const lits = [litOf(first.out)];
  for (let i = 0; i < 5; i++) lits.push(litOf(planRun(['--page', 'software', '--has', 'ui', '--carry', 'steps', '--seed', 'lit-1'], first.dir).out));
  const other = first.p.story === 'work-path' ? 'problem-turn' : 'work-path';
  const restoried = planRun(['--page', 'software', '--has', 'ui', '--carry', 'steps', '--seed', 'lit-1', '--story', other], first.dir);
  assert.equal(restoried.p.story, other);
  lits.push(litOf(restoried.out));
  assert.ok(lits[0] && lits.every((l) => l === lits[0]), 'the lit ground moved between prints: ' + lits);
  assert.equal(restoried.p.grounds.lit, lits[0], 'plan.json keeps the lit ground with the grounds');
  const place = planRun(['--page', 'place', '--seed', 'lit-2']);
  // (the lit ground on <html>, not the scenes' data-ground="<token>" line the long plan prints for every page, which
  // mixes the page ground between neighbours)
  assert.ok(!place.p.grounds.lit && !/data-ground="(?:sand|sky|sage)" on <html>/.test(place.out), 'a place page is dealt no lit ground');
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
    // (clean-4 item 5: the footer-statement's slab takes the close's dealt ground, never a lit ground of its own)
    if (FOOT[p.footer]) { footers++; assert.match(out, new RegExp(`^  grounds +.*The ${p.footer} stands on the (dark ground|close’s dealt ground \\(.+? --p-[a-z-]+\\): the closing slab takes that ground)`, 'm')); }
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
  assert.match(fs.readFileSync(path.join(SKILL, 'references/kit.md'), 'utf8'), /files the client supplied, never a style the brief names/);
  ok('--has art holds only for art the brief says the client supplies; a style it names (pixel art, line art, 16-bit art) is left out, and the plan and references/kit.md say so');
}

// ---------------------------------------------------------------- weights 400 and 500 in the kit (fix-16b, item 5)
// r10 Lumen: the plan card's price (ui/cards.css) was set at weight 600, which layout-v4.md bans for text (400 and 500;
// 600 only for the nav mark's initial tile). The kit's page CSS (cards, sections, own sections) sets no text at 600
if (want('weights')) {
  const heavy = (css) => [...css.matchAll(/font(?:-weight)?\s*:\s*(?:600|700|800)\b/g)].length;
  assert.equal(heavy('.plan__price { font: 600 44px/1 var(--font-display); } .x { font-weight: 600; }'), 2, 'the scan finds a 600');
  assert.equal(heavy('.plan__price { font: var(--display-weight, 500) 44px/1 var(--font-display); }'), 0);
  const styles = (f) => { const t = fs.readFileSync(f, 'utf8'); return f.endsWith('.css') ? t : [...t.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n'); };
  const files = [path.join(SKILL, 'assets/ui/cards.css'), ...['sections', 'own'].flatMap((d) => fs.readdirSync(path.join(SKILL, 'assets', d)).filter((f) => f.endsWith('.html')).map((f) => path.join(SKILL, 'assets', d, f)))];
  // a product window's own UI (.ui, a panel's title, a file chip, an app's side bar) and stand-in wordmarks keep the
  // weights of the product and the logo they draw. A stand-in wordmark is a numbered class, as kit-sections.mjs reads
  // it (WORDMARK): the marquee's .n1 to .n3, a logo wall's .w2, a client's masthead .m5 (each one firm's name as its logo)
  const page = (css) => css.replace(/[^{}]*(?:\.ui\b|\.panel h4|\.file\b|\.[nwm]\d\b|\.app__side)[^{}]*\{[^}]*\}/g, '');
  assert.equal(heavy(page('& .w2 { font-weight: 800; } & .m1 { font-weight: 600; }')), 0, 'a numbered stand-in wordmark keeps its weight');
  assert.equal(heavy(page('& .who b { font-weight: 600; }')), 1, 'a name on a quote card does not');
  const bad = files.filter((f) => heavy(page(styles(f)))).map((f) => path.relative(SKILL, f));
  assert.deepEqual(bad, [], 'kit CSS with text at 600 or more');
  ok('the kit\'s cards, sections and own sections set text at 400 or 500 (a scan that finds a 600)');
}

// ---------------------------------------------------------------- drawn stand-ins in the references (fix-16b, item 6)
// r10 Ostra and Kestrel: house rule 6 forbids a drawn object as a stand-in, yet sections.md, photos.md and
// sections-library.md told the builder to draw an unphotographed product. They now name a stand-in photograph of the
// right kind of product, its UI or its specifications in type; a drawing only on a drawn page
if (want('drawn-stand-in')) {
  const DRAW = /\bdraw (?:the|its) (?:product|object|known shape)\b|\bdraw the object itself\b|\bdraw the product or its (?:world|output)\b|beside a (?:dimension )?drawing\b|recolours the drawing/i;
  assert.ok(DRAW.test('If there is no product picture, draw the product or its output to craft.md'), 'the scan finds the old line');
  assert.ok(DRAW.test('When a physical product lacks a photograph, draw the object itself in the hero'), 'and the other');
  for (const f of ['sections.md', 'photos.md', 'sections-library.md']) {
    const t = fs.readFileSync(path.join(SKILL, 'references', f), 'utf8');
    const hit = t.split('\n').filter((l) => DRAW.test(l) && !/drawn page/.test(l));
    assert.deepEqual(hit.map((l) => l.slice(0, 90)), [], f + ' tells the builder to draw the product outside a drawn page');
  }
  const sec = fs.readFileSync(path.join(SKILL, 'references/sections.md'), 'utf8');
  assert.match(sec, /stand-in photograph of the right kind of product, unbranded \(linen bedding for a linen shop/);
  ok('sections.md, photos.md and sections-library.md show an unphotographed product as a stand-in photograph of its kind, its UI or its specifications, never drawn (a drawing only on a drawn page)');
}

// ---------------------------------------------------------------- craft pairs off the test briefs (fix-16b, item 7)
// r10 Moss and Pebble found their own briefs in the craft pairs (the mushroom-knight game, the stone mascot for a habit
// tracker). A pair reworked onto another subject of its kind names none of the test brief's subject; the gallery copy
// (assets/craft/index.html) says the same as the pair file
if (want('craft-subjects')) {
  const SUBJECT = {
    'game-hero': /mushroom|knight|moss\s*(&|&amp;|and)\s*ember|MOSS &amp;|sunken forest|roguelike/i,
    mascot: /\bflint\b|\bstone\b|habit/i,
    'floor-plan': /canal|grachten/i,
    'type-hero': /planner|utrecht|three priorities|matching app/i,
    'photo-hero': /guesthouse/i, 'photo-fact': /guesthouse/i,
    'photo-stand-in': /interior (studio|design)/i,
    'proof-row': /port logistics|quaylink|vessel|berth/i,
    section: /port logistics|truck|vessel|berth|\bquay\b/i,
    'photo-menu': /café|cardamom/i, 'photo-set': /café|vierlande/i, camera: /thermal|germanium|°C|LWIR/i, callout: /thermal|germanium|°C|LWIR|256 × 192/i, icons: /habit|streak/i, 'route-map': /bakery/i, 'data-picture': /habit|stretch|streak/i, pricing: /error|deploy|storefront|checkout-api|tracewell|\bevents?\b/i, 'phone-app': /habit|stretch|read ten|call home|lights out|\bflint\b/i,
    // craft-2: the last eight (a pair's own id is left out of its pattern: "bun-rope" and "quay-box" are ids of the drawing)
    bun: /cardamom|kardemumma|pearl sugar|bakery/i, 'shop-front': /caf[eé]|bakery|\bbuns?\b|kaffe|bullar|\bbaker\b/i, quote: /electrician|thermal|breaker|°C|256 × 192/i,
    'dark-hero': /error|deploy|tracewell|checkout|storefront|dev teams/i, 'product-window': /error|deploy|tracewell|checkout|storefront|slow request/i,
    'feature-grid': /habit|pebble|streak|\bflint\b|stretch/i, 'iso-object': /drone|warehouse|pallet|\brack/i, quay: /container|\bship\b|berth|port logistics|docker|\bhull\b|crane/i,
  };
  assert.ok(SUBJECT['game-hero'].test('A pixel-art roguelike about a tiny mushroom knight') && SUBJECT.mascot.test('Flint, the stone that keeps a habit tracker company'), 'the scan finds the old subjects');
  const gallery = fs.readFileSync(path.join(SKILL, 'assets/craft/index.html'), 'utf8');
  const article = (html, id) => { const a = html.indexOf(`<article class="craft-pair" data-pair="${id}"`); return html.slice(a, html.indexOf('</article>', a)); };
  for (const [id, re] of Object.entries(SUBJECT)) {
    const own = article(fs.readFileSync(path.join(SKILL, 'assets/craft/pairs', id + '.html'), 'utf8'), id).replaceAll('../../', '../'), copy = article(gallery, id);
    assert.ok(own.length > 500 && !re.test(own.replace(/<path[^>]*>/g, '')), id + ' still names a test brief\'s subject');
    assert.equal(copy.replace(/\s+/g, ' '), own.replace(/\s+/g, ' ').replace('<h1>', '<h2>').replace('</h1>', '</h2>'), id + ': the gallery copy differs from the pair file');
  }
  ok('the reworked craft pairs (' + Object.keys(SUBJECT).join(', ') + ') name none of their test brief\'s subject, and the gallery says the same');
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
  // (it read 3 or 4 lines when written; the kit's stylesheet now sets it on 5 in the same 9ch box: the FAIL naming the box is what counts)
  assert.ok(of(narrow, 'heading-lines').some((x) => /the h1 "Oak kitchens built for homes in Leeds" runs to [3-9] lines at 1440px/.test(x.msg) && /max-width/.test(x.msg)), 'a box too narrow for 8 words: ' + show(narrow));
  ok('heading-lines: a 17-word h2 FAILs at 1440, 1024, 768 and 390 in one finding; an 8-word h1 in a 9ch box FAILs and names the box');
}
if (want('too-much-text')) {
  const faq = `<details><summary>Do you fit outside Leeds?</summary><p>${WORDS(120)}</p></details>`;
  const menu = `<dl data-list>${Array.from({ length: 10 }, (_, i) => `<dt>Oak door ${i}</dt><dd>${WORDS(8)}</dd>`).join('')}</dl><table><tr><td>${WORDS(60)}</td></tr></table><form><label>Your name and the town you live in</label><input></form>`;
  const pass = await rules('text-lists', page({ extra: faq + menu, noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  assert.equal(of(pass, 'too-much-text').length, 0, 'FAQ answers, a [data-list], a table and a form are no running text: ' + show(pass));
  const f = await rules('text-wall', page({ story: `<p>${WORDS(45)}</p><p>${WORDS(30)}</p>`, lead2: WORDS(26), heroLead: WORDS(30), noPin: true }), ['--no-motion', '--rules-widths', '1440']);
  const T = of(f, 'too-much-text');
  // (clean-1 item 6: a section holds 40 running words beside its heading, a lead 18; they were 60 and 22)
  assert.ok(T.some((x) => /#story "How a kitchen is made" holds 75 running words \(40 beside its heading at most\)/.test(x.msg) && /cut "oak oak/.test(x.fix) && /45 words/.test(x.fix)), 'the section, its count and the paragraph to cut first: ' + show(T));
  assert.ok(T.some((x) => /a paragraph of 45 words in #story/.test(x.msg)), 'the paragraph over 40');
  assert.ok(T.some((x) => /a lead of 26 words in #work/.test(x.msg)), 'the lead over 18');
  assert.ok(T.some((x) => /the hero .* holds 3\d words/.test(x.msg)), 'the hero over 32: ' + show(T));
  const big = await rules('text-page', page({ noPin: true, more: Array.from({ length: 13 }, (_, i) => `<section id="s${i}"><div class="wrap"><h2>Part ${i}</h2><p>${WORDS(38)}</p><p>${WORDS(20)}</p></div></section>`).join('') }), ['--no-motion', '--rules-widths', '1440']);
  assert.ok(of(big, 'too-much-text').some((x) => /the page holds \d+ running words \(650 at most/.test(x.msg)), 'the page over 650: ' + show(big));
  const soft = await rules('text-software', page({ type: 'software', noPin: true, more: Array.from({ length: 13 }, (_, i) => `<section id="s${i}"><div class="wrap"><h2>Part ${i}</h2><p>${WORDS(38)}</p><p>${WORDS(20)}</p></div></section>`).join('') }), ['--no-motion', '--rules-widths', '1440']);
  assert.ok(!of(soft, 'too-much-text').some((x) => /the page holds/.test(x.msg)), 'a software page may hold 800: ' + show(soft));
  ok('too-much-text: a section over 40, a paragraph over 40, a lead over 18, a hero over 32 and a page over 650 FAIL; lists, tables, forms and FAQ answers do not count');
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
  // one scroll moment at a visible range is enough (93 studied sites: 28 have a second); the big moment is motion-big's
  assert.deepEqual(of(one, 'motion-missing'), [], 'the parallax alone is one moment, and one is enough: ' + show(one));
  const reduced = await rules('reduced', page({ badReduced: true }), ['--no-rules']);
  assert.ok(of(reduced, 'motion-missing').some((x) => /under reduced motion \d+ parts? stays? hidden/.test(x.msg)), 'reveals left at opacity 0 under reduced motion: ' + show(reduced));
  const gated = await rules('ua-gated', page({ uaGate: true }), ['--no-rules']);
  assert.deepEqual(of(gated, 'motion-missing'), [], 'motion that keeps still for HeadlessChrome is measured as a visitor sees it: ' + show(gated));
  ok('motion-missing: a static page FAILs the entrance, the reveals, the moments and the hovers; one moment at a visible range is enough; reduced motion must end visible; a runtime that keeps still for a headless browser is measured as a visitor sees it');
}
// one page in the skill's own headless Chrome (lib/browser.mjs, a fresh profile under the given one, removed at close),
// served from the scratch folder (lib/serve.mjs); fn gets ev(expression)
async function inPage(name, html, fn, { width = 1440, height = 900 } = {}) {
  const lib = (f) => import(new URL('../skills/taste-skill/scripts/' + f, import.meta.url).href);
  const { startChrome, CPU_GL } = await lib('lib/browser.mjs');
  const { serveFolder } = await lib('lib/serve.mjs');
  const file = path.join(TMP, name + '.html');
  fs.writeFileSync(file, html);
  const srv = await serveFolder(TMP, { from: 5510, to: 5529 });
  const b = startChrome({ base: profile, args: ['--disable-extensions', '--hide-scrollbars', '--mute-audio', ...CPU_GL, `--window-size=${width},${height}`] });
  try {
    await b.ready;
    const { targetId } = await b.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await b.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => b.call(m, p, sessionId, 60000);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    const ev = async (expression) => { const r = await S('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await S('Page.navigate', { url: srv.url(file) });
    for (let i = 0; i < 50; i++) { await new Promise((r) => setTimeout(r, 200)); if (await ev('document.readyState === "complete"')) break; }
    return await fn({ ev, S });
  } finally { await b.close(); await srv.close(); }
}

// ---------------------------------------------------------------- fix-16b item 1: the one display figure
// r10 Fika (a 216px bun count in the signature section over a 64px h1) and Haus Alma (figures over 44px place h2s):
// heading-scale FAILed the one display numeral compose.md allows. One figure marked as the kit marks a figure
// (data-reveal="count", data-m-count, .t-stat) or set in the signature section, never a heading, may leave the scale;
// a second one, or an unmarked one, still FAILs. And a place page's h2 is the kit's 56px at 1440, 32 at 390
if (want('figure')) {
  const scale = async (name, body) => {
    const file = path.join(TMP, name + '.html');
    fs.writeFileSync(file, `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fika: buns and coffee on Rosengatan</title><link rel="stylesheet" href="assets/system.css"></head><body><main>
<section class="section" id="intro"><div class="wrap"><h1>Cardamom buns and coffee on Rosengatan</h1><p class="lead">Baked at six, gone by noon.</p></div></section>
<section class="section" id="menu"><div class="wrap"><h2>What we bake each morning</h2><p>Buns, loaves and a cake on Fridays.</p></div></section>
${body}
<section class="section" id="visit"><div class="wrap"><h2>Find us on Rosengatan</h2><p>Open daily from seven.</p></div></section></main></body></html>`);
    const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--no-rules', '--no-motion', '--profile', profile, '--out', path.join(TMP, name)], TMP, 480000);
    if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
    const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
    return rep.widths.flatMap((w) => w.findings).filter((x) => x.check === 'heading-scale' && x.sev === 'FAIL');
  };
  const fig = (attrs, n = '6') => `<p style="margin:0"><span ${attrs} style="display:block;font:400 216px/1 Georgia,serif">${n}</span>buns in the box</p>`;
  const box = (inner, sig = '') => `<section class="section own" id="box" data-own="box"${sig}><div class="wrap"><h2>Fill a box of six</h2>${inner}</div></section>`;
  const counted = await scale('figure-count', box(fig('data-reveal="count"')));
  assert.deepEqual(counted.map((x) => x.msg), [], 'one 216px figure marked data-reveal="count": ' + show(counted));
  const signed = await scale('figure-signature', box(fig(''), ' data-signature'));
  assert.deepEqual(signed.map((x) => x.msg), [], 'one 216px figure in the signature section: ' + show(signed));
  const plain = await scale('figure-plain', box(fig('')));
  assert.ok(plain.some((x) => /the figure "6" is set at 216px, larger than the h1/.test(x.msg)), 'an unmarked 216px figure outside the signature still FAILs: ' + show(plain));
  // (two figures, both marked, outside the signature: since the composed licence (gate-36) heading-scale reads nothing
  // inside a data-signature section, so the second figure is told on a plain section)
  const two = await scale('figure-two', box(fig('data-reveal="count"') + fig('data-m-count', '12')));
  assert.equal(two.length, 1, 'a second display figure FAILs, the first is let go: ' + show(two));
  assert.match(two[0].msg, /the figure "(6|12)" is set at 216px/);
  const sizes = await inPage('place-h2', `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Place</title><link rel="stylesheet" href="assets/system.css"></head><body><main><section class="section"><div class="wrap"><h1>A place</h1><h2>A place heading</h2></div></section></main></body></html>`,
    ({ ev }) => ev(`[getComputedStyle(document.querySelector('h1')).fontSize, getComputedStyle(document.querySelector('h2')).fontSize].join(' ')`));
  assert.equal(sizes, '72px 56px', 'a place page: h1 72px, h2 the kit\'s 56px at 1440');
  ok('heading-scale lets one display figure go (data-reveal="count", data-m-count, .t-stat or the signature section) and FAILs a second or an unmarked one; a place h2 is 56px');
}

// ---------------------------------------------------------------- fix-16b item 4: a phone in the hero, cropped by the fold
// r10 Pebble: a collage hero with a phone at 390. hero-fold FAILed the hero that grew to hold the phone, fold-card the
// phone its own frame cut above the fold. The kit's collage frame now runs to the hero's end at the fold on a phone, and
// fold-card lets a crop at the fold go; a frame that ends above the fold still FAILs
if (want('fold')) {
  const hero = (css = '') => `<!doctype html><html lang="en" data-type="software"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="site-kind" content="software"><title>Stone: habits in one tap a day</title>
<link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/layout/layout.css"><style>.ph{display:grid;align-content:start;gap:12px;padding:20px;background:#fff;border-radius:28px;box-shadow:0 0 0 1px #0002}.ph p{margin:0;font-size:14px}${css}</style></head><body><main>
<section class="hero hero--collage" data-enter="still" aria-labelledby="h"><div class="wrap"><div class="hero-text grid hero__grid">
<div class="hero__text span-7"><h1 id="h">Habits in one tap a day</h1><p class="hero__lead">Log a habit with one tap; see the week on one screen.</p><div class="btn-row"><a class="btn btn--primary" href="#week">Get the app</a></div></div>
<div class="hero__art span-5 start-8" role="img" aria-label="The app's today screen with three habits"><div class="ly-piece ly-piece--main ph" data-ui style="left:calc(50% - 113px);width:226px;height:560px">${['Today', 'Example', 'Walk 2 of 3 done', 'Read 1 of 1 done', 'Water 4 of 8 done', 'Stretch 0 of 1 done', 'Sleep by 23:00', 'Week 5 of 7 days'].map((t) => `<p>${t}</p>`).join('')}</div></div>
</div></div></section>
<section class="section" id="week"><div class="wrap"><h2>The week on one screen</h2><p>Each day, each habit, one dot.</p></div></section></main></body></html>`;
  const run = async (name, html) => {
    const file = path.join(TMP, name + '.html');
    fs.writeFileSync(file, html);
    const c = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '390', '--json', '--no-sweep', '--no-narrow', '--no-rules', '--no-motion', '--profile', profile, '--out', path.join(TMP, name)], TMP, 480000);
    if (c.timedOut || ![0, 1].includes(c.status)) throw new Error(name + ': ' + (c.error || c.stderr));
    const card = JSON.parse(c.stdout.slice(c.stdout.indexOf('{'))).widths.flatMap((w) => w.findings).filter((x) => x.check === 'fold-card' && x.sev === 'FAIL');
    const l = await runCheck([path.join(SKILL, 'assets/layout/check.mjs'), '--url', file, '--profile', profile, '--sizes', '390x844', '--json', '--no-stress', '--still'], TMP, 300000);
    if (l.timedOut || ![0, 1].includes(l.status)) throw new Error(name + ' check.mjs: ' + (l.error || l.stderr));
    const fold = JSON.parse(l.stdout).flatMap((row) => row.findings.filter((f) => f.rule === 'hero-fold').map((f) => f.detail));
    return { card, fold };
  };
  const kit = await run('fold-kit', hero());
  assert.deepEqual(kit.fold, [], 'the collage hero ends at the fold: ' + JSON.stringify(kit.fold));
  assert.deepEqual(kit.card.map((x) => x.msg), [], 'the phone cropped where the hero ends, at the fold: ' + show(kit.card));
  const own = await run('fold-panel', hero('main > .hero--collage .hero__art{margin-bottom:0!important}'));
  assert.ok(own.card.some((x) => /the 226x560 card starts on the first screen and is cut at its bottom by .*hero__art/.test(x.msg)), 'a frame that ends above the fold cuts the phone: ' + show(own.card));
  assert.match(own.card[0].fix, /let its frame run to the end of the hero at the fold/);
  ok('a phone in the collage hero at 390: cropped by the fold, the hero ends there (no hero-fold, no fold-card); cropped by its frame above the fold, fold-card FAILs');
}

// ---------------------------------------------------------------- fix-16b item 5: kit pieces against cramped
// r10 Ostra and Oriel: an .edge-split section measured "padded 0px" (its photograph runs to the screen edge, flush with
// the section's top and bottom), and a parallax picture "padded -48px" (motion.css lays it --depth taller than its
// clipping frame). A bleeding photograph is the section's edge, a clipped picture is read as its frame shows it; a
// picture flush with the top that does not bleed still FAILs
if (want('cramped-kit')) {
  const P = (more) => `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Oriel: petiscos in Alfama</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css"></head><body><main>
<section class="hero section"><div class="wrap"><h1>Petiscos and wine in Alfama</h1></div></section>
<section class="section" id="menu"><div class="wrap"><h2>What the kitchen cooks</h2><p>Sardines, peppers and bread.</p></div></section>
${more}
<section class="section" id="book"><div class="wrap"><h2>Book a table</h2><p>Doors open at six.</p></div></section></main></body></html>`;
  const edge = `<section class="section edge-split ground-surface" id="visit"><img class="edge-photo" src="assets/layout/img/photo-1081.jpg" alt="A lane in Alfama"><div class="wrap"><div class="edge-copy"><h2>Doors open at six in Alfama</h2><p>Up the steps from the tram stop.</p></div></div></section>`;
  const par = `<section class="section" id="pour"><div class="wrap grid"><div class="span-6"><h2>Wines by the glass</h2><p>About sixty, most from the Alentejo.</p></div><figure class="span-6" data-scroll="parallax" style="height:420px;margin:0"><img src="assets/layout/img/photo-465.jpg" alt="A glass of red wine on the bar"></figure></div></section>`;
  const good = await rules('cramped-kit', P(edge + par), ['--no-motion', '--rules-widths', '1440,390']);
  assert.deepEqual(of(good, 'cramped').filter((x) => /(#visit|#pour) .* is padded/.test(x.msg)).map((x) => x.msg), [], 'an edge-split photograph and a parallax picture: ' + show(of(good, 'cramped')));
  const flush = `<section class="section" id="flush" style="padding-top:0"><div class="wrap"><img src="assets/layout/img/photo-1081.jpg" alt="A lane" style="display:block;width:60%;height:300px;object-fit:cover;margin-bottom:40px"><h2>Up the steps</h2><p>From the tram stop.</p></div></section>`;
  const bad = await rules('cramped-flush', P(flush), ['--no-motion', '--rules-widths', '1440']);
  assert.ok(of(bad, 'cramped').some((x) => /#flush .* is padded top 0px/.test(x.msg)), 'a picture flush with the top that does not bleed: ' + show(of(bad, 'cramped')));
  // r10 Ostra: the dealt compact density (112px at 1440) measured 103 from the heading's glyphs. The floor scales with
  // the density (104 x .875 = 91); a compact section padded 80px still FAILs
  const compact = (more) => P(more).replace('<html lang="en" data-type="place">', '<html lang="en" data-type="place" data-density="compact">');
  const cmp = await rules('cramped-compact', compact(''), ['--no-motion', '--rules-widths', '1440']);
  assert.deepEqual(of(cmp, 'cramped').filter((x) => /is padded/.test(x.msg)).map((x) => x.msg), [], 'the compact density of the kit at 1440: ' + show(of(cmp, 'cramped')));
  const tight = await rules('cramped-compact-tight', compact('<section class="section" id="tight" style="padding-block:80px;background:#e9e4da"><div class="wrap"><h2>Tight</h2><p>Words.</p></div></section>'), ['--no-motion', '--rules-widths', '1440']);
  // (clean-1 item 2: the air is 144 at 1440, compact 130, so the compact floor reads 94; it was 91)
  assert.ok(of(tight, 'cramped').some((x) => /#tight .* is padded top \d+px and bottom \d+px .*\(94 at least/.test(x.msg)), 'an 80px section on a compact page: ' + show(of(tight, 'cramped')));
  ok('cramped: an .edge-split photograph and a clipped parallax picture pass; a flush picture that does not bleed still FAILs; the compact density passes at 112px, a compact 80px section FAILs');
}

// ---------------------------------------------------------------- fix-16b item 5: the dealt stagger and top-stagger
// r10 Haus Alma and Oriel built the dealt sec-staggered-four-column-outlined-cutout-cards (every other column one step
// lower) and top-stagger FAILed it. A regular two-level stagger in a section built to a staggered pattern passes; the
// same rows without the pattern, or an uneven stagger, still FAIL
if (want('stagger-kit')) {
  const run = async (name, attrs, offs) => {
    const file = path.join(TMP, name + '.html');
    fs.writeFileSync(file, `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Oriel: petiscos in Alfama</title><link rel="stylesheet" href="assets/system.css">
<style>.dishes{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;list-style:none;padding:0;margin:0}.dish img{display:block;width:100%;height:260px;object-fit:cover}${offs.map((o, i) => `.dish:nth-child(${i + 1}){margin-top:${o}px}`).join('')}@media (max-width:639px){.dishes{grid-template-columns:1fr}.dish{margin-top:0!important}}</style></head><body><main>
<section class="hero section"><div class="wrap"><h1>Petiscos and wine in Alfama</h1></div></section>
<section class="section" id="kitchen"${attrs}><div class="wrap"><h2>Petiscos that change with the market</h2><ul class="dishes">${['Sardines', 'Peppers', 'Açorda', 'Octopus'].map((d, i) => `<li class="dish"><img src="assets/layout/img/photo-${[1081, 465, 559, 1068][i]}.jpg" alt="${d}"><h3>${d}</h3></li>`).join('')}</ul></div></section>
<section class="section" id="book"><div class="wrap"><h2>Book a table</h2><p>Doors open at six.</p></div></section></main></body></html>`);
    const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--no-rules', '--no-motion', '--profile', profile, '--out', path.join(TMP, name)], TMP, 480000);
    if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
    return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).widths.flatMap((w) => w.findings).filter((x) => x.check === 'top-stagger' && x.sev === 'FAIL');
  };
  const dealt = await run('stagger-dealt', ' data-pattern="sec-staggered-four-column-outlined-cutout-cards"', [0, 96, 0, 96]);
  assert.deepEqual(dealt.map((x) => x.msg), [], 'the dealt stagger, every other column 96px lower: ' + show(dealt));
  const bare = await run('stagger-bare', '', [0, 96, 0, 96]);
  assert.ok(bare.some((x) => /4 boxes side by side start at different heights \(\+0, \+96, \+0, \+96px\)/.test(x.msg)), 'the same rows with no staggered pattern: ' + show(bare));
  const uneven = await run('stagger-uneven', ' data-pattern="sec-staggered-four-column-outlined-cutout-cards"', [0, 96, 40, 12]);
  assert.ok(uneven.length === 1, 'an uneven stagger in the pattern: ' + show(uneven));
  ok('top-stagger: the dealt two-level stagger in its pattern passes; without the pattern, or uneven, it FAILs');
}

// ---------------------------------------------------------------- fix-16b item 5: the form-photo recipe and the edge check
// r10 Haus Alma: sections-library.md's form-photo said both "heading and form in a seven-column block beside a five-column
// photograph" and "the form on the right seven", and the form built on its own columns failed container-edges. The
// recipe now names one split; built as written it passes, and a form alone on seven columns still FAILs
if (want('form-photo')) {
  const lib = fs.readFileSync(path.join(SKILL, 'references/sections-library.md'), 'utf8');
  assert.match(lib, /\*\*form-photo\*\*: one split of two top-aligned columns/); assert.ok(!/Put the form on the right seven/.test(lib), 'the contradiction is gone');
  const form = `<form data-part="form-states" class="form" action="mailto:hello@hausalma.example" method="post" enctype="text/plain" novalidate>${['Arrival:arrival:text', 'Departure:departure:text', 'Guests:guests:text', 'Email:email:email'].map((f) => { const [l, n, t] = f.split(':'); return `<div class="field"><label for="f-${n}">${l}</label><input id="f-${n}" name="${n}" type="${t}" required></div>`; }).join('')}<div class="btn-row"><button class="btn btn--primary" type="submit">Book a room</button></div><p class="terms">Opens your email with the request filled in.</p></form>`;
  const run = async (name, body) => {
    const file = path.join(TMP, name + '.html');
    fs.writeFileSync(file, `<!doctype html><html lang="en" data-type="place"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Haus Alma: a guesthouse in Val Gardena</title><link rel="stylesheet" href="assets/system.css"></head><body><main>
<section class="hero section"><div class="wrap"><h1>A guesthouse of twelve rooms in Val Gardena</h1></div></section>
<section class="section closing" id="book" aria-labelledby="book-h">${body}</section></main></body></html>`);
    const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--no-rules', '--no-motion', '--profile', profile, '--out', path.join(TMP, name)], TMP, 480000);
    if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
    return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).widths.flatMap((w) => w.findings).filter((x) => x.check === 'container-edges' && x.sev === 'FAIL' && /#book|form|figure|span-/.test((x.sel || '') + ' ' + x.msg));
  };
  const recipe = await run('form-photo', `<div class="wrap grid grid--top"><div class="span-7"><h2 id="book-h">Book a room direct</h2><p class="terms">Rooms from €140 a night, breakfast included.</p>${form}</div><figure class="span-5" style="margin:0;position:relative;min-height:420px"><img src="assets/layout/img/photo-1081.jpg" alt="The house in summer" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></figure></div>`);
  assert.deepEqual(recipe.map((x) => x.msg), [], 'form-photo built as the recipe says: ' + show(recipe));
  const alone = await run('form-alone', `<div class="wrap"><h2 id="book-h">Book a room direct</h2>${form.replace('class="form"', 'class="form" style="width:58%;margin-left:auto;padding:48px;background:#eee"')}</div>`);
  // (clean-1 item 2: the wrap is 1240 wide, x 100 to 1340; it ran to 1360)
  assert.ok(alone.some((x) => /The wide form runs from x \d+ to 1340px/.test(x.msg)), 'a form alone on the right seven columns: ' + show(alone));
  ok('form-photo: one split (heading, terms and form on seven columns, the photograph on five) passes the edge check; a form alone on seven columns still FAILs');
}

// ---------------------------------------------------------------- fix-16b item 2: data-m-count, one meaning
// r10 Pebble: motion.js read data-m-count as the duration, the checker (layout-check.js still-wrong) as the final value.
// Now data-m-count is the final value in both, data-m-count-ms the duration. motion.js runs (data-motion="live" lifts the
// headless still) and the checker's still() reads the same markup
if (want('count')) {
  const html = (body) => `<!doctype html><html lang="en" data-motion="live"><head><meta charset="utf-8"><title>Count</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css"></head><body><main>
<section data-own="streak" id="streak"><div class="wrap"><h2>Your streak</h2>${body}<button type="button" id="go">Log a day</button></div></section></main>
<script src="assets/layout/layout-check.js"></script><script type="module" src="assets/motion/motion.js"></script></body></html>`;
  const sample = `new Promise((done) => { const out = [], t0 = performance.now(); const tick = () => { const t = performance.now() - t0; out.push([Math.round(t), ...['slow', 'big'].map((id) => document.getElementById(id).textContent.trim())]); if (t < 3500) requestAnimationFrame(tick); else done(out); }; tick(); })`;
  const good = html('<p>Day <span id="slow" data-m-count="42" data-m-count-ms="1500">42</span></p><p>Total <span id="big" data-m-count="1,240" data-m-count-ms="300">1,240</span></p>');
  await inPage('count', good, async ({ ev }) => {
    const still = await ev('JSON.stringify(window.lyRules.still())');
    assert.equal(still, '[]', 'the final value in data-m-count matches the written number: no still-wrong');
    // a count is the result of a visitor's action: the click on a control in its own section starts it
    await ev(`document.getElementById('go').click()`);
    const s = await ev(sample);
    const moving = s.filter((x) => x[1] !== '42');
    assert.ok(moving.length, 'the count of 42 ran: ' + JSON.stringify(s.slice(0, 5)));
    const span = moving[moving.length - 1][0] - moving[0][0];
    assert.ok(span >= 900, `data-m-count-ms="1500" counts for about 1.5 s, not data-m-count's 42 ms (${span} ms): ` + JSON.stringify(moving.slice(0, 4)));
    assert.equal(s[s.length - 1][1], '42', 'it rests on its final value');
    assert.equal(s[s.length - 1][2], '1,240', 'a grouped number rests on its written form');
  });
  // the other way: the r10 markup, a duration in data-m-count, is a still-wrong FAIL that names the duration attribute
  await inPage('count-old', html('<p>Day <span id="slow" data-m-count="1500">42</span></p><p>Total <span id="big">1,240</span></p>'), async ({ ev }) => {
    const still = JSON.parse(await ev('JSON.stringify(window.lyRules.still())'));
    assert.ok(still.some((f) => f.rule === 'still-wrong' && /counter rests at "42", final value 1500 \(data-m-count names the final value.*data-m-count-ms/.test(f.detail)), 'a duration in data-m-count: ' + JSON.stringify(still));
  });
  const ml = (markup) => { const f = path.join(TMP, 'count-lint.html'); fs.writeFileSync(f, `<!doctype html><html lang="en"><body><main><section><h2>Days</h2>${markup}</section></main></body></html>`); return JSON.parse(node([path.join(SKILL, 'scripts/motion-lint.mjs'), f, '--json']).stdout).files[0].findings.map((x) => x.id); };
  assert.ok(!ml('<p><span data-m-count="0">0</span> missed days</p>').includes('motion-counter-still'), 'motion-lint: a final value of 0 in data-m-count rests on 0');
  assert.ok(ml('<p><span data-m-count="42">0</span> days</p>').includes('motion-counter-still'), 'motion-lint: a count written as 0 still FAILs');
  const md = fs.readFileSync(path.join(SKILL, 'references/motion.md'), 'utf8');
  assert.match(md, /`data-m-count="1240"` names the final value/); assert.match(md, /`data-m-count-ms="900"` how long it counts/);
  ok('data-m-count is the final value in motion.js, the checker and motion-lint; data-m-count-ms the duration; both in motion.md');
}
// ---------------------------------------------------------------- fix-16c item 1: a dealt centred heading at the gate
// fix-16a: a pattern whose own heading is centred is built with data-align="centre" beside data-pattern on its <section>.
// consistency.mjs measured that heading against the wrap's left line (T3, when it stood outside .section-head--center)
// and counted it in heading-align among left headings. Now a heading centred on the axis of such a section is a centred
// section heading and heading-align leaves it out; the same heading in a section without the attribute is told as before
if (want('align-gate')) {
  const run = async (name, attrs, head) => {
    const file = path.join(TMP, name + '.html');
    const left = (id, h) => `<section class="section" id="${id}"><div class="wrap"><div class="section-head"><h2>${h}</h2></div><p>Two rooms, one kitchen, a garden.</p></div></section>`;
    fs.writeFileSync(file, `<!doctype html><html lang="en" data-type="service"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Holm Arkitekter: houses that are cheap to heat</title><link rel="stylesheet" href="assets/system.css"></head><body><main>
<section class="section" id="intro"><div class="wrap"><h1>Houses that are cheap to heat</h1><p class="lead">Drawn in Bergen since 1998.</p></div></section>
${left('work', 'Three houses from this year')}${left('way', 'How a house gets drawn')}
<section class="section" id="belief"${attrs}><div class="wrap">${head}</div></section>
${left('team', 'Four architects, one studio')}
<section class="section" id="visit"><div class="wrap"><h2>Visit the studio</h2><p>Open Monday to Friday.</p></div></section></main></body></html>`);
    const r = await runCheck([path.join(SKILL, 'scripts/consistency.mjs'), file, '--quick', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--no-rules', '--no-motion', '--profile', profile, '--out', path.join(TMP, name)], TMP, 480000);
    if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
    const all = JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))).widths.flatMap((w) => w.findings);
    return { lines: all.filter((x) => x.check === 'container-edges' && /T3|T4/.test(x.rule || '') && /#belief/.test(x.sel || '')), align: all.filter((x) => x.check === 'heading-align') };
  };
  const ATTR = ' data-pattern="sec-pinned-centred-statement-char-reveal" data-align="centre"';
  const bare = '<h2 style="text-align:center;max-width:18ch;margin-inline:auto">We draw houses for a hundred years</h2>';
  const headed = '<div class="section-head section-head--center"><h2>We draw houses for a hundred years</h2></div>';
  // a centred h2 outside .section-head--center: T3 measured it from the wrap's left line
  const own = await run('align-own', ATTR, bare);
  assert.deepEqual(own.lines.map((x) => x.msg), [], 'a heading centred in its data-align="centre" section: ' + show(own.lines));
  assert.deepEqual(own.align.map((x) => x.msg), [], 'heading-align leaves it out: ' + show(own.align));
  const ownBare = await run('align-own-bare', ' data-pattern="sec-pinned-centred-statement-char-reveal"', bare);
  assert.ok(ownBare.lines.some((x) => /The h2 starts \d+px from the wrap edge/.test(x.msg)), 'the same heading without data-align: ' + show(ownBare.lines));
  // a centred head block: heading-align counted it among four left headings
  const head = await run('align-head', ATTR, headed);
  assert.deepEqual(head.align.map((x) => x.msg), [], 'a .section-head--center in a data-align="centre" section: ' + show(head.align));
  const headBare = await run('align-head-bare', '', headed);
  assert.ok(headBare.align.some((x) => /section headings sit on the left, 1 centred: "We draw houses/.test(x.msg)), 'the same head block in a section without data-align: ' + show(headBare.align));
  // data-align on a section with no data-pattern is no dealt pattern's (pattern-check FAILs it): told as before
  const noPat = await run('align-no-pattern', ' data-align="centre"', headed);
  assert.ok(noPat.align.length === 1, 'data-align with no data-pattern: ' + show(noPat.align));
  // and off its section's axis it is no centred heading
  const off = await run('align-off-axis', ATTR, bare.replace('margin-inline:auto', 'margin-left:200px'));
  assert.ok(off.lines.some((x) => /The h2 starts \d+px from the wrap edge/.test(x.msg)), 'a heading off its section\'s axis: ' + show(off.lines));
  // the other lines of a centred column (a kit close's terms under its centred button, a centred figure's open-now
  // line): centred on the axis of a section whose own heading is centred there, they are no text off the left lines;
  // without the attribute, or under a heading that stands on the left line, the centred line is a stray as before
  const terms = '<p style="text-align:center;max-width:40ch;margin-inline:auto;margin-top:24px">Wednesday to Saturday from half past six.</p>';
  const column = await run('align-column', ATTR, bare + '<p style="text-align:center;margin-top:24px"><a class="btn btn--primary" href="#visit">Reserve a table</a></p>' + terms);
  assert.deepEqual(column.lines.map((x) => x.msg), [], 'a centred line under the centred heading of a data-align="centre" section: ' + show(column.lines));
  const part = await run('align-column-part', ' data-part="close-single-button" data-align="centre"', '<h2 class="sr-only">Reserve a table</h2><p style="text-align:center"><a class="btn btn--primary" href="#visit">Reserve a table</a></p>' + terms);
  assert.deepEqual(part.lines.map((x) => x.msg), [], 'a centred line in a centred deck part whose heading is only read out: ' + show(part.lines));
  const columnBare = await run('align-column-bare', '', '<h2>We draw houses for a hundred years</h2>' + terms);
  assert.ok(columnBare.lines.some((x) => /text block/.test(x.msg) || /starts \d+px from the wrap edge/.test(x.msg)), 'the same centred line in a section without data-align: ' + show(columnBare.lines));
  const stray = await run('align-column-stray', ATTR, '<h2>We draw houses for a hundred years</h2><p>Two rooms, one kitchen, a garden.</p>' + terms);
  assert.ok(stray.lines.some((x) => /text block/.test(x.msg) || /starts \d+px from the wrap edge/.test(x.msg)), 'a centred line under a left heading, beside left text: ' + show(stray.lines));
  ok('a heading centred on the axis of a section[data-pattern][data-align="centre"] is a centred section heading (T3, heading-align); without the attribute, without a pattern or off the axis it is told as before; the other lines of that centred column pass with it, a stray centred line beside left text does not');
}
// ---------------------------------------------------------------- fix-19: every entrance staggers what follows the headline
// r11 Moss: the loud set-type entrance moved the h1's words alone; the lead, the actions and the picture stood still.
// Now set-type and line-blocks hand over to the same follow-up as the stagger entrance (motion.js followHero)
if (browser && want('set-type')) {
  const hero = (enter, temper) => `<!doctype html><html lang="en" class="m-enter" data-temper="${temper}" data-motion="live"><head><meta charset="utf-8"><title>Moss</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css"></head><body><main>
<section class="hero" data-enter="${enter}"><div class="wrap"><div class="hero__copy"><h1>A knight lights the sunken forest</h1><p id="lead">A roguelike in pixels, out now in early access.</p><a class="btn btn--primary" id="act" href="#buy">Buy on Steam</a></div><div class="hero__media" data-enter-media><img src="assets/layout/img/photo-1068.jpg" alt="The forest" width="1200" height="800"></div></div></section>
<section id="buy"><div class="wrap"><h2>Buy it tonight</h2></div></section></main><script type="module" src="assets/motion/motion.js"></script></body></html>`;
  // which parts of the hero run an animation in the first frames (the headline's words, the lead, the action, the picture)
  const moved = `new Promise((done) => setTimeout(() => done(document.getAnimations().map((a) => a.effect?.target).filter(Boolean).map((t) => t.closest('h1') ? 'h1' : t.id || (t.closest('[data-enter-media]') ? 'media' : t.tagName.toLowerCase()))), 120))`;
  for (const enter of ['set-type', 'line-blocks']) {
    const parts = await inPage('enter-' + enter, hero(enter, 'loud'), async ({ ev }) => ev(moved));
    for (const part of ['h1', 'lead', 'act', 'media']) assert.ok(parts.includes(part), `${enter} on a loud page: ${part} does not move (${JSON.stringify(parts)})`);
  }
  // the other way: a quiet page never takes set-type (meta tempers: loud), and there it moves nothing at all
  const quiet = await inPage('enter-set-type-quiet', hero('set-type', 'quiet'), async ({ ev }) => ev(moved));
  assert.deepEqual(quiet, [], 'set-type moved parts on a quiet page: ' + JSON.stringify(quiet));
  ok('set-type and line-blocks on a loud page move the headline, then the lead, the action and the picture; on a quiet page set-type moves nothing');
}
// fix-19: a scene's lazy pictures below the fold are fetched when the scene library gets ready (r11 Fika: they never
// decoded, the scene was measured without them); a lazy picture outside a scene stays lazy
if (browser && want('scene-lazy')) {
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Fika</title></head><body><main><section style="height:3000px"><h1>Fika Nord</h1></section>
<section class="sc scene"><img id="in" src="assets/layout/img/photo-1068.jpg" width="1200" height="800" alt="Buns" loading="lazy"></section>
<section style="height:3000px"></section><section><img id="out" src="assets/layout/img/photo-465.jpg" width="1200" height="800" alt="Bar" loading="lazy"></section></main>
<script type="module">import { ready } from './assets/scenes/lib.js'; const t = setTimeout(() => { window.__done = 'timeout'; }, 4000); ready().then(() => { clearTimeout(t); window.__done = 'ready'; });</script></body></html>`;
  const got = await inPage('scene-lazy', page, async ({ ev }) => {
    for (let i = 0; i < 30 && !(await ev('!!window.__done')); i++) await new Promise((r) => setTimeout(r, 200));
    return ev('({ done: window.__done, inside: [document.getElementById("in").loading, document.getElementById("in").complete && document.getElementById("in").naturalWidth > 0], outside: document.getElementById("out").loading })');
  });
  assert.deepEqual(got, { done: 'ready', inside: ['eager', true], outside: 'lazy' }, 'a scene\'s lazy picture: ' + JSON.stringify(got));
  ok('a scene\'s lazy picture below the fold is fetched and decoded when the scene library gets ready; one outside a scene stays lazy');
}
// ---------------------------------------------------------------- fix-20 item 2: the hero demo loop never fades words
// r11 Harborline: the kit's demo loop faded its row and toast through opacity, so their words read under 4.5:1 while
// they faded (and 1.0:1 while hidden); the builder rebuilt them to change in place. Now a row or a toast with
// data-start swaps its words, one without is hidden (visibility) and wipes in at full colour. Sampled over one whole
// loop: no word is ever shown part-faded, and the row and the toast still change. The 2.5.4 part (git, before fix-20)
// still fades.
if (browser && want('demo-loop')) {
  const loop = (base) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Folio</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css"><link rel="stylesheet" href="${base}/part.css"><script defer src="${base}/part.js"></script></head><body><main class="wrap"><section data-part="demo-loop"><h1>From proof to press</h1>
<div class="part-frame proof"><header>Folio / Editions</header><div class="proof-details"><h3>Autumn catalogue</h3>
<div class="row">Cover proof <strong data-status data-start="In review">Approved</strong></div>
<div class="row" data-row>Production note <span data-text>Send to bindery</span></div>
<div data-toast data-start="Unsaved draft">Decision saved</div></div>
<i data-pointer aria-hidden="true">↖</i><button class="pause loop-pause" hidden aria-label="Pause playback">Ⅱ</button>
<template data-cycle="8000"><i data-at="0" data-action="wait"></i><i data-at="900" data-action="move" data-target="[data-status]"></i><i data-at="1500" data-action="press" data-target="[data-status]"></i><i data-at="1700" data-action="status">Approved</i><i data-at="2600" data-action="row"></i><i data-at="3200" data-action="type">Send to bindery</i><i data-at="5200" data-action="toast"></i><i data-at="7000" data-action="wait"></i></template>
</div></section></main></body></html>`;
  // every 40ms for one loop and a little: the words shown part-faded (visible, effective opacity between .04 and .96),
  // and the states the row and the toast pass through
  const SAMPLE = `new Promise((done) => { const frame = document.querySelector('.part-frame'), faded = new Set(), row = new Set(), toast = new Set(); const t0 = performance.now();
    const eff = (el) => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
    (function tick() { for (const el of frame.querySelectorAll('.row, [data-row], [data-toast], [data-status], [data-text], h3, header')) {
        const cs = getComputedStyle(el), text = el.textContent.trim(); if (!text || cs.visibility === 'hidden') continue; const o = eff(el);
        if (o > 0.04 && o < 0.96) faded.add(text.slice(0, 24) + ' @' + o.toFixed(2)); }
      const r = frame.querySelector('[data-row]'), q = frame.querySelector('[data-toast]');
      row.add(getComputedStyle(r).visibility + ':' + (+getComputedStyle(r).opacity > .5 ? 'on' : 'off')); toast.add(q.textContent.trim() + ':' + (+getComputedStyle(q).opacity > .5 ? 'on' : 'off'));
      if (performance.now() - t0 < 9000) setTimeout(tick, 40); else done({ faded: [...faded].slice(0, 6), row: [...row].sort(), toast: [...toast].sort() }); })(); })`;
  const old = path.join(TMP, 'demo-loop-254');
  fs.mkdirSync(old, { recursive: true });
  for (const f of ['part.js', 'part.css']) {
    const g = spawnSync('git', ['show', '3340500:skills/taste-skill/assets/motion/parts/demo-loop/' + f], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(g.status, 0, 'git show ' + f + ': ' + g.stderr);
    fs.writeFileSync(path.join(old, f), g.stdout);
  }
  const now = await inPage('demo-loop', loop('assets/motion/parts/demo-loop'), ({ ev }) => ev(SAMPLE));
  assert.deepEqual(now.faded, [], 'the demo loop shows words part-faded: ' + JSON.stringify(now));
  assert(now.row.includes('hidden:on') && now.row.includes('visible:on'), 'the row never changes: ' + JSON.stringify(now.row));
  assert.deepEqual(now.toast, ['Decision saved:on', 'Unsaved draft:on'], 'the toast does not change its words in place: ' + JSON.stringify(now.toast));
  const before = await inPage('demo-loop-254', loop('demo-loop-254'), ({ ev }) => ev(SAMPLE));
  assert(before.faded.length > 0, 'the 2.5.4 demo loop should show a part-faded word: ' + JSON.stringify(before));
  ok('the demo loop changes its row and toast in place, never part-faded (' + now.row.join(', ') + '; ' + now.toast.join(' / ') + '); the 2.5.4 part faded ' + before.faded.length + ' word states, like "' + before.faded[0] + '"');
}
// ---------------------------------------------------------------- fix-20 item 4: the default photo hand-out passes perf
// r11 Haus Alma re-encoded kit photographs with ffmpeg to pass perf: photos.mjs handed any picture but the hero its 1200
// alone (sizes 50vw), and perf counts a file over 2.2x its shown width as oversized (four or more FAIL), so a row of
// cards or a strip of thumbnails failed. Now fetch adds a 300 and a 600 (ffmpeg) and prints sizes="auto, ...";
// system.js gives a lazy auto picture its laid-out width before it turns it eager. A row of three cards and four
// thumbnails from the hand-out passes the oversized check; the same slots with the 2.5.4 hand-out (the 1200 alone)
// fail it. A picture inside a held scene (grown to the full screen) is never counted.
if (browser && want('photo-weight')) {
  const site = path.join(TMP, 'photo-weight');
  fs.mkdirSync(site, { recursive: true });
  const ids = ['m106905779', 'm108358720', 'm111881197', 'm130857602'];
  const f = node([path.join(SKILL, 'scripts/photos.mjs'), 'fetch', ids.join(','), '--out', site]);
  assert.equal(f.status, 0, f.stderr + f.stdout);
  const tags = f.stdout.split('\n').filter((l) => l.startsWith('<img '));
  assert.equal(tags.length, 4, f.stdout);
  for (const t of tags) {
    assert.match(t, / sizes="auto, /, 'the hand-out has no sizes auto: ' + t);
    assert.match(t, /-300\.webp 300w, [^"]*-600\.webp 600w, [^"]*-1200\.webp 1200w/, 'the hand-out has no 300 and 600: ' + t);
  }
  fs.mkdirSync(path.join(site, 'assets'), { recursive: true });
  fs.copyFileSync(path.join(SKILL, 'assets/system.js'), path.join(site, 'assets/system.js'));
  // the 2.5.4 hand-out of the same frames: the 1200 alone, sized for half the screen
  const old = (t) => t.replace(/srcset="[^"]*"/, (m) => 'srcset="' + m.match(/assets\/img\/photo-[^ ]*-1200\.webp 1200w/)[0] + '"').replace(/sizes="auto, /, 'sizes="');
  const page = (list) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Photo slots</title><style>body{margin:0;font:18px/1.5 Georgia,serif}main{max-width:1200px;margin:0 auto;padding:0 40px}
.row{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin:1100px 0 80px}.thumbs{display:flex;gap:16px;margin-bottom:900px}.thumbs img{width:200px;height:150px}img{display:block;width:100%;height:auto;object-fit:cover}
.sc .tile{width:220px}</style></head><body><main><h1>Photo slots</h1>
<div class="row">${list.slice(0, 3).join('')}</div><div class="thumbs">${list.join('')}</div>
<section class="sc" data-big-scene="thumbnail-becomes-the-stage"><div class="tile">${list[3].replace(/ sizes="[^"]*"/, ' sizes="(max-width: 1023px) 100vw, 50vw"').replace(/srcset="[^"]*"/, (m) => 'srcset="' + m.match(/assets\/img\/photo-[^ ]*-1200\.webp 1200w/)[0] + '"')}</div></section>
</main><script type="module" src="assets/system.js"></script></body></html>`;
  const perf = (name, html) => {
    const file = path.join(site, name + '.html');
    fs.writeFileSync(file, html);
    const out = path.join(site, name + '.json');
    const r = runCheckSync([path.join(SKILL, 'scripts/perf.mjs'), file, '--w', '1440', '--runs', '1', '--port', '5760', '--json', out], site, 120000);
    assert.ok([0, 1].includes(r.status), name + ': ' + r.stderr);
    const res = JSON.parse(fs.readFileSync(out, 'utf8')).results;
    return (Array.isArray(res) ? res : Object.values(res)).flatMap((x) => x.rows || x).find((x) => /^oversized images/.test(x.name));
  };
  const now = perf('handout', page(tags));
  const before = perf('handout-254', page(tags.map(old)));
  assert.equal(now?.verdict, 'PASS', 'the hand-out in a row of three and four thumbnails: ' + JSON.stringify(now));
  assert.ok(before && before.verdict !== 'PASS' && before.value >= 4, 'the 2.5.4 hand-out should be oversized in the same slots: ' + JSON.stringify(before));
  ok(`the photo hand-out (300, 600, 1200 and sizes auto) passes perf's oversized check in a row of three and four thumbnails, the scene's grown picture not counted; the 2.5.4 hand-out in the same slots: ${before.value} oversized (${before.verdict}, ${before.note})`);
}
// ---------------------------------------------------------------- fix-20 item 6: the three UI scenes, live and at rest
// Each new scene's demo, live at 1440: its stage holds and its window or panels change with the scroll (the film starts
// over the screen and ends in its slot; the window takes each step's state; the story plays). Under reduced motion and
// without script: the finished composition, the markup as written (the output in its slot, the last state, the end of
// the story), nothing hidden.
if (browser && want('ui-scenes')) {
  const demo = (id) => path.join('assets', 'scenes', id, 'demo.html');
  const read = (id, at, reduced) => inPage('ui-' + id + (reduced ? '-still' : ''), fs.readFileSync(path.join(SKILL, demo(id)), 'utf8').replace(/(href|src)="\.\.\/\.\.\//g, '$1="assets/').replace(/(href|src)="\.\.\//g, '$1="assets/scenes/').replace(/(href|src)="(scene\.css)"/g, '$1="assets/scenes/' + id + '/$2"'), async ({ ev, S }) => {
    if (reduced) await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    if (reduced) { await ev('location.reload()').catch(() => {}); await new Promise((r) => setTimeout(r, 800)); }
    for (let i = 0; i < 40 && !(await ev('!!document.documentElement.dataset.scenesReady').catch(() => false)); i++) await new Promise((r) => setTimeout(r, 200));
    const out = [];
    for (const p of at) {
      await ev(`(() => { const s = document.querySelector('[data-big-scene]'); const r = s.getBoundingClientRect(); const range = s.offsetHeight - innerHeight; scrollTo(0, scrollY + r.top + Math.max(0, range) * ${p}); })()`);
      await new Promise((r) => setTimeout(r, 900));
      out.push(await ev(`(() => { const s = document.querySelector('[data-big-scene]'); const q = (x) => s.querySelector(x);
        return { cls: s.className, film: q('.fw__film') ? getComputedStyle(q('.fw__film')).transform : null, state: q('.ws__win')?.dataset.state || null,
          side: q('.ps__flip') ? (q('.ps__flip').dataset.side || 'back') : null, num: q('.ps__num') ? (q('.ps__num').getAttribute('aria-label') || q('.ps__num').textContent) : null,
          note: q('.ps__note') ? q('.ps__note').textContent : null, done: s.querySelectorAll('.ps__log li[data-done]').length, hidden: [...s.querySelectorAll('h2, h3, p, .fw__win, .ws__win, .ps__grid')].filter((e) => getComputedStyle(e).visibility === 'hidden' || +getComputedStyle(e).opacity < 0.99).length }; })()`));
    }
    return out;
  });
  // live: the film over the screen at the start (scaled), in its slot at the end; the window's states in order; the story at its start, then done
  const [a0, a1] = await read('film-shrinks-into-the-window', [0.02, 0.98]);
  assert.ok(/is-live/.test(a0.cls) && a0.film !== 'none' && /matrix\((\d+\.?\d*)/.exec(a0.film)[1] > 1.5, 'the film does not start over the screen: ' + JSON.stringify(a0));
  assert.ok(/matrix\(1, 0, 0, 1, 0, 0\)|none/.test(a1.film), 'the film does not end in its slot: ' + JSON.stringify(a1));
  const b = await read('window-steps-through-states', [0.05, 0.35, 0.6, 0.95]);
  assert.deepEqual(b.map((x) => x.state), ['list', 'open', 'group', 'solve'], 'the window does not step through its states: ' + JSON.stringify(b));
  const [c0, c1] = await read('product-plays-its-story', [0.005, 0.98]);
  assert.ok(c0.side === 'front' && c0.done === 1 && c0.note === '', 'the story does not start at its start: ' + JSON.stringify(c0));
  assert.ok(c1.side === 'back' && c1.done === 4 && /received/.test(c1.note), 'the story does not end done: ' + JSON.stringify(c1));
  // reduced motion: every scene at rest on its finished composition, nothing hidden
  for (const [id, want] of [['film-shrinks-into-the-window', (x) => x.film === 'none'], ['window-steps-through-states', (x) => x.state === 'solve'], ['product-plays-its-story', (x) => x.side === 'back' && x.done === 4 && x.num === '€43,074.40']]) {
    const [r] = await read(id, [0.5], true);
    assert.ok(/is-rest/.test(r.cls) && want(r) && r.hidden === 0, id + ' under reduced motion: ' + JSON.stringify(r));
  }
  // no script: the markup is the finished composition (the scene's own script never ran)
  for (const id of ['film-shrinks-into-the-window', 'window-steps-through-states', 'product-plays-its-story']) {
    const html = fs.readFileSync(path.join(SKILL, demo(id)), 'utf8');
    if (id === 'window-steps-through-states') assert.match(html, /class="ws__win" data-state="solve"/);
    if (id === 'product-plays-its-story') assert.ok(/>€43,074\.40</.test(html) && (html.match(/<li data-done/g) || []).length === 4, id + ': the markup is not the end of the story');
  }
  ok('the three UI scenes: the film starts over the screen and ends in its slot, the window steps list, open, group, solve, the story starts at its start and ends done; under reduced motion and without script each shows its finished composition');
}
// ---------------------------------------------------------------- fix-21 item 1: the UI scenes' headings at every width
// r12 Harborline: the window scene's six-word heading sat in a third of the wrap and broke to three lines at 1024 (four at
// 768). Each of the three scenes' demos keeps its h2 on two lines at 1440, 1024 and 768 and three at 390, the window scene
// with that six-word heading too; with the heading put back into the narrow column it breaks again.
if (browser && want('ui-scenes-fit')) {
  const html = (id, h2) => { let s = fs.readFileSync(path.join(SKILL, 'assets', 'scenes', id, 'demo.html'), 'utf8').replace(/(href|src)="\.\.\/\.\.\//g, '$1="assets/').replace(/(href|src)="\.\.\//g, '$1="assets/scenes/').replace(/(href|src)="(scene\.css)"/g, '$1="assets/scenes/' + id + '/$2"'); if (h2) s = s.replace(/(<h2 id="ws-h">)[^<]*/, '$1' + h2); return s; };
  const lines = (name, page, width, height) => inPage(name, page, async ({ ev }) => {
    for (let i = 0; i < 40 && !(await ev('!!document.documentElement.dataset.scenesReady').catch(() => false)); i++) await new Promise((r) => setTimeout(r, 200));
    await ev('document.fonts.ready.then(() => 1)'); await new Promise((r) => setTimeout(r, 300));
    return ev('(() => { const s = document.querySelector("[data-big-scene]"); const h = s.querySelector("h2"); const r = document.createRange(); r.selectNodeContents(h); return { lines: new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size, over: document.documentElement.scrollWidth - innerWidth }; })()');
  }, { width, height });
  const SIZES = [[1440, 900], [1024, 768], [768, 1024], [390, 844]];
  const seen = [];
  for (const [id, h2] of [['window-steps-through-states', 'Gate opens a slot per box'], ['film-shrinks-into-the-window', ''], ['product-plays-its-story', '']]) for (const [w, h] of SIZES) {
    const r = await lines('fit-' + id + '-' + w, html(id, h2), w, h);
    assert.ok(r.lines <= (w === 390 ? 3 : 2) && r.over <= 0, id + ' at ' + w + ': ' + JSON.stringify(r));
    seen.push(w + ':' + r.lines);
  }
  const old = html('window-steps-through-states', 'Gate opens a slot per box').replace('</head>', '<style>@media (max-width: 1099px) { [data-big-scene] .ws__text { display: grid !important; } [data-big-scene] > .sc__stage { grid-template-columns: minmax(0, 4fr) minmax(0, 8fr) !important; } [data-big-scene] .ws__text h2 { grid-column: auto !important; max-width: 16ch !important; } }</style></head>');
  const o = await lines('fit-old-1024', old, 1024, 768);
  assert.ok(o.lines > 2, 'the heading in the narrow column at 1024 should break past two lines: ' + JSON.stringify(o));
  ok('the three UI scenes keep their h2 on two lines at 1440, 1024 and 768 and three at 390, with no sideways scroll (' + seen.join(' ') + '); the window scene\'s heading back in its narrow column at 1024: ' + o.lines + ' lines');
}
// ---------------------------------------------------------------- fix-21 item 2: a dealt scene's parts are no one-side bleed
// r12 Ostra: the layout check read a sheet of the dealt scene sheets-tip-in-and-away, which comes in from the left edge,
// as a block left running out to one side (bleed-one-side). A part inside a scene's stage is the scene's geometry; the
// same figure in a plain section still FAILs
if (browser && want('scene-edges')) {
  const pageOf = (scene) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ostra</title><link rel="stylesheet" href="assets/system.css">
<style>.f { margin: 0; width: 90vw; height: 320px; background: #8a8478; } .plain .f { margin-left: calc((100% - 100vw) / 2); } .scene-stage { min-height: 100vh; }</style></head><body><main>
<section class="section section--hero"><div class="wrap"><h1>Linen sheets from one mill</h1><p>Woven, cut and sewn in one place.</p></div></section>
${scene ? '<section class="sc" id="linen" data-big-scene="sheets-tip-in-and-away"><div class="scene-stage"><h2 class="wrap">One cloth for every piece</h2><article><figure class="f"></figure></article></div></section>'
    : '<section class="section plain" id="linen"><div class="wrap"><h2>One cloth for every piece</h2><article><figure class="f"></figure></article></div></section>'}
<section class="section" id="sizes"><div class="wrap"><h2>Four sizes</h2><p>Single, double, king and super king.</p></div></section></main></body></html>`;
  const bleed = async (name, html) => {
    const file = path.join(TMP, name + '.html');
    fs.writeFileSync(file, html);
    const l = await runCheck([path.join(SKILL, 'assets/layout/check.mjs'), '--url', file, '--profile', profile, '--sizes', '1440x900', '--json', '--no-stress', '--still'], TMP, 300000);
    if (l.timedOut || ![0, 1].includes(l.status)) throw new Error(name + ' check.mjs: ' + (l.error || l.stderr));
    return JSON.parse(l.stdout).flatMap((row) => row.findings.filter((x) => x.rule === 'bleed-one-side').map((x) => x.detail));
  };
  const plain = await bleed('edges-plain', pageOf(false));
  const scene = await bleed('edges-scene', pageOf(true));
  assert.ok(plain.length >= 1, 'a figure running out to the left edge of a plain section should FAIL bleed-one-side: ' + JSON.stringify(plain));
  assert.deepEqual(scene, [], 'a part of a dealt scene read as a one-side bleed: ' + JSON.stringify(scene));
  ok('bleed-one-side: a figure out to one edge FAILs in a plain section (' + plain.length + '), the same figure inside a dealt scene is the geometry of the scene');
}
// ---------------------------------------------------------------- fix-21 item 4: the split close's own gap
// r12 Ostra: in the kit's .close--split the facts stood 26px under the heading block (the panel's own 24px gap), and
// cramped FAILed it (40 at least at 1440, 28 at 390). The facts now stand 40px under the lines; at the old gap it FAILs
if (browser && want('close-split')) {
  const P = (css) => `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ostra linen</title><link rel="stylesheet" href="assets/system.css"><link rel="stylesheet" href="assets/motion/motion.css"><style>${css}</style></head><body><main>
<section class="hero section"><div class="wrap"><h1>Linen sheets from one mill</h1></div></section>
<section class="section" id="sizes"><div class="wrap"><h2>Four sizes</h2><p>Single, double, king and super king.</p></div></section>
<section class="section closing" id="close"><div class="wrap"><div class="closing__cta close--split"><div class="close__panel"><h2>On night 101 it is yours</h2><p class="t-lead">Until then it is on trial, in your own bed.</p>
<dl class="close__facts"><div><dt>Duvet cover sets</dt><dd>from €169</dd></div><div><dt>EU shipping</dt><dd>free over €100</dd></div></dl><a class="btn btn--primary" href="#sizes">Order your bedding</a></div>
<div class="close__media"><img src="assets/layout/img/photo-1081.jpg" alt="Grey linen on a bed"></div></div></div></section></main></body></html>`;
  const facts = (f) => of(f, 'cramped').filter((x) => /#close .*heading block sits \d+px above/.test(x.msg)).map((x) => x.msg);
  const good = await rules('close-split', P(''), ['--no-motion', '--rules-widths', '1440,390']);
  assert.deepEqual(facts(good), [], 'the split close as the kit ships it: ' + show(of(good, 'cramped')));
  const bad = await rules('close-split-old', P('.close__panel > .close__facts { margin-top: 0 !important; }'), ['--no-motion', '--rules-widths', '1440,390']);
  assert.ok(facts(bad).length >= 1, 'the facts at the old 24px gap should FAIL cramped: ' + show(of(bad, 'cramped')));
  ok('cramped: the split close keeps its facts 40px under the heading block at 1440 and 390; at the old 24px gap it FAILs');
}
// ---------------------------------------------------------------- fix-21 item 4: the relay scene's caption band
// r12 Oriel: in the band beside the window a place name set at 8vw broke inside the word, and the six-word h2, held to
// 14ch, ran to three lines. The name is sized from the band and never cut; the heading takes the band's width. With the
// old sizes the name is cut again and the heading's box is the narrow one (a wide serif, an eight-letter name)
if (browser && want('relay-band')) {
  const id = 'window-relay-with-stamps';
  const names = ['Douro', 'Colares', 'Bairrada', 'Pico', 'Setubal'];
  let n = 0;
  const base = fs.readFileSync(path.join(SKILL, 'assets', 'scenes', id, 'demo.html'), 'utf8').replace(/(href|src)="\.\.\/\.\.\//g, '$1="assets/').replace(/(href|src)="\.\.\//g, '$1="assets/scenes/').replace(/(href|src)="(scene\.css)"/g, '$1="assets/scenes/' + id + '/$2"')
    .replace(/(wr-name">)[^<]*/g, (m, a) => a + names[n++ % names.length]).replace(/(<h2 class="wr-title"[^>]*>)[^<]*/, (m, a) => a + 'The list runs north to south');
  const band = (name, css) => inPage(name, base.replace('</head>', '<style>.wr-name, .wr-title { font-family: Georgia, serif !important; font-stretch: normal !important; } ' + css + '</style></head>'), async ({ ev }) => {
    for (let i = 0; i < 40 && !(await ev('!!document.documentElement.dataset.scenesReady').catch(() => false)); i++) await new Promise((r) => setTimeout(r, 200));
    await ev(`(() => { const s = document.querySelector('[data-big-scene]'); const r = s.getBoundingClientRect(); scrollTo(0, scrollY + r.top + Math.max(0, s.offsetHeight - innerHeight) * 0.5); })()`);
    await new Promise((r) => setTimeout(r, 1200));
    return ev(`(() => { const lines = (h) => { const r = document.createRange(); r.selectNodeContents(h); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; };
      const s = document.querySelector('[data-big-scene]'); const name = s.querySelector('.wr-piece.is-current .wr-name'); return { live: /is-live/.test(s.className), name: name ? name.textContent : '', nameLines: name ? lines(name) : 0, h2: lines(s.querySelector('.wr-title')), h2w: Math.round(s.querySelector('.wr-title').getBoundingClientRect().width) }; })()`);
  });
  const now = await band('relay-band', '');
  assert.ok(now.live && now.name && now.nameLines === 1 && now.h2 <= 2, 'the relay band as shipped: ' + JSON.stringify(now));
  const old = await band('relay-band-old', '[data-big-scene].is-live .wr-name { font-size: clamp(48px, 8vw, 150px) !important; overflow-wrap: break-word !important; } [data-big-scene].is-live .wr-title { max-width: 14ch !important; }');
  assert.ok(old.nameLines > 1 && old.h2w < now.h2w * 0.8, 'the old band sizes should cut the name and hold the heading to a narrower box: ' + JSON.stringify(old));
  ok(`the relay band: "${now.name}" on one line and the six-word h2 on ${now.h2} at 1440 in a wide serif; at the old sizes the name takes ${old.nameLines} lines and the h2 a box of ${old.h2w}px, not ${now.h2w}`);
}
console.log('round-10: all checks passed');
