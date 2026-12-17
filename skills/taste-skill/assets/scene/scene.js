/* taste-skill scene.js - the runtime of the scene layer (assets/scene/scene.css, references/scene.md).

   A plain script: load it at the end of the body, after the kit's own scripts. It reads the scroll position once a
   frame and writes custom properties only; scene.css turns them into transforms, opacity and clip-path.

     html.scn-js                script is here
     html.scn-motion            no reduced motion: headings with .sc-rise rise once on arrival
     html.scn-on                768px and wider, a fine pointer, no reduced motion: scenes pin and scrub
     --p on [data-scrub]        0 to 1, eased toward the scroll position by about 12% a frame, written whenever it
                                changes while the element is near the screen. Ranges:
                                  pin    while the scene's .sc-stage is held (data-pin="<screens>", default 2)
                                  cover  from the top entering at the bottom of the screen to the top reaching the top
                                  leave  while the next section slides over this held one
     --f on .sc-fill            0 to 1 as the sentence crosses the screen (inside a pinned scene: over data-fill="a b"
                                of the pin, default ".1 .8"); the words are split into .sc-word spans
     --dy on .sc-depth/.sc-fore the offset in px that makes the picture move at --depth of the scroll speed
     --ground on <html>         the ground colour, mixed between the scenes' data-ground (a hex, a colour, a
                                --token, a palette role or tone by name: surface, inverse, brand, sage for --sage;
                                a grounds-kit surface name takes its flat base; an unknown name the page's own
                                ground) from 30% of a screen before a border to 15% after it, when the two
                                grounds are close (30 or less apart in CIELAB L*); two far grounds never mix
                                (a crossfade from a dark brown to white passes a flat mid-grey): the change cuts
                                at the section edge, which travels with the scroll (the new ground wipes in from
                                the bottom edge). The scenes on both sides of such a border paint their own ground
                                (data-sc-cut, --sc-g) with the ink that reads on it (data-sc-tone), and --ground
                                switches when the edge passes the middle of the screen;
                                html[data-ground-tone="dark|light"] says which ink reads on it: it changes where
                                the ground's contrast with both inks is equal; html[data-ground-mix] is set while two
                                grounds mix. A scene with a fixed data-tone and a data-ground keeps its own ground
                                (a cut, scene.css): its ink cannot follow a mixing ground
     --pin, --sc-h, --sc-g      sizes and colours read from the markup for scene.css

   Off scn-on (a phone, touch, reduced motion) every --p and --dy is removed: scene.css's default --p: 1 gives the
   finished state and nothing is pinned. The ground and the filling words keep running there (colour and opacity
   only); with reduced motion the words are simply full. window.tasteScene.refresh() re-measures. */
