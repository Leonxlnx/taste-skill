// type-elements: the text treatments kit (assets/type), type.mjs pick/make and the drawn wordmark (lib/font.mjs).
// The wordmark part reads a TrueType face the system has (Arial, DejaVu Sans, Liberation Sans); without one it is skipped.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const skill = fileURLToPath(new URL('../skills/taste-skill/', import.meta.url));
const kit = path.join(skill, 'assets', 'type');
const T = await import(pathToFileURL(path.join(skill, 'scripts', 'type.mjs')).href);
const { readFont } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'font.mjs')).href);
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };

// 1. the kit: every treatment has its CSS block, the cut ones are gone, the wordmark leads
const ix = JSON.parse(fs.readFileSync(path.join(kit, 'index.json'), 'utf8'));
const css = fs.readFileSync(path.join(kit, 'type.css'), 'utf8'), js = fs.readFileSync(path.join(kit, 'type.js'), 'utf8');
ok(ix.budget === 2 && ix.treatments[0].id === 'wordmark', 'budget 2, wordmark first');
ok(ix.treatments.length <= 22, 'few treatments');
for (const t of ix.treatments) {
  ok(T.cssBlock(t.id), `${t.id}: a @tt block in type.css`);
  ok(t.says && t.when && t.never && t.fits, `${t.id}: says, when, never, fits`);
}
for (const id of Object.keys(ix.cut || {})) {
  ok(!css.includes(`@tt ${id} */`), `${id} cut from type.css`);
  ok(!ix.treatments.some((t) => t.id === id), `${id} cut from index.json`);
}
ok(!/tt-swap|tt-marquee|data-tt-count/.test(js + css), 'no swap, marquee or counter left in the kit');
ok(!/tt-hl|tt-smcp|tt-inletters/.test(js + css) && ix.cut['small-caps'] && ix.cut['picture-in-letters'], 'the treatments cut after rendering are gone (highlighter band, small caps, picture in letters)');
ok(!/<\/script/i.test(js), 'type.js can be inlined: no closing script tag in it');
ok(/\.tt-pull > p \{[^}]*max-width/.test(css) && !/nth-child\(odd\)/.test(css), 'the quote measure sits on the quote itself; tables without zebra fills');
ok(!/—/.test(css + js + JSON.stringify(ix)), 'no em dashes');

// 2. pick: at most two show treatments, the wordmark first where it fits, never two of one group or moment
for (const page of ['place', 'product', 'service', 'software', 'tech', 'gaming']) {
  const r = T.pick({ page, brief: 'fresh pasta, 12 hours, notes and a studio' });
  ok(r.shows.length >= 1 && r.shows.length <= 2, `${page}: one or two show treatments`);
  ok(r.shows[0].id === 'wordmark', `${page}: the wordmark leads`);
  const g = r.shows.map((s) => ix.treatments.find((t) => t.id === s.id).group);
  ok(new Set(g).size === g.length, `${page}: different groups`);
}

