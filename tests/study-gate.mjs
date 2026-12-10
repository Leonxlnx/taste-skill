#!/usr/bin/env node
// study-gate: the gate's study measures both ways (references/picture-idea.md): picture-cover, word-budget and scene-flat
// (scripts/study-checks.mjs, run here with a small stand-in for consistency.mjs's tab context in one headless Chrome),
// and scroll-many (scripts/lib/study-measure.mjs, static); and the reveal floor (scripts/rule-checks.mjs, run through
// consistency.mjs with the motion block only): the hero's load and two sections that move pass, one FAILs, and the same
// entrance on more than 70% of the sections WARNs motion-same.
//   TASTE_SKILL_TMP=<dir> node tests/study-gate.mjs [--no-motion]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCheck } from './run-check.mjs';
import { startChrome, CPU_GL } from '../skills/taste-skill/scripts/lib/browser.mjs';
import { createStaticServer, listenLocal } from '../skills/taste-skill/scripts/lib/serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const { studyMod } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'study-checks.mjs')).href);
const { studyStaticChecks, scrollExperiences, wordBudget } = await import(pathToFileURL(path.join(SKILL, 'scripts', 'lib', 'study-measure.mjs')).href);
const ok = (m) => console.log('ok - ' + m);

// ---------------------------------------------------------------- scroll-many, static
{
  const scene = '<section data-big-scene="sheets-tip-in-and-away"></section>';
  const many = studyStaticChecks('<main>' + scene + '<section data-architecture="pinned-chapter"></section></main>');
  assert.equal(many.length, 1, 'a scene and a held architecture: scroll-many');
  assert.equal(many[0].check, 'scroll-many');
  assert(/say why in the report/.test(many[0].fix), 'the WARN asks for the reason in the report');
  assert.equal(studyStaticChecks('<main>' + scene + '<section data-three-track><div data-three="product-turn"></div></section></main>').length, 1, 'a scene and a pinned three piece: scroll-many');
  assert.equal(studyStaticChecks('<main>' + scene + '<section data-architecture="index-first"></section></main>').length, 0, 'an architecture that holds nothing beside a scene is fine');
  assert.equal(studyStaticChecks('<main><section data-architecture="sticky-spine"></section></main>').length, 0, 'one held architecture alone is fine');
  assert.equal(studyStaticChecks('<main>' + scene + '<section data-big-scene="through-the-openings"></section></main>').length, 0, 'two scenes are big-many\'s, not scroll-many\'s');
  assert.equal(studyStaticChecks('<main><!-- <section data-architecture="pinned-chapter"></section> -->' + scene + '</main>').length, 0, 'a comment is not a stage');
  assert.equal(scrollExperiences('<section data-three-track><div data-three="terrain-flyover"></div></section>')[0].id, 'terrain-flyover');
  // fix-42 item 5 (r20 Halde): the page's architecture on <html> holds #glazes, and the pinned three piece is #glazes too:
  // one section, one scroll experience
  const halde = '<html data-architecture="pinned-chapter"><body><main><section id="shop"></section><section id="glazes" data-ar-track data-three-track data-big="thrown-piece"><div class="ar-stage"><div data-three="thrown-piece"></div></div></section><section id="sets"></section></main></body></html>';
  assert.deepEqual(studyStaticChecks(halde), [], 'a held stage and a pinned piece on one section count once: ' + JSON.stringify(studyStaticChecks(halde)));
  assert.deepEqual(scrollExperiences(halde).map((x) => `${x.kind} ${x.id} ${x.section}`), ['architecture + pinned three pinned-chapter + thrown-piece #glazes']);
  const two = halde.replace('<section id="sets"></section>', '<section id="sets" data-three-track><div data-three="product-turn"></div></section>');
  const T = studyStaticChecks(two);
  assert(T.length === 1 && /2 big scroll experiences/.test(T[0].msg) && /on #glazes/.test(T[0].msg) && /pinned three product-turn/.test(T[0].msg), 'a second pinned piece on another section still WARNs: ' + JSON.stringify(T));
  assert.equal(studyStaticChecks('<main>' + scene + '<section data-architecture="pinned-chapter"></section></main>').length, 1, 'a scene and an architecture on two sections still WARN');
  ok('scroll-many: a scene beside a held architecture or a pinned three piece WARNs; a calm architecture, one stage alone, two scenes (big-many), comments, and a held stage with its pinned piece on one section (Halde) do not');
}

// ---------------------------------------------------------------- the browser measures
const words = (n) => Array.from({ length: n }, (_, i) => ['clay', 'kiln', 'glaze', 'bowl', 'wheel', 'ash', 'plate', 'cup'][i % 8]).join(' ');
const pic = (w, h, style = '') => `<img alt="" width="${w}" height="${h}" style="display:block;${style}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'%3E%3Crect width='100%25' height='100%25' fill='%23887766'/%3E%3C/svg%3E">`;
const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Halde: stoneware</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f6f3ee} section{min-height:100vh;padding:120px 80px;box-sizing:border-box} h1{font-size:64px;margin:0} h2{font-size:40px;margin:0 0 24px} p{max-width:60ch}
  .bleed{padding:0} .bleed img{width:100%;height:100vh;object-fit:cover} .short{min-height:0} .ground{background:#53614f;color:#fff} .word{font-size:14vw;line-height:1;margin:0;white-space:nowrap} nav,footer{padding:24px 80px}
</style></head><body><nav><a href="#">Halde</a> <a href="#">Shop</a></nav><main>${body}</main><footer><p>${words(40)}</p></footer></body></html>`;
// flat: a boxed photo on a pale ground, four sections of one scale, too many words
const flat = page(`<section class="hero"><h1>Glazed in clay</h1><p>${words(30)}</p>${pic(320, 220)}</section>`
  + [1, 2, 3, 4, 5].map((i) => `<section><h2>Section ${i}</h2><p>${words(60)}</p><p>${words(55)}</p>${i === 2 ? pic(300, 200) : ''}</section>`).join(''));
// picture-led: the hero is a picture, a full-bleed band and a grounds-kit ground return, a page-wide word, few words
const full = page(`<section class="hero bleed" style="position:relative">${pic(1440, 900, 'width:100%;height:100vh;object-fit:cover')}<h1 style="position:absolute;left:80px;bottom:120px;color:#fff">Glazed in clay</h1></section>`
  + `<section class="short"><h2>Four glazes</h2><p>${words(30)}</p></section>`
  // (each full-bleed band carries its own line: clean-8b item 2, wordless-screen)
  + `<section class="bleed" style="position:relative">${pic(1440, 900)}<p style="position:absolute;left:80px;bottom:80px;color:#fff;font-size:28px;margin:0">The kiln at six</p></section>`
  + `<section class="ground" data-ground="topo"><h2>Made in Lisbon</h2><p>${words(25)}</p></section>`
  + `<section class="bleed" style="position:relative">${pic(1440, 900)}<p style="position:absolute;left:80px;bottom:80px;color:#fff;font-size:28px;margin:0">Ash glaze, fired twice</p></section>`
  + `<section class="short"><p class="word">Stoneware</p></section>`
  + `<section class="short"><h2>Order a set</h2><p>${words(20)}</p></section>`);
const tmpBase = process.env.TASTE_SKILL_TMP || os.tmpdir();
const dir = fs.mkdtempSync(path.join(tmpBase, 'study-gate-'));
fs.writeFileSync(path.join(dir, 'flat.html'), flat);
fs.writeFileSync(path.join(dir, 'full.html'), full);
fs.writeFileSync(path.join(dir, 'privacy.html'), flat.replace('Glazed in clay', 'Privacy'));
// a photo beside a paper ground (the grounds kit's surface, painted as a repeating tile): only the photograph's box counts;
// a full-bleed duotone ground (role picture, painted across its box): the whole box counts
const tile = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect width='64' height='64' fill='%23efe9df'/%3E%3Ccircle cx='9' cy='13' r='1' fill='%23d9d0c2'/%3E%3C/svg%3E")`;
const field = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1440' height='900'%3E%3Crect width='100%25' height='100%25' fill='%2335506a'/%3E%3Ccircle cx='900' cy='420' r='300' fill='%23c9a86a'/%3E%3C/svg%3E")`;
fs.writeFileSync(path.join(dir, 'beside.html'), page(`<section class="hero ground" data-ground="paper" style="background-image:${tile};background-size:64px 64px;background-repeat:repeat;display:flex;gap:64px;align-items:center"><div><h1>Glazed in clay</h1><p>${words(14)}</p></div>${pic(620, 560)}</section>`
  + `<section class="short"><h2>Order</h2><p>${words(20)}</p></section>`));
fs.writeFileSync(path.join(dir, 'duotone.html'), page(`<section class="hero ground" data-ground="duotone" style="background-image:${field};background-size:100% 100%;background-repeat:no-repeat;color:#fff"><h1>Glazed in clay</h1><p>${words(14)}</p></section>`
  + `<section class="short"><h2>Order</h2><p>${words(20)}</p></section>`));
// the new line (45%): a boxed photo over 40% of the first screen FAILs
fs.writeFileSync(path.join(dir, 'forty.html'), page(`<section class="hero" style="display:flex;gap:48px;align-items:center;padding-top:40px"><div><h1>Glazed in clay</h1><p>${words(10)}</p></div>${pic(780, 680)}</section><section class="short"><h2>Order</h2><p>${words(20)}</p></section>`));
// a type idea dealt (plan.json picture family type): the drawn wordmark's own box counts; the same hero without the plan's
// type idea does not count it
const mark = `<h1 class="tt-wordmark" aria-label="Halde"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 640" width="1300" height="640" role="img" aria-label="Halde" class="tt-wordmark-svg"><path fill="currentColor" d="M0 0h180v640h-180zM260 0h180v640h-180zM520 0h180v640h-180zM780 0h180v640h-180zM1040 0h180v640h-180z"/></svg></h1>`;
const typeled = page(`<section class="hero" style="padding-top:80px">${mark}<p>${words(10)}</p></section><section class="short"><h2>Order</h2><p>${words(20)}</p></section>`);
for (const [d, fam] of [['typeled', 'type'], ['typeless', 'photo']]) {
  fs.mkdirSync(path.join(dir, d, '.taste-skill'), { recursive: true });
  fs.writeFileSync(path.join(dir, d, 'index.html'), typeled);
  fs.writeFileSync(path.join(dir, d, '.taste-skill', 'plan.json'), JSON.stringify({ picture: { id: fam === 'type' ? 'type wordmark' : 'photo', family: fam } }));
}
// a full-bleed first screen over a page of text: the fold passes, the page-wide share WARNs
fs.writeFileSync(path.join(dir, 'foldonly.html'), page(`<section class="hero bleed" style="position:relative">${pic(1440, 900, 'width:100%;height:100vh;object-fit:cover')}<h1 style="position:absolute;left:80px;bottom:120px;color:#fff">Glazed in clay</h1></section>`
  + [1, 2, 3, 4, 5].map((i) => `<section class="short"><h2>Part ${i}</h2><p>${words(12)}</p></section>`).join('') + `<section><h2>Order</h2><p>${words(20)}</p></section>`));
fs.mkdirSync(path.join(dir, 'planned', '.taste-skill'), { recursive: true });
fs.writeFileSync(path.join(dir, 'planned', 'index.html'), full);
fs.writeFileSync(path.join(dir, 'planned', '.taste-skill', 'plan.json'), JSON.stringify({ words: { screens: 4, target: 60, lo: 50, hi: 80, warn: 75 } }));

const server = createStaticServer(dir, { page: path.join(dir, 'flat.html') });
const port = await listenLocal(server, 5790, 5799);
const chrome = startChrome({ base: path.join(tmpBase, 'study-gate-chrome'), args: ['--hide-scrollbars', ...CPU_GL, '--window-size=1440,900'] });
try {
  await chrome.ready;
  // a stand-in for consistency.mjs's per-module context: openTab, goto, eval, close, safe, waitReady
  const openTab = async ({ width = 1440, height = 900, mobile = false } = {}) => {
    const { targetId } = await chrome.call('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await chrome.call('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p, t = 90000) => chrome.call(m, p, sessionId, t);
    await S('Page.enable'); await S('Runtime.enable');
    await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    return {
      async goto(url) { await S('Page.navigate', { url }); for (let i = 0; i < 100; i++) { const r = await S('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true }); if (r.result.value === 'complete') break; await new Promise((x) => setTimeout(x, 100)); } },
      async eval(expression, t = 90000) { const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, t); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
      async close() { await chrome.call('Target.closeTarget', { targetId }); },
    };
  };
  const errors = [];
  const run = (file, type = 'place') => studyMod.run({ url: `http://127.0.0.1:${port}/${file}`, pageFile: path.join(dir, file), type, first: true, openTab, waitReady: async () => {}, safe: async (n, fn) => { try { return await fn(); } catch (e) { errors.push(n + ': ' + e.message); return null; } } });
  // (fix-40's walk: type-scale (was type-event), stage-cut, void-screen, forms-twice are tests/forty-pass.mjs's)
  const checks = (F) => F.filter((f) => !['type-event', 'stage-cut', 'void-screen', 'forms-twice'].includes(f.check)).map((f) => f.check).sort();

  const F1 = await run('flat.html');
  assert.deepEqual(errors, [], 'the module ran without a thrown check: ' + errors.join(' | '));
  assert.deepEqual(checks(F1), ['picture-cover', 'scene-flat', 'word-budget'], 'the flat page is told all three: ' + JSON.stringify(F1.map((f) => f.msg)));
  const pc = F1.find((f) => f.check === 'picture-cover');
  assert(pc.sev === 'FAIL' && pc.sel === '(the first screen)' && /first screen wants 45%/.test(pc.msg) && /waives the FAIL with its reason/.test(pc.fix), 'a boxed photo on a pale first screen FAILs picture-cover, waivable with a reason: ' + JSON.stringify(pc));
  assert(F1.filter((f) => f.check === 'word-budget').every((f) => f.sev === 'WARN' && /say[s]? why in the report/.test(f.fix)), 'word-budget is a WARN that asks for the reason in the report');
  assert(F1.find((f) => f.check === 'scene-flat').sev === 'WARN' && /0 of the 5 sections after the hero/.test(F1.find((f) => f.check === 'scene-flat').msg), 'scene-flat WARNs a page of five sections where nothing holds the screen: ' + JSON.stringify(F1.find((f) => f.check === 'scene-flat')));
  assert.notEqual(studyMod.quick, false, 'the block runs under --quick: the gate calls the checker with --quick');
  const cover = F1.find((f) => f.check === 'picture-cover').msg;
  ok('the flat boxed page: ' + F1.map((f) => f.check + ' (' + f.msg.slice(0, 90) + ')').join('; '));

  const F2 = await run('full.html');
  assert.deepEqual(checks(F2), [], 'the picture-led page WARNs nothing: ' + JSON.stringify(F2.map((f) => f.msg)));
  ok('the picture-led page (full-bleed hero, two full-bleed bands, a page-wide word, few words) WARNs nothing');

  const F6 = await run('foldonly.html');
  const pw = F6.find((f) => f.check === 'picture-cover');
  assert(pw && pw.sev === 'WARN' && pw.sel === '(the page)' && /the page wants 35%/.test(pw.msg), 'a full-bleed fold over a page of text WARNs the page-wide share only: ' + JSON.stringify(F6));
  const foldOf = (F) => { const f = F.find((x) => x.check === 'picture-cover'); return f ? +f.msg.match(/cover (\d+)% of the first screen/)[1] : 100; };
  const FB = await run('beside.html'), FD = await run('duotone.html');
  assert(foldOf(FB) >= 20 && foldOf(FB) < 35 && FB.some((f) => f.check === 'picture-cover' && f.sev === 'FAIL'), 'a photo beside a paper ground: only the photograph\'s box counts, so the fold FAILs: ' + JSON.stringify(FB.map((f) => f.msg)));
  assert(!FD.some((f) => f.check === 'picture-cover' && f.sev === 'FAIL'), 'a full-bleed duotone ground counts whole: ' + JSON.stringify(FD.map((f) => f.msg)));
  const F40 = await run('forty.html');
  assert(foldOf(F40) >= 35 && foldOf(F40) < 45 && F40.some((f) => f.check === 'picture-cover' && f.sev === 'FAIL'), 'a boxed photo over about 40% of the first screen FAILs at the 45% line: ' + JSON.stringify(F40.map((f) => f.msg)));
  const FT = await run('typeled/index.html'), FN = await run('typeless/index.html');
  assert(!FT.some((f) => f.check === 'picture-cover' && f.sev === 'FAIL'), 'the dealt type idea: the drawn wordmark\'s box counts, the type-led hero passes: ' + JSON.stringify(FT.map((f) => f.msg)));
  assert(FN.some((f) => f.check === 'picture-cover' && f.sev === 'FAIL'), 'the same hero with a photo idea dealt: the wordmark is no picture, it FAILs: ' + JSON.stringify(FN.map((f) => f.msg)));
  ok(`picture-cover at 45%: a boxed photo at ${foldOf(F40)}% FAILs; a dealt type idea's wordmark counts (pass), the same hero without it FAILs (${foldOf(FN)}%)`);
  ok(`picture-cover: a photo beside paper counts the photograph alone (${foldOf(FB)}% of the fold, FAIL); a painted duotone ground counts whole (pass)`);
  const F7 = await run('flat.html', 'portfolio');
  assert(F7.some((f) => f.check === 'picture-cover' && f.sev === 'FAIL'), 'a portfolio page is read too');
  ok('picture-cover: the first screen under 45% FAILs (place, product, service, portfolio); a full fold over a text page WARNs the page share');
  const F3 = await run('flat.html', 'software');
  assert(!checks(F3).includes('picture-cover'), 'picture-cover reads place, product, service and portfolio pages only');
  const F4 = await run('privacy.html');
  assert.deepEqual(checks(F4), [], 'a utility page is not read');
  const F5 = await run('planned/index.html');
  assert.deepEqual(checks(F5), ['word-budget'], 'the plan\'s own budget (plan.json words) is the one held: ' + JSON.stringify(F5.map((f) => f.msg)));
  assert(/the plan's budget/.test(F5[0].msg), 'it names the plan\'s budget');
  assert.equal(wordBudget(7).warn, 350);
  ok('picture-cover skips software pages, a utility page is not read, the plan.json budget wins over the section count');
  void cover;
} finally {
  await chrome.close(); server.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
// ---------------------------------------------------------------- the reveal floor and motion-same (rule-checks.mjs)
if (!process.argv.includes('--no-motion')) {
  const mdir = fs.mkdtempSync(path.join(tmpBase, 'study-gate-motion-'));
  const OTHERS = ['--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-area', '--no-basics', '--no-story', '--no-choices', '--no-rules', '--no-study', '--no-pictures2', '--no-phone2'];
  // a page of six content sections; `moves` maps a section's number to how it moves: rise (an entrance from 40px below,
  // fading in), fade (opacity only) or drift (a picture that follows the scroll by 160px there and back)
  const mpage = (moves) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Halde: stoneware</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#222;background:#f6f3ee} section{min-height:80vh;padding:128px 80px;box-sizing:border-box} h1{font-size:64px;margin:0} h2{font-size:40px;margin:0 0 24px}
  .hero *{animation:in .9s ease-out both} .hero p{animation-delay:.1s} .hero a{animation-delay:.2s;display:inline-block} @keyframes in{from{opacity:0;transform:translateY(24px)}}
  .rise{opacity:0;transform:translateY(40px);transition:opacity .9s ease-out,transform .9s ease-out} .fade{opacity:0;transition:opacity .9s ease-out} .in{opacity:1;transform:none}
  .drift{width:420px;height:260px;background:#8a7a66}
  a,button{transition:transform .2s} a:hover{transform:translateY(-2px)}
  @media (prefers-reduced-motion: reduce){.rise,.fade{opacity:1;transform:none;transition:none}.hero *{animation:none}}
</style></head><body><main><section class="hero"><h1>Glazed in clay</h1><p>Bowls and plates from Lisbon.</p><a href="#shop">Shop the bowls</a></section>
${[1, 2, 3, 4, 5, 6].map((i) => `<section id="s${i}"><div class="${moves[i] === 'rise' || moves[i] === 'fade' ? moves[i] : ''}"><h2>Glaze ${i}</h2><p>Ash and clay, fired twice.</p></div>${moves[i] === 'drift' ? '<div class="drift" data-drift></div>' : ''}</section>`).join('\n')}
</main><script>
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -25% 0px' });
document.querySelectorAll('.rise, .fade').forEach((e) => io.observe(e));
const d = document.querySelectorAll('[data-drift]');
const drift = () => d.forEach((e) => { const r = e.parentElement.getBoundingClientRect(); const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)); e.style.transform = 'translateY(' + (p * 160).toFixed(1) + 'px)'; });
addEventListener('scroll', drift, { passive: true }); drift();
</script></body></html>`;
  const motionOf = async (name, moves) => {
    const file = path.join(mdir, name + '.html');
    fs.writeFileSync(file, mpage(moves));
    const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), file, '--quick', '--type', 'place', '--widths', '1440', '--json', '--no-sweep', '--no-narrow', '--profile', path.join(mdir, 'profile'), '--out', path.join(mdir, name), ...OTHERS], mdir, 480000);
    if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + (r.error || r.stderr));
    const rep = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
    return rep.widths.flatMap((w) => w.findings).filter((x) => ['motion-missing', 'motion-same'].includes(x.check));
  };
  const show = (f) => JSON.stringify(f.map((x) => x.check + ': ' + x.msg));
  const reveals = (f) => f.filter((x) => x.check === 'motion-missing' && /content sections (reveal|move)/.test(x.msg));
  const same = (f) => f.filter((x) => x.check === 'motion-same');
  try {
    const all = await motionOf('all-same', { 1: 'rise', 2: 'rise', 3: 'rise', 4: 'rise', 5: 'rise', 6: 'rise' });
    assert.equal(reveals(all).length, 0, 'every section moving passes the floor: ' + show(all));
    assert.equal(same(all).length, 1, 'the same entrance on six of six sections WARNs motion-same: ' + show(all));
    assert.equal(same(all)[0].sev, 'WARN');
    assert(/say why in the report/.test(same(all)[0].fix) && /rise/.test(same(all)[0].msg), 'it names the entrance and asks for the reason: ' + show(all));
    const one = await motionOf('one-moves', { 3: 'rise' });
    assert.equal(reveals(one).length, 1, 'one section that moves FAILs the floor: ' + show(one));
    assert.match(reveals(one)[0].msg, /1 of 6 content sections reveal or move/);
    const two = await motionOf('two-move', { 2: 'rise', 4: 'drift', 5: 'fade' });
    assert.equal(reveals(two).length, 0, 'the hero and two sections that move (an entrance, a scroll detail) pass: ' + show(two));
    assert.equal(same(two).length, 0, 'mixed entrances on half the sections do not WARN: ' + show(two));
    ok('the reveal floor: every section rising passes it but WARNs motion-same (6 of 6 the same); one moving section FAILs; an entrance, a scroll detail and a fade on three of six pass with no WARN');
  } finally { fs.rmSync(mdir, { recursive: true, force: true }); }
}
console.log('study-gate: all checks passed');