(() => {
  const d = document.documentElement;
  if (d.classList.contains('scn-js')) return;
  d.classList.add('scn-js');
  const EASE = .12;                       // share of the remaining distance a 60 Hz frame takes
  const MIX_BEFORE = .3, MIX_AFTER = .15; // the ground mixes over this much of a screen around a border
  const mqOn = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const mqMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const ROLES = '[data-scene="bleed"], [data-scene="display"], [data-scene="object"], [data-scene="screen"], [data-scene="split"], [data-scene="quiet"], [data-scene="practical"]';
  // the page's own sections: main's children and the sections a track wraps (day-journey, snap-chapters)
  const SECTIONS = 'main > section, main > article, main > div > section';

  /* ---- what the page holds ---- */
  const scrubs = $$('[data-scrub]').filter((el) => el.closest(ROLES)).map((el) => {
    const kind = ['pin', 'cover', 'leave'].includes(el.getAttribute('data-scrub')) ? el.getAttribute('data-scrub') : 'cover';
    const s = { el, kind, cur: -1, want: 0, live: true, snap: false, next: kind === 'leave' ? el.nextElementSibling : null, outs: $$('.sc-out', el) };
    const held = kind === 'cover' ? el.closest('[data-scrub="leave"]') : null;   // a part of a held scene: measured where it would be unheld
    if (held && held !== el) s.held = held;
    if (kind === 'pin') { const n = parseFloat(el.getAttribute('data-pin')); if (n > 0) el.style.setProperty('--pin', String(n)); }
    return s;
  });
  const scrubOf = new Map(scrubs.map((s) => [s.el, s]));
  const fills = $$('.sc-fill').map((el) => {
    const range = (el.getAttribute('data-fill') || '.1 .8').trim().split(/\s+/).map(Number);
    return { el, cur: -1, want: 1, live: true, snap: false, host: scrubOf.get(el.closest('[data-scrub="pin"]')) || null, a: range[0] || 0, b: range[1] > range[0] ? range[1] : 1 };
  });
  // a picture that travels in its frame (.sc-depth) only as the plan's one motion idea, marked data-move (clean-1 item 1)
  const depths = $$('.sc-depth, .sc-fore').filter((el) => el.classList.contains('sc-fore') || el.closest('[data-move]')).map((el) => ({ el, fore: el.classList.contains('sc-fore'), dy: 0, live: true, snap: false }));
  const rises = $$('.sc-rise');

  // the words of a filling sentence, each in its own span (inline children keep their place)
  for (const f of fills) {
    let i = 0;
    const walk = (node) => {
      for (const c of [...node.childNodes]) {
        if (c.nodeType === 1) { walk(c); continue; }
        if (c.nodeType !== 3 || !c.nodeValue.trim()) continue;
        const frag = document.createDocumentFragment();
        for (const part of c.nodeValue.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); continue; }
          const w = document.createElement('span'); w.className = 'sc-word'; w.style.setProperty('--i', String(i++)); w.textContent = part; frag.appendChild(w);
        }
        c.replaceWith(frag);
      }
    };
    walk(f.el);
    f.el.style.setProperty('--n', String(i));
  }

  // the grounds: any CSS colour, a --token, a palette tone by name or a grounds-kit surface name, read once through a
  // canvas so every notation ends as r g b. A name the page cannot paint never turns the page black (r17 Osteria:
  // data-ground="limewash" read as #000): it takes the page's own ground
  const tok = (el, name) => (getComputedStyle(el).getPropertyValue(name) || '').trim() || (getComputedStyle(d).getPropertyValue(name) || '').trim();
  const isColour = (v) => !!v && (typeof CSS === 'undefined' || !CSS.supports || CSS.supports('color', v));
  // the palette's roles by plain name (the tokens of system.css's palette block)
  const ROLE = { ground: ['--p-bg', '--bg'], page: ['--p-bg', '--bg'], bg: ['--p-bg', '--bg'], surface: ['--p-surface', '--surface'], card: ['--p-surface', '--card'],
    inverse: ['--p-inv-bg'], dark: ['--p-inv-bg'], ink: ['--p-ink', '--ink'], brand: ['--p-accent', '--accent'], accent: ['--p-accent', '--accent'], muted: ['--p-muted', '--muted'] };
  const pageGround = tok(d, '--p-bg') || tok(d, '--bg') || (document.body && getComputedStyle(document.body).backgroundColor) || '#fff';
  const resolve = (value, el) => {
    const v = (value || '').trim();
    if (!v) return '';
    if (/^--[\w-]+$/.test(v)) return tok(el, v);
    if (/^[a-z][\w-]*$/i.test(v) && !isColour(v)) {
      const w = v.toLowerCase();
      for (const t of ROLE[w] || []) { const x = tok(d, t); if (isColour(x)) return x; }
      // a tone of the palette by its own name (--sage, --p-sage, --ground-sage, --tone-sage)
      for (const t of ['--' + w, '--p-' + w, '--ground-' + w, '--tone-' + w]) { const x = tok(el, t); if (isColour(x)) return x; }
      // a grounds-kit surface (limewash, terrazzo, metal ...): its flat base, --gr-a on a .ground, else the page's ground
      const a = (getComputedStyle(el).getPropertyValue('--gr-a') || '').trim();
      return isColour(a) ? a : pageGround;
    }
    return isColour(v) ? v : pageGround;
  };
  const toRgb = (() => {
    let ctx = null;
    return (value, el) => {
      const v = resolve(value, el);
      if (!v) return null;
      const hex = /^#([0-9a-f]{6})$/i.exec(v);
      if (hex) return [0, 2, 4].map((n) => parseInt(hex[1].slice(n, n + 2), 16));
      try {
        ctx = ctx || Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
        // a value the canvas refuses leaves the sentinel: then the page's ground, never the black of a fresh canvas
        ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#010203'; ctx.fillStyle = v;
        if (ctx.fillStyle === '#010203' && !/^#010203$/i.test(v)) { if (v === pageGround) return null; ctx.fillStyle = pageGround; if (ctx.fillStyle === '#010203') return null; }
        ctx.fillRect(0, 0, 1, 1);
        return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
      } catch { return null; }
    };
  })();
  // a brand or accent field: data-ground names the accent (--p-accent, --accent, brand, accent, a --p-field tone), the
  // section is .ground-brand / .ground-accent, or its ground is the accent itself; it carries body text when a
  // paragraph or list item of 12 words or more under 24px stands straight on it (no panel, picture or app screen between)
  const accentRgb = (() => { const v = tok(d, '--p-accent') || tok(d, '--accent'); return v ? toRgb(v, d) : null; })();
  function brandStop(s) {
    const v = (s.el.getAttribute('data-ground') || '').trim();
    const brand = /^(--p-accent|--accent|brand|accent|--p-field[\w-]*|--p-brand[\w-]*)$/i.test(v) || s.el.matches('.ground-brand, .ground-accent') ||
      (accentRgb && s.rgb.every((c, i) => Math.abs(c - accentRgb[i]) <= 6));
    if (!brand) return false;
    const alpha = (c) => { if (!c || c === 'transparent') return 0; const m = /\/\s*([\d.]+)(%?)\s*\)$/.exec(c) || /^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\s*\)$/.exec(c); return m ? (m[2] ? +m[1] / 100 : +m[1]) : 1; };
    for (const p of s.el.querySelectorAll('p, li, dd, blockquote')) {
      if (p.closest('[aria-hidden="true"], [data-ui], [data-ground="screen"], figure')) continue;
      const cs = getComputedStyle(p);
      if (parseFloat(cs.fontSize) >= 24 || cs.display === 'none' || cs.visibility === 'hidden') continue;
      if ((p.textContent || '').trim().split(/\s+/).length < 12) continue;
      let clear = true;
      for (let a = p; a && a !== s.el; a = a.parentElement) { const c = getComputedStyle(a); if ((c.backgroundImage && c.backgroundImage !== 'none') || alpha(c.backgroundColor) >= .5) { clear = false; break; } }
      if (clear) { s.body = p; return true; }
    }
    return false;
  }
  // OKLab of sRGB and back (linear sRGB out): the field keeps its hue while its lightness moves
  const lin1 = (c) => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
  const gam1 = (v) => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055);
  const oklab = (rgb) => { const [r, g, b] = rgb.map(lin1);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), q = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * q, 1.9779984951 * l - 2.428592205 * m + .4505937099 * q, .0259040371 * l + .7827717662 * m - .808675766 * q]; };
  const linOf = ([L, A, B]) => { const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, q = (L - .0894841775 * A - 1.291485548 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * q, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * q, -.0041960863 * l - .7034186147 * m + 1.707614701 * q]; };
  function deepen(rgb, ink, need) {
    const lum = (c) => { const [r, g, b] = c.map(lin1); return .2126 * r + .7152 * g + .0722 * b; };
    const rat = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const li = lum(ink); if (rat(lum(rgb), li) >= need) return rgb;
    const [L, A, B] = oklab(rgb), C = Math.hypot(A, B), h = Math.atan2(B, A), down = li > lum(rgb);
    for (let k = 1; k <= 200; k++) {
      const L2 = down ? L - k * .004 : L + k * .004; if (L2 <= 0 || L2 >= 1) break;
      let c = C, out = null;
      for (let j = 0; j < 40 && !out; j++) { const v = linOf([L2, c * Math.cos(h), c * Math.sin(h)]); if (v.every((x) => x >= -1e-4 && x <= 1.0001)) out = v; else c *= .94; }
      if (!out) continue;
      const to = out.map((x) => Math.round(gam1(Math.min(1, Math.max(0, x)))));
      if (rat(lum(to), li) >= need) return to;
    }
    return rgb;
  }
  // every section takes the page ground unless dealt another (clean-8c item 3; r24 Kalkhof: a held stage's track and the
  // sections without data-scene kept the dark ground of the scene before them): the stops are the scenes with a
  // data-ground and every section of main after the hero (a track, a plain section), at its own data-ground or the page's
  const hero = $$('main > :is(section, div, article)')[0];
  const own = (el) => el !== hero && !el.contains(hero) && el.matches(SECTIONS);
  const stops = $$('[data-ground], ' + SECTIONS + ', footer').filter((el) => el !== d && (el.hasAttribute('data-ground') ? el.matches(ROLES + ', ' + SECTIONS + ', footer') : own(el)))
    .map((el) => ({ el, rgb: toRgb(el.getAttribute('data-ground') || '--p-bg', el) })).filter((s) => s.rgb);
  // a brand or accent field under body text keeps its hue and deepens until the text's ink reaches 7:1 (below)
  const deepAt = [];
  for (const s of stops) if (brandStop(s)) deepAt.push(s);
  // the grounds that are the brand colour itself (the accent named, a .ground-brand or .ground-accent, or its colour)
  const sameBrand = stops.filter((s) => /^(--p-accent|--accent|brand|accent)$/i.test((s.el.getAttribute('data-ground') || '').trim()) || s.el.matches('.ground-brand, .ground-accent') || (accentRgb && s.rgb.every((c, i) => Math.abs(c - accentRgb[i]) <= 6)));
  for (const s of stops) s.el.style.setProperty('--sc-g', 'rgb(' + s.rgb.join(' ') + ')');
  if (stops.length) d.classList.add('scn-ground');

  // the two inks and where the ink changes: at the ground whose contrast with the dark ink equals its contrast with
  // the light ink (WCAG relative luminance), so the words never sit on the wrong side of the middle. A hand-over
  // between a light and a dark ground still passes a stretch where neither ink reaches 7:1; it lasts a few percent of
  // a screen and its worst point is the same for both inks (about 3.9:1 for near-black and near-white inks).
  const lin = (c) => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
  const relLum = (rgb) => .2126 * lin(rgb[0]) + .7152 * lin(rgb[1]) + .0722 * lin(rgb[2]);
  const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  const inkOf = (name, fall) => { const v = tok(d, name); const hex = /^#([0-9a-f]{6})$/i.exec(v); return hex ? [0, 2, 4].map((n) => parseInt(hex[1].slice(n, n + 2), 16)) : (toRgb(v || fall, d) || toRgb(fall, d)); };
  const inkDark = inkOf('--sc-on-light', '#141414'), inkLight = inkOf('--sc-on-dark', '#f5f2ea');
  const lDark = relLum(inkDark), lLight = relLum(inkLight);
  const lMid = Math.sqrt((lDark + .05) * (lLight + .05)) - .05;
  const toneOf = (rgb, was) => { const l = relLum(rgb), h = .01; return l < lMid - (was === 'dark' ? -h : h) ? 'dark' : 'light'; };
  // the brand fields under body text (fix-39 item 2, r19 Tracewell: white body text on #d10a6d read 5.28:1 and the
  // builder darkened it by hand): the ink is the text's own on a field with its own ink (.ground-brand, data-tone,
  // data-own-ground), else the scene ink its tone takes; the field steps in OKLCH lightness away from that ink, hue
  // kept, chroma cut only to stay in sRGB, until the ink reads 7:1. A field with display type alone keeps its tone.
  for (const s of deepAt) {
    const own = s.el.matches('.ground-brand, .ground-accent, .ground-inverse, [data-tone], [data-own-ground]');
    const ink = own ? toRgb(getComputedStyle(s.body).color, s.el) : (toneOf(s.rgb) === 'dark' ? inkLight : inkDark);
    if (!ink) continue;
    const to = deepen(s.rgb, ink, 7.05);
    // (a scene section paints --sc-g or the live ground; a footer on a .ground-brand paints its own --bg)
    if (to !== s.rgb) { s.rgb = to; s.el.style.setProperty('--sc-g', 'rgb(' + to.join(' ') + ')'); s.el.setAttribute('data-field-deep', ''); if (!s.el.matches(ROLES)) s.el.style.setProperty('--bg', 'rgb(' + to.join(' ') + ')'); }
  }
  // one brand ground a page (clean-4 item 2; r22 Osteria: a bright red display field beside a deeper red booking field,
  // two reds): when a brand field deepens under its body text, every ground of the page that is the brand colour takes
  // that one tone, the deepest the text needed; it is written on <html> as --p-brand-ground for the kit's .ground-brand
  // boxes outside the scenes (system.js). A --p-field or --p-brand tone of its own keeps its colour.
  const toned = deepAt.filter((s) => s.el.hasAttribute('data-field-deep'));
  if (toned.length) {
    const far = (s) => (accentRgb ? s.rgb.reduce((t, c, i) => t + Math.abs(c - accentRgb[i]), 0) : 0);
    const tone = toned.reduce((a, s) => (far(s) > far(a) ? s : a)).rgb;
    for (const s of sameBrand) {
      if (s.rgb.join() === tone.join()) continue;
      s.rgb = tone; s.el.style.setProperty('--sc-g', 'rgb(' + tone.join(' ') + ')'); s.el.setAttribute('data-field-deep', '');
      if (!s.el.matches(ROLES)) s.el.style.setProperty('--bg', 'rgb(' + tone.join(' ') + ')');
    }
    d.style.setProperty('--p-brand-ground', 'rgb(' + tone.join(' ') + ')');
  }
  const mixAt = (a, b, e) => a.map((c, i) => c + (b[i] - c) * e);
  // far grounds cut, close grounds blend (fix-42 item 2, r20 Osteria: its dark brown and white mixed into a flat
  // mid-grey over two screens): a border between grounds more than CUT_L apart in CIELAB L* is a cut. Every scene of
  // the two grounds it parts (the scenes from one data-ground up to the next) paints its own ground and takes its ink
  // from it, so the edge between them is the hand-over and travels with the scroll
  const CUT_L = 30;
  const lStar = (rgb) => { const Y = relLum(rgb); return Y > .008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y; };
  const far = stops.map((s, j) => j > 0 && Math.abs(lStar(s.rgb) - lStar(stops[j - 1].rgb)) > CUT_L);
  if (far.some(Boolean)) {
    const cutSeg = new Set(); far.forEach((f, j) => { if (f) { cutSeg.add(j - 1); cutSeg.add(j); } });
    let si = -1;
    for (const el of $$(ROLES + ', ' + SECTIONS + ', footer[data-ground]').filter((x) => x.matches(ROLES + ', footer') || stops.some((s) => s.el === x))) {
      if (si + 1 < stops.length && stops[si + 1].el === el) si++;
      const k = Math.max(0, si); if (!cutSeg.has(k)) continue;
      const rgb = stops[k].rgb;
      el.setAttribute('data-sc-cut', ''); el.setAttribute('data-sc-tone', toneOf(rgb));
      if (stops[k].el !== el) el.style.setProperty('--sc-g', 'rgb(' + rgb.join(' ') + ')');
    }
  }
  // every hand-over between two neighbouring grounds, with the worst contrast its live ink reaches on the way
  // (the gate reads this: ground-mix); a cut is read on its two grounds, each with its own ink
  const handovers = () => stops.slice(1).map((s, j) => {
    const a = stops[j].rgb, b = s.rgb; let worst = 99, at = 0;
    const read = (g) => ratio(relLum(g), toneOf(g) === 'dark' ? lLight : lDark);
    if (far[j + 1]) { const ka = read(a), kb = read(b); worst = Math.min(ka, kb); at = ka <= kb ? 0 : 1; }
    else for (let i = 0; i <= 100; i++) { const g = mixAt(a, b, i / 100), k = read(g); if (k < worst) { worst = k; at = i / 100; } }
    return { from: stops[j].el.id || stops[j].el.getAttribute('data-scene') || stops[j].el.tagName.toLowerCase(), to: s.el.id || s.el.getAttribute('data-scene') || s.el.tagName.toLowerCase(), worst: Math.round(worst * 100) / 100, at, cut: !!far[j + 1] };
  });

  /* ---- the frame: reads, then writes ---- */
  let on = false, raf = 0, last = 0, lastY = -1, lastGround = '', lastTone = '';
  const set = (el, k, v) => el.style.setProperty(k, v);

  function frame(now) {
    raf = 0;
    const vh = innerHeight, y = scrollY;
    const dt = last ? Math.min(100, Math.max(1, now - last)) : 16.7; last = now;
    const k = 1 - Math.pow(1 - EASE, dt / 16.667);
    const jump = lastY < 0 || Math.abs(y - lastY) > vh * 2.5;   // an anchor, a reload, the End key: land, do not travel
    lastY = y;

    // reads
    if (on) {
      for (const s of scrubs) {
        if (!s.live && !s.snap && s.cur >= 0) continue;
        const r = s.el.getBoundingClientRect();
        if (s.kind === 'pin') s.want = clamp(-r.top / Math.max(1, r.height - vh));
        else if (s.kind === 'cover') {
          let top = r.top;
          if (s.held && s.held.nextElementSibling) { const h = s.held.getBoundingClientRect(); top -= h.top - (s.held.nextElementSibling.getBoundingClientRect().top - h.height); }
          s.want = clamp((vh - top) / vh);
        }
        else { const n = s.next ? s.next.getBoundingClientRect().top : vh; s.want = clamp((vh - n) / vh); s.past = n <= 0; }
      }
      for (const t of depths) {
        if (!t.live && !t.snap) continue;
        const r = t.el.getBoundingClientRect(), cs = getComputedStyle(t.el);
        const depth = parseFloat(cs.getPropertyValue('--depth')) || (t.fore ? 1.15 : .88);
        const mid = r.top + r.height / 2 - (t.fore ? t.dy : 0);
        let dy = (depth - 1) * (mid - vh / 2);
        if (!t.fore) { const room = ((parseFloat(cs.getPropertyValue('--depth-scale')) || 1.16) - 1) / 2 * r.height; dy = clamp(dy, -room, room); }
        t.want = Math.round(dy * 10) / 10;
      }
    }
    const motion = mqMotion.matches;
    for (const f of fills) {
      if (!motion) { f.want = 1; continue; }
      if (f.host && on) { f.want = clamp((Math.max(0, f.host.want) - f.a) / (f.b - f.a)); continue; }
      if (!f.live && !f.snap && f.cur >= 0) continue;
      const r = f.el.getBoundingClientRect();
      f.want = clamp((vh * .86 - r.top) / (vh * .7));
    }
    const edges = stops.map((s) => s.el.getBoundingClientRect().top);

    // writes
    let moving = false;
    const ease = (s) => {
      const first = s.cur < 0 || jump || s.snap; s.snap = false;
      const next = first ? s.want : s.cur + (s.want - s.cur) * k;
      const v = Math.abs(next - s.want) < .0005 ? s.want : next;
      if (v === s.cur) return false;
      s.cur = v; if (v !== s.want) moving = true;
      return true;
    };
    if (on) {
      for (const s of scrubs) {
        if (ease(s)) set(s.el, '--p', s.cur.toFixed(4));
        if (s.kind === 'leave') s.el.toggleAttribute('data-sc-past', !!s.past);
        for (const o of s.outs) o.toggleAttribute('data-sc-gone', s.cur >= (parseFloat(getComputedStyle(o).getPropertyValue('--out')) || .2));
      }
      for (const t of depths) if (t.want !== t.dy && t.want != null) { t.dy = t.want; set(t.el, '--dy', t.dy + 'px'); }
    }
    for (const f of fills) {
      if (f.host && on) { f.cur = -1; if (f.host.cur !== f.host.want) moving = true; const v = clamp((f.host.cur - f.a) / (f.b - f.a)).toFixed(4); if (v !== f.shown) { f.shown = v; set(f.el, '--f', v); } continue; }
      if (ease(f)) { f.shown = null; set(f.el, '--f', f.cur.toFixed(4)); }
    }
    // the ground: each scene holds its colour; near a border it mixes with the next one (smoothstep), measured
    // against the middle of the screen
    if (stops.length) {
      const mid = vh / 2; let rgb = stops[0].rgb, mixing = false;
      for (let j = 1; j < stops.length; j++) {
        // (a cut: the page's ground switches as the edge passes the middle; the scenes on both sides paint their own)
        if (far[j]) { if (edges[j] <= mid) rgb = stops[j].rgb.slice(); continue; }
        const t = clamp((mid - (edges[j] - vh * MIX_BEFORE)) / (vh * (MIX_BEFORE + MIX_AFTER)));
        if (t <= 0) continue;
        const e = t * t * (3 - 2 * t), n = stops[j].rgb;
        if (e < .995 && n.some((c, i) => Math.abs(c - stops[j - 1].rgb[i]) > 2)) mixing = true;
        rgb = mixAt(rgb, n, e);
      }
      rgb = rgb.map(Math.round);
      const g = 'rgb(' + rgb.join(' ') + ')';
      if (g !== lastGround) { lastGround = g; set(d, '--ground', g); }
      const tone = toneOf(rgb, lastTone);
      if (tone !== lastTone) { lastTone = tone; d.setAttribute('data-ground-tone', tone); }
      // while two grounds are mixing the words stand on neither one: html[data-ground-mix] says so (the gate reads the
      // ink's contrast on settled grounds, and the hand-over itself through ground-mix)
      d.toggleAttribute('data-ground-mix', mixing);
    }
    if (moving) ask();
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };

  /* ---- the mode ---- */
  function mode() {
    const want = mqOn.matches;
    d.classList.toggle('scn-motion', mqMotion.matches);
    if (want !== on) {
      on = want;
      d.classList.toggle('scn-on', on);
      for (const s of scrubs) { s.cur = -1; if (!on) { s.el.style.removeProperty('--p'); s.el.removeAttribute('data-sc-past'); for (const o of s.outs) o.removeAttribute('data-sc-gone'); } }
      for (const t of depths) { t.dy = 0; t.el.style.removeProperty('--dy'); }
      for (const f of fills) { f.cur = -1; f.shown = null; }
    }
    measure();
  }
  function measure() {
    for (const s of scrubs) if (s.kind === 'leave') set(s.el, '--sc-h', s.el.offsetHeight + 'px');
    last = 0; lastY = -1;
    if (raf) cancelAnimationFrame(raf);
    frame(performance.now());
  }

  /* ---- start and stop: only what is near the screen is measured ---- */
  if ('IntersectionObserver' in window) {
    const items = new Map();
    const near = new IntersectionObserver((entries) => {
      for (const e of entries) for (const it of items.get(e.target) || []) { it.live = e.isIntersecting; if (!e.isIntersecting) it.snap = true; }
      ask();
    }, { rootMargin: '60% 0px 60% 0px' });
    const watch = (el, it) => { if (!el) return; if (!items.has(el)) { items.set(el, []); near.observe(el); } items.get(el).push(it); };
    for (const s of scrubs) { watch(s.el, s); if (s.next) watch(s.next, s); }
    for (const f of fills) watch(f.el, f);
    for (const t of depths) watch(t.el, t);
    const arrive = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); arrive.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    rises.forEach((el) => arrive.observe(el));
  } else rises.forEach((el) => el.classList.add('is-in'));

  mode();
  mqOn.addEventListener('change', mode);
  mqMotion.addEventListener('change', mode);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  window.tasteScene = { refresh: measure, get on() { return on; }, handovers };
})();