// 3. the wordmark from a system face
const faces = ['C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', '/Library/Fonts/Arial.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf'];
const face = faces.find((f) => fs.existsSync(f));
if (!face) console.log('type-elements: no system TrueType face found, the wordmark part is skipped');
else {
  const font = readFont(fs.readFileSync(face));
  ok(font.upm > 0 && font.glyphOf(97) > 0, 'reads the face (cmap)');
  const plain = T.wordmark(font, { name: 'Lime Hill' });
  ok(/^<svg [^>]*viewBox="0 0 [\d.]+ [\d.]+"/.test(plain.svg) && plain.svg.includes('aria-label="Lime Hill"') && plain.svg.includes('role="img"'), 'an SVG with a viewBox and its name');
  ok(/<path fill="currentColor" d="M[\d.]+ [\d.]+/.test(plain.svg) && !/NaN|undefined/.test(plain.svg), 'outlines as path data');
  const tight = T.wordmark(font, { name: 'Lime Hill', track: '-0.04' });
  ok(tight.width < plain.width, 'negative tracking makes it narrower');
  const joined = T.wordmark(font, { name: 'Lime Hill', join: 'Hi' });
  ok(joined.width < plain.width, 'a join pulls the pair together');
  const dot = T.wordmark(font, { name: 'Lime Hill', dot: 'i=disc' });
  ok(dot.marks === 1 && dot.svg.includes('var(--wm-mark,currentColor)'), 'the dot of the i becomes a form in --wm-mark');
  const mark = T.wordmark(font, { name: 'Lime Hill', mark: 'e=ring' });
  ok(mark.marks === 1 && /A[\d.]+ [\d.]+ 0 1 0/.test(mark.svg), 'a letter becomes a ring');
  ok(mark.width === plain.width && mark.height === plain.height, 'a replaced letter keeps its box: the same width (sidebearings) and height');
  const stamp = T.wordmark(font, { name: 'Post', mark: 'o=stamp' });
  ok((stamp.svg.match(/A[\d.]+ [\d.]+ 0 1 [01]/g) || []).length === 8 && stamp.width === T.wordmark(font, { name: 'Post' }).width, 'a stamp is two rings in the own box of the letter');
  // a cut keeps every letter legible: through e's terminal or a's closing bowl it is refused
  assert.throws(() => T.wordmark(font, { name: 'Lime Hill', cut: 'all@0.4' }), /hard to read; legible heights/); n++;
  assert.throws(() => T.wordmark(font, { name: 'Lime Hill', cut: 'all@1.2' }), /hard to read/); n++;
  const cut = T.wordmark(font, { name: 'Lime Hill', cut: 'L@0.5' });
  ok(cut.svg.includes('<mask id="wm-cut-lime-hill"') && cut.svg.includes('mask="url(#wm-cut-lime-hill)"') && cut.cut === 0.5, 'a cut through a stem is a mask');
  const stem = T.stemOf(font), aGlyph = { ch: 'a', cs: font.contours(font.glyphOf(97)) };
  ok(T.cutTrouble(font, [aGlyph], font.xHeight * 0.16, font.upm * 0.03, stem).length === 1, 'a cut at the foot of the a, where its bowl closes, is trouble');
  const dip = T.wordmark(font, { name: 'Halde', dip: '0.34' });
  ok(dip.svg.includes('clipPath id="wm-halde-lo"') && dip.svg.includes('var(--wm-mark,currentColor)') && dip.dip === 0.34 && !dip.svg.includes('<mask'), 'a dip is the lower part in the second ink, nothing removed');
  const st = T.wordmark(font, { name: 'Haus am Deich', stack: 'auto' });
  ok(st.lines.join('|') === 'Haus am|Deich' && st.scales[1] === 1 && st.scales[0] < 0.5 && (st.svg.match(/<svg /g) || []).length === 3, 'a lockup: the key word across the width, the rest small above it');
  ok(st.width === T.wordmark(font, { name: 'Deich' }).width, 'the lockup is as wide as its key word');
  // the move: spread, quiet for serious clients, the dot of an i rarely
  const pm = (name, brief, page) => T.pickMove(font, { name, brief, page, weight: 700 });
  ok(pm('Lime Hill', 'a lamp shop', 'place').move !== 'dot' && !T.dotTurn('Lime Hill'), 'the dot of an i is held when another move fits and it is not the turn of the name');
  ok(pm('Osteria Lume', 'pasta', 'place').move === 'dot', 'the dot of an i when the name itself says lamp (Lume)');
  ok(!['dot', 'mark'].includes(pm('Lime Post', 'tax advisers, stamp, lamp', 'service').move) && pm('Lime Post', 'tax advisers', 'service').serious, 'a serious client gets a quiet move');
  ok(pm('Tidewater Post', 'parcels', 'place').args.mark === 'o=stamp', 'a post office gets its postmark o');
  ok(pm('Haus am Deich', 'guesthouse', 'place').move === 'stack' && pm('Lime Hill', '', 'place').move !== 'stack', 'a lockup for a name with a joining word, not for two equal words');
  ok(pm('Kiln Glaze', 'pots glazed and dipped', 'product').move === 'dip', 'a glaze gives the dip');
  const names = ['Kalkwand', 'Osteria Lume', 'Halde', 'Haus am Deich', 'Saltmarsh Postal', 'Fieldnote', 'Lime Hill', 'Nordlicht', 'Bellwether', 'Kiln', 'Ostra', 'Mill Road'];
  ok(names.filter(T.dotTurn).length <= names.length / 3, 'the dot turn comes about one name in four');
  assert.throws(() => T.wordmark(font, { name: 'Lime', mark: 'z=disc' }), /not in the name/); n++;
  assert.throws(() => T.wordmark(font, { name: 'Lime', mark: 'L=star' }), /no form/); n++;
  ok(T.findTarget([...'Halde Hall'], 'H#2') === 6, 'targets count occurrences');
}
ok(/Fraunces is on the overused list/.test(T.overused('Fraunces', 'a guesthouse')) && T.overused('Fraunces', 'the client asks for Fraunces') === null && T.overused('Gloock', '') === null, 'the wordmark refuses an overused face unless the brief names it');
ok(ix.overused.faces.includes('Inter') && ix.overused.instead.length >= 6, 'overused faces listed with faces to use instead');

// 4. the reference and its pointers
const ref = fs.readFileSync(path.join(skill, 'references', 'type-elements.md'), 'utf8');
ok(ref.includes('type.mjs wordmark') && !/—/.test(ref), 'type-elements.md explains the wordmark');
ok(fs.readFileSync(path.join(skill, 'references/kit.md'), 'utf8').includes('type-elements.md'), 'references/kit.md points to it');
ok(T.googleCss('Bricolage Grotesque', { weight: 800, opsz: 96 }).endsWith('family=Bricolage+Grotesque:opsz,wght@96,800'), 'Google Fonts axes in order');
// 5. check: a page in headless Chrome (skipped without a browser or a system face)
const { findBrowser, startChrome, openTab } = await import(pathToFileURL(path.join(skill, 'scripts', 'lib', 'browser.mjs')).href);
let checked = false;
if (findBrowser() && face) {
  const os = await import('node:os');
  const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'type-check-'));
  try {
    fs.copyFileSync(face, path.join(tmp, 'f.ttf'));
    fs.writeFileSync(path.join(tmp, 'index.html'), `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>@font-face{font-family:Probe;src:url(f.ttf);font-weight:400;font-style:normal}body{margin:0;padding:16px;font:17px/1.5 Probe}
h1{font:400 64px/1.05 Probe;max-width:10ch}h2{font:400 32px/1.1 Probe}.wide{width:400px;height:10px}</style>
<h1>Notes that show what repeats across every single call</h1><h2>Two lines at most</h2>
<p>Text with <b>bold</b>, <em>italic</em> and <span style="font-variant-caps:all-small-caps">Small Caps</span>.</p>
<p class="tt-two-tone">a</p><p class="tt-statement">b</p><div class="tt-figure">12</div><div class="wide"></div>`);
    const r = await T.checkPage(path.join(tmp, 'index.html'), { root: tmp });
    const kinds = r.issues.map((i) => i.kind);
    ok(r.issues.some((i) => i.kind === 'lines' && /h1/.test(i.what) && i.at === 1440) && r.issues.some((i) => i.kind === 'lines' && i.at === 390) && !r.issues.some((i) => /h2/.test(i.what)), 'check: a headline in more than two lines at 1440 and 390, the short one passes');
    ok(r.issues.some((i) => i.kind === 'budget' && /3 show treatments/.test(i.what)), 'check: three show treatments are over the budget');
    ok(r.issues.some((i) => i.kind === 'face' && /Probe 700 not loaded/.test(i.what)) && r.issues.some((i) => i.kind === 'face' && /italic of Probe/.test(i.what)), 'check: faked bold and italic');
    const smcp = readFont(fs.readFileSync(face)).features().gsub.includes('smcp');
    ok(smcp ? !kinds.includes('caps') : r.issues.some((i) => i.kind === 'caps' && /faked/.test(i.what)), smcp ? 'check: the face has small caps, nothing to report' : 'check: faked small caps');
    ok(r.issues.some((i) => i.kind === 'overflow' && /div\.wide|div ""/.test(i.what)), 'check: overflow at 320 names what sticks out');
    ok(kinds.length === (smcp ? 6 : 7), 'check: nothing else reported (' + kinds.join(',') + ')');
    checked = true;
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
// Keep the actual nodes while a below-fold heading enters. The author can
// change a date mid-animation without a delayed restoration undoing the edit.
if (findBrowser()) {
  const chrome = startChrome({args: ['--disable-background-networking', '--disable-extensions', '--mute-audio']});
  try {
    await chrome.ready;
    const { call, evaluate } = await openTab(chrome);
    await call('Emulation.setDeviceMetricsOverride', { width: 820, height: 640, deviceScaleFactor: 1, mobile: false });
    await call('Emulation.setEmulatedMedia', { features: [{name:'prefers-reduced-motion', value:'no-preference'}, {name:'forced-colors',value:'none'}] });
    const report = await evaluate(async ({js,css}) => {
      const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const sheet = document.createElement('style');
      sheet.textContent = css + 'h2{font:40px/1.1 sans-serif;margin:0}main{padding:105vh 0 160vh}';
      document.head.append(sheet);
      document.body.innerHTML = '<h2 class="tt-lines">At the<br>top</h2><main>' +
        '<h2 class="tt-lines"><em>Friday</em><br>at the park</h2>' +
        '<h2 class="tt-lines">See the <a href="#dates">Friday tickets</a><br>and prices</h2>' +
        '<h2 class="tt-lines">Saturday</h2></main>';
      const headings = [...document.querySelectorAll('h2')], [,title,link] = headings;
      const original = title.firstElementChild, anchor = link.querySelector('a');
      let heard = 0, later;
      anchor.addEventListener('test', () => heard++);
      const height = document.querySelector('main').offsetHeight;
      const play = title.animate.bind(title);
      title.animate = (...args) => { later = play(...args); later.pause(); return later; };
      const script = document.createElement('script');
      script.textContent = js;
      document.head.append(script);
      await document.fonts.ready;
      await frame();
      const ready = original === title.firstElementChild && original.isConnected;
      title.scrollIntoView({block:'center'});
      for(let i=0; i<10 && !later; i++) await frame();
      anchor.focus({preventScroll:true});
      link.querySelector('a').dispatchEvent(new Event('test'));
      const moving = headings.map(el => el.getAnimations({subtree:true}).length);
      const during = document.querySelector('main').offsetHeight;
      const masked = later?.effect.getKeyframes().some(k=>k.clipPath?.startsWith('polygon('));
      original.textContent = 'Sunday';
      await frame();
      return {ready, changed:title.innerText, moving, stable:during===height, masked,
        active:document.activeElement===anchor, heard, stopped:title.getAnimations().length===0};
    }, {js,css});
    ok(report.ready && report.stable, 'heading retains markup, line breaks and section height');
    ok(report.masked && report.moving.join()==='0,1,0,0', 'reveal only the lower multiline title without a control');
    ok(report.active && report.heard===1, 'heading link keeps focus and listeners');
    ok(report.stopped && report.changed==='Sunday\nat the park', 'a live edit wins during motion');

    const navigation = await evaluate(async ({js}) => {
      const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      window.scrollTo(0,0);
      document.body.innerHTML = '<main><section id="film"><h2 class="tt-lines">First<br>screening</h2></section>' +
        '<section id="late" style="margin-top:130vh"><h2 class="tt-lines">Late<br>screening</h2></section></main>';
      const [first,second] = document.querySelectorAll('h2');
      const started = [];
      for (const el of [first,second]) {
        const play = el.animate.bind(el);
        el.animate = (...args) => {
          started.push(el.parentNode.id);
          const effect = play(...args);
          effect.pause();
          return effect;
        };
      }
      const script = document.createElement('script');
      script.textContent = js;
      document.head.append(script);
      await frame();
      await frame();
      location.hash = 'film';
      await frame();
      await frame();
      const landed = document.querySelector(':target') === first.parentNode && first.getBoundingClientRect().top < innerHeight;
      second.scrollIntoView({block:'center'});
      for(let i=0; i<10 && !started.includes('late'); i++) await frame();
      const active = second.getAnimations().length;
      location.hash = 'late';
      await frame();
      await frame();
      return {landed, started, active, end:second.getAnimations().length};
    }, {js});
    ok(navigation.landed && navigation.started.join() === 'late', 'a link to a section leaves its title readable on arrival');
    ok(navigation.active===1 && !navigation.end, 'a direct jump finishes a reveal already in progress');
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    const pictures = await evaluate(async ({js}) => {
      // Keep the actual width and height attributes. The full scan used to
      // occupy all 1195 pixels of height in a narrow row.
      const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1195"/>');
      document.body.innerHTML = '<ul class="tt-index" data-follow style="width:350px">' +
        ['Cat','Cockatoo','Kangaroo','Elephant'].map(name =>
          '<li><a href="#'+name+'"><span>'+name+'</span><img src="'+src+'" class="tt-index__pic" width="1500" height="1195" alt=""><span class="tt-index__meta">1887</span></a></li>'
        ).join('') + '</ul>';
      const script = document.createElement('script');
      script.textContent = js;
      document.head.append(script);
      await frame();
      const list = document.querySelector('ul');
      const small = [...document.images].every(img =>
        getComputedStyle(img).opacity==='1' && img.offsetHeight>0 && img.offsetHeight<100);
      list.style.width = '790px';
      window.scrollTo(0,0);
      const safe = [];
      for(const i of [1,3,0]) {
        document.links[i].focus();
        await frame();
        const pic = document.images[i], a = pic.getBoundingClientRect();
        const b = list.getBoundingClientRect();
        const clear = [...list.querySelectorAll('span')].every(label => {
          const r = label.getBoundingClientRect();
          return r.bottom<=a.top || r.top>=a.bottom || r.left>=a.right || r.right<=a.left;
        });
        safe.push(getComputedStyle(pic).opacity==='1' && document.activeElement===document.links[i] && clear &&
          a.top>=b.top-1 && a.bottom<=b.bottom+1 && a.right<=b.right+1 && a.left>=b.left-1);
      }
      return {small,safe};
    }, {js});
    ok(pictures.small, 'narrow lists resize the scan in both dimensions');
    ok(pictures.safe.every(Boolean), 'focused picture stays inside the list clear of names, including the last row');
  } finally { await chrome.close(); }
}
console.log(`type-elements: ${n} checks passed${face ? '' : ' (wordmark skipped)'}${checked ? '' : ' (check skipped: no browser)'}`);
