#!/usr/bin/env node
/*
  taste-skill motion-lint.mjs - finds the motion faults that can be read from the code, before a browser opens.
  Node 22, no packages. The rules it reads are in references/motion.md (Motion craft, Never).

    node <skill>/scripts/motion-lint.mjs <page.html | folder | .css | .js> [more files] [--kind <kind>] [--root <dir>] [--json] [--kit]

  It reads a page's own motion: its <style> blocks, style="" attributes, inline <script>s, and the stylesheets and
  scripts it links from its own folder. A link that starts at the site's root (/style.css) is read from --root, or from
  the page's folder without it. The kit's files (anything linked under assets/) are left out: they are linted
  on their own (node motion-lint.mjs <skill>/assets/motion/motion.css) and pass. --kit reads them as well.
  A .css or .js file given by name is read as it is.

  Levels:
    FAIL  fix it: transition: all, an entrance that starts slow (ease-in), scale(0), a layout property that animates,
          an animated page with no reduced-motion rule, a data-enter variant the kit does not have, a data-reveal and a
          data-scroll on one element, a data-reveal inside a block that reveals. The gate blocks on these.
    WARN  fix it, or keep it on purpose and say why in the report: a hover slower than 400ms, linear on a UI step, a
          curve that overshoots, an endless animation with no pause button, a staggered list; and the details of the
          studied pages (8 Dec): an entrance on linear or the default ease, an entrance over 50px, text held back over
          600ms, a hover with no transition, more than eight parts of a section entering each on its own, nearly every
          text block revealing on its own.
    INFO  look at it.
  Each finding has an id (motion-transition-all, motion-ease-in, ...), a count, examples (file:line and the code), a fix
  and, in --json, every hit. --json prints {files: [...]} and nothing else.
  Exit 0 no FAIL, 1 a FAIL in any file, 2 usage or an unreadable file.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const die = (m) => { console.error('motion-lint: ' + m); process.exit(2); };
const files = [];
let asJson = false, KIND = '', KIT = false, ROOT = '';
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--json') asJson = true;
  else if (a === '--kit') KIT = true;
  else if (a === '--kind' || a === '--page') { KIND = String(args[++i] || '').toLowerCase(); if (!/^(tech|software|gaming|product|place|service)$/.test(KIND)) die('--kind takes tech, software, gaming, product, place or service'); }
  else if (a === '--root') { ROOT = args[++i] || ''; if (!ROOT || ROOT.startsWith('--')) die('--root needs a folder'); }
  else if (a.startsWith('--')) die('unknown option ' + a);
  else files.push(a);
}
if (!files.length) die('usage: motion-lint.mjs <page.html | folder | .css | .js> [more] [--kind <kind>] [--root <dir>] [--json] [--kit]');

// the hero entrances the kit has (assets/motion/meta.json, entrances); "" and "off" are the default and the scene's hero
const ENTRANCES = new Set(['', 'fade', 'rise', 'words', 'settle', 'unveil', 'set-type', 'focus', 'exposure', 'aperture', 'line-blocks', 'doors', 'product-at-work', 'still', 'off', 'stagger']);

const LAYOUT = /^(width|height|min-width|min-height|max-width|max-height|top|left|right|bottom|inset|inset-[a-z-]+|margin|margin-[a-z-]+|padding|padding-[a-z-]+|block-size|inline-size|font-size|line-height|border-width|grid-template-[a-z]+)$/;
const clip = (s, n = 110) => { s = s.replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// ---------------------------------------------------------------- reading
const lineAt = (src, i) => { let n = 1; for (let k = 0; k < i && k < src.length; k++) if (src.charCodeAt(k) === 10) n++; return n; };
// comments become spaces of the same length, so every offset still points at its line
const blankComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));

/** CSS rules: { sel, decls, at, line } (nested rules get their parent's selector), and the @keyframes: { name, body, line } */
function parseCss(src, where, base = 1) {
  const s = blankComments(src), rules = [], frames = [];
  const walk = (from, to, sel, at) => {
    let i = from, start = from;
    while (i < to) {
      const c = s[i];
      if (c === '{') {
        const pre = s.slice(start, i).trim();
        let d = 1, j = i + 1;
        for (; j < to && d; j++) { if (s[j] === '{') d++; else if (s[j] === '}') d--; }
        const end = j - 1, line = base + lineAt(s, start + (s.slice(start, i).length - s.slice(start, i).trimStart().length)) - 1;
        if (/^@(-webkit-)?keyframes\b/i.test(pre)) frames.push({ name: pre.replace(/^@\S+\s*/, '').trim(), body: s.slice(i + 1, end), line, where });
        else if (pre.startsWith('@')) walk(i + 1, end, sel, (at ? at + ' ' : '') + pre);
        else {
          const own = pre.includes('&') || !sel ? pre : pre.split(',').map((p) => sel + ' ' + p.trim()).join(', ');
          const inner = s.slice(i + 1, end);
          // the declarations are the text outside any nested block
          let decls = '', dd = 0;
          for (const ch of inner) { if (ch === '{') dd++; if (!dd) decls += ch; if (ch === '}') dd--; }
          rules.push({ sel: own.replace(/&/g, sel || ''), decls, at: at || '', line, where });
          if (inner.includes('{')) walk(i + 1, end, own, at);
        }
        i = j; start = j; continue;
      }
      if (c === ';' || c === '}') start = i + 1;
      i++;
    }
  };
  walk(0, s.length, '', '');
  return { rules, frames, text: s };
}
const declsOf = (txt) => txt.split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const k = d.indexOf(':'); return k < 0 ? null : [d.slice(0, k).trim().toLowerCase(), d.slice(k + 1).trim()]; }).filter(Boolean);
const splitTop = (v) => { const out = []; let d = 0, cur = ''; for (const ch of v) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map((x) => x.trim()).filter(Boolean); };
const ms = (t) => { const m = String(t).match(/^(-?[\d.]+)(ms|s)$/i); return m ? parseFloat(m[1]) * (m[2].toLowerCase() === 's' ? 1000 : 1) : null; };
const EASING = /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)$|^(cubic-bezier|steps|linear)\(/i;
/** one item of a transition or animation shorthand: { prop|name, dur, delay, ease, count } */
function shorthand(item) {
  const toks = item.match(/[a-z-]+\([^)]*\)|[^\s]+/gi) || [];
  const o = { first: '', dur: null, delay: null, ease: '', count: '' };
  for (const t of toks) {
    const m = ms(t);
    if (m != null) { if (o.dur == null) o.dur = m; else o.delay = m; }
    else if (EASING.test(t)) o.ease = t;
    else if (/^(infinite|\d+(\.\d+)?)$/i.test(t)) o.count = t;
    else if (!o.first && !/^(normal|reverse|alternate|alternate-reverse|none|forwards|backwards|both|running|paused|var\(.*)$/i.test(t)) o.first = t;
  }
  return o;
}
// ease-in: starts slow and ends fast (the slope at the start under .6, at the end over 1.5); overshoot: y outside 0..1
function curve(e) {
  if (!e) return '';
  if (/^ease-in$/i.test(e)) return 'in';
  const m = e.match(/^cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)$/i);
  if (!m) return '';
  const [x1, y1, x2, y2] = m.slice(1).map(Number);
  if (y1 < 0 || y1 > 1 || y2 < 0 || y2 > 1) return 'over';
  const s0 = x1 > 0 ? y1 / x1 : 9, s1 = x2 < 1 ? (1 - y2) / (1 - x2) : 9;
  return s0 < 0.6 && s1 > 1.5 ? 'in' : '';
}
const isZeroScale = (v) => /\bscale\(\s*0(\.0+)?\s*(,\s*0(\.0+)?\s*)?\)|\bscale3d\(\s*0\s*,\s*0\b/i.test(v);
const UI_SEL = /:(hover|focus|focus-visible|focus-within|active)\b|\b(btn|button|nav|menu|tab|link|chip|pill|switch|check|field|input|select|toggle)\b/i;
const MEDIA_SEL = /\b(img|video|picture|frame__img|tile__media|m-zoom)\b/i;
const LOOP_SEL = /data-m-loop|data-ui|data-moment|data-fx|data-big-scene|\.loop|spinner|caret|marquee|ticker/i;
// (data-scene with a v2.5.5 scene role is a section's role, never the objects kit's scene mount)
const ENTRANCE_SEL = /data-enter|m-enter|m-rv|is-entering|data-moment|data-scene(?!\s*[~|^$*]?=\s*["']?(?:bleed|display|object|screen|split|quiet|practical)\b)|data-big-scene/i;
// 8 Dec (motion-detail): a page's own scroll entrance, by its usual names; text, by tag or class
const REVEAL_SEL = /(?:\b|-)(?:reveal|in-?view|is-visible|is-inview|fade-?in|fade-?up|appear|aos|animate-in|slide-up|m-rv)\b|\[data-(?:reveal|aos)\b/i;
const TEXT_SEL = /(?:^|[\s>+~,(])(?:h[1-6]|p)\b|\.(?:lead|title|headline|heading|intro|copy|text)\b/i;
const KIT_HOVER = /\.(?:btn|card|tile|pill|link|nav|menu|tab|chip|m-[\w-]+)\b/;
// a selector without its states: :not() and :has() groups go, an :is() or :where() of states only goes, then the bare
// states (a.x:is(:hover, :focus-visible)::after and a.x::after are one part)
// the part a selector lands on: its last class, id or tag (with a ::before or ::after), past any closing bracket
const lastTok = (s) => (String(s).match(/([.#]?[\w-]+(?:::[\w-]+)?)[^\w-]*$/) || [])[1] || '';
function selNorm(s) {
  let out = '';
  for (let i = 0; i < s.length;) {
    const m = /^:(is|where|not|has)\(/.exec(s.slice(i));
    if (!m) { out += s[i++]; continue; }
    let d = 0, j = i + m[0].length - 1;
    for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')' && --d === 0) break; }
    const inner = s.slice(i + m[0].length, j);
    if (!(m[1] === 'not' || m[1] === 'has' || /^(\s*:(hover|focus-visible|focus-within|focus|active)\s*,?)+$/.test(inner))) out += s.slice(i, j + 1);
    i = j + 1;
  }
  return out.replace(/:(?:hover|focus-visible|focus-within|focus|active)\b/g, '').replace(/\s+/g, ' ').trim();
}

// ---------------------------------------------------------------- one source of CSS
// 2.5.4 (the motion contract): a hover moves buttons, cards, links and pictures a little; a tilt, a move over 8px or a
// scale over 1.06 is still hover-shift
const pxOf = (v) => [...String(v).matchAll(/(-?[\d.]+)px/g)].map((m) => Math.abs(Number(m[1])));
function hoverFar(k, v) {
  if (k === 'rotate' || /\b(rotate[XYZ3d]*|skew[XY]?|perspective)\s*\(/i.test(v)) return true;
  if (pxOf(v).some((n) => n > 8)) return true;
  const sc = k === 'scale' ? v.trim().split(/\s+/) : [...v.matchAll(/scale[XY]?\(\s*([\d.]+)/gi)].map((m) => m[1]);
  return sc.some((n) => Math.abs(Number(n) - 1) > 0.06);
}
// a stagger step in ms from a delay value or a multiplier (80ms, .08s, i * 80, i * 0.08)
const stepMs = (v) => { const m = String(v).match(/([\d.]+)\s*(ms|s)?\b/); if (!m) return 0; const n = Number(m[1]); return m[2] === 's' || (!m[2] && n < 5) ? n * 1000 : n; };
function lintCss(src, where, base, F, ctx) {
  const { rules, frames } = parseCss(src, where, base);
  const hit = (id, r, code) => F(id, `${r.where}:${r.line}`, code);
  const named = new Map(frames.map((f) => [f.name, f]));
  const endlessSel = new Set(rules.filter((r) => /infinite/i.test(r.decls)).map((r) => r.sel));
  for (const r of rules) {
    const ds = declsOf(r.decls);
    if (/prefers-reduced-motion\s*:\s*reduce\b/.test(r.at)) continue;   // the reduced rules stop motion; they are no fault
    for (const [k, v] of ds) {
      const show = `${clip(r.sel, 60)} { ${k}: ${clip(v, 60)} }`;
      // Ignore disclosure panels and open-state indicators. Hover can change colour alone.
      if (/:hover/.test(r.sel) && !/:active|aria-expanded/.test(r.sel) && !(/::(?:before|after)/.test(r.sel) && /scaleX\(1\)/i.test(v)) &&
          /(?:button|\.btn\b|\.card\b|\.tile\b|\bsvg\b|\.chev\b|\.icon\b|\ba:hover)/i.test(r.sel) &&
          /^(transform|translate|rotate|scale)$/.test(k) && !/^(none|0(?:px)?|1)$/.test(v.trim()) && hoverFar(k, v)) hit('hover-shift', r, show);
      if (k === 'transition' || k === 'transition-property') {
        const items = k === 'transition' ? splitTop(v).map(shorthand) : splitTop(v).map((p) => ({ first: p }));
        for (const it of items) {
          const p = (it.first || (k === 'transition' && it.dur != null ? 'all' : '')).toLowerCase();
          if (p === 'all') hit('motion-transition-all', r, show);
          // Native details disclosure is a user-operated height change in the motion floor: the block-size of a
          // <details>'s ::details-content, in any scope (motion.css's .faq--fold and [data-own], a kit section's own
          // [data-pattern] list, a details with a class of its own: one platform disclosure, the same move)
          const disclosure = p === 'block-size' && /::details-content/.test(r.sel);
          if (LAYOUT.test(p) && !disclosure) hit('motion-layout', r, show);
          if (k !== 'transition') continue;
          const c = curve(it.ease);
          if (c === 'in') hit('motion-ease-in-ui', r, show);
          if (c === 'over') hit('motion-overshoot', r, show);
          // (a 0s step, a visibility or display flip, has no curve to see)
          if (/^linear$/i.test(it.ease) && it.dur !== 0 && !/^(visibility|display|content-visibility|overlay)$/.test(p) && UI_SEL.test(r.sel) && !LOOP_SEL.test(r.sel)) hit('motion-linear-ui', r, show);
          if (it.dur > 400 && UI_SEL.test(r.sel) && !MEDIA_SEL.test(r.sel) && !MEDIA_SEL.test(p) && !ENTRANCE_SEL.test(r.sel)) hit('motion-slow-ui', r, show);
        }
      }
      if (k === 'transition-timing-function' || k === 'animation-timing-function') {
        const c = curve(v.trim());
        if (c === 'in') hit(k.startsWith('anim') ? 'motion-ease-in' : 'motion-ease-in-ui', r, show);
        if (c === 'over') hit('motion-overshoot', r, show);
      }
      if (k === 'animation' || k === 'animation-name') {
        ctx.animates = true;
        for (const it of (k === 'animation' ? splitTop(v).map(shorthand) : splitTop(v).map((n) => ({ first: n })))) {
          const c = curve(it.ease);
          if (c === 'in') hit('motion-ease-in', r, show);
          if (c === 'over') hit('motion-overshoot', r, show);
          const inf = /infinite/i.test(it.count) || /animation-iteration-count\s*:\s*infinite/i.test(r.decls);
          if (inf && !LOOP_SEL.test(r.sel) && !/data-m-loop|data-ui-loop/.test(r.sel)) ctx.endless.push({ at: `${r.where}:${r.line}`, code: show });
          const f = named.get(it.first);
          if (f) { f.used = true; (f.users ||= []).push(r.sel); }
        }
      }
      // a positive delay per nth-child on something that plays once (a negative one, or one on a loop, only sets a loop's phase)
      if (k === 'will-change' && splitTop(v).some(p => /^(top|left|width|height)$/.test(p))) hit('motion-layout', r, show);
      // 2.5.4 (the motion contract): content staggers 60-90ms a step; a step over 120ms is still told
      if (k === 'animation-delay' && /nth-child|nth-of-type/.test(r.sel) && !/^-/.test(v.trim()) && !endlessSel.has(r.sel.replace(/:nth-(child|of-type)\([^)]*\)/g, ''))) {
        const nth = Number((r.sel.match(/:nth-(?:child|of-type)\(\s*(\d+)\s*\)/) || [])[1]) || 2;
        if (stepMs(v) / Math.max(1, nth - 1) > 120) hit('motion-stagger', r, show);
      }
      if (k === 'animation-delay' || k === 'transition-delay') { if (/var\(--(i|index|n|idx|delay-i)\)|calc\([^)]*var\(--(i|index|n|idx)\)/.test(v) && stepMs((v.match(/\*\s*([\d.]+\s*m?s?)/) || v.match(/([\d.]+\s*m?s)\s*\*/) || [0, '999ms'])[1]) > 120) hit('motion-stagger', r, show); }
      // 8 Dec (motion-detail; the studied entrances: a plain fade or a rise of 10 to 50px, 26px at the median, on an
      // ease-out): a page's own entrance on linear or the default ease, or travelling further
      const reveal = REVEAL_SEL.test(r.sel) && !/:hover|:focus|:active/.test(r.sel);
      if (reveal && (k === 'transition' || k === 'animation') && !/(transition|animation)-timing-function/.test(r.decls)) {
        for (const raw of splitTop(v)) {
          if (/var\(/.test(raw)) continue;
          const it = shorthand(raw), p = (it.first || '').toLowerCase();
          if (k === 'transition' && p && !/^(opacity|transform|translate|scale|clip-path|filter|all)$/.test(p)) continue;
          if (it.dur && (!it.ease || /^(ease|linear)$/i.test(it.ease))) { hit('motion-entrance-curve', r, show); break; }
        }
      }
      if (reveal && /^(transform|translate)$/.test(k) && pxOf(v).some((n) => n > 50)) hit('motion-entrance-far', r, show);
      if (TEXT_SEL.test(r.sel) && !LOOP_SEL.test(r.sel) && !/:hover|:focus|:active/.test(r.sel)) {
        const late = k === 'animation-delay' || k === 'transition-delay' ? Math.max(0, ...splitTop(v).map((x) => ms(x) || 0))
          : k === 'animation' ? Math.max(0, ...splitTop(v).map((x) => shorthand(x).delay || 0)) : 0;
        if (late > 600) hit('motion-late-text', r, show);
      }
      // a hover with no transition snaps: judged on the whole page (the transition may sit in another block)
      if (/^(transition|transition-property|transition-duration)$/.test(k)) for (const s of splitTop(r.sel)) ctx.trans.add(selNorm(s));
      if (/:hover/.test(r.sel) && /^(color|background|background-color|border-color|opacity|transform|translate|scale|box-shadow|text-decoration-color|fill|stroke)$/.test(k) && !ctx.hoverRules.has(r)) {
        ctx.hoverRules.add(r);
        ctx.hovers.push({ at: `${r.where}:${r.line}`, code: show, sels: splitTop(r.sel).filter((s) => /:hover/.test(s)).map(selNorm) });
      }
      if ((k === 'transform' || k === 'scale') && (isZeroScale(v) || (k === 'scale' && /^0(\.0+)?$/.test(v.trim())))) {
        // a scale(0) at rest under a state that never changes is no motion; one beside a transition or in a hidden state is
        if (/transition|animation/.test(r.decls) || /:not\(|is-|\[data-|:hover|:checked|aria-/.test(r.sel)) hit('motion-scale-zero', r, show);
      }
    }
  }
  for (const f of frames) {
    ctx.animates = true;
    const ds = [];
    // the declarations of every keyframe step
    f.body.replace(/\{([^}]*)\}/g, (_, d) => { ds.push(...declsOf(d)); return ''; });
    // Classify a named animation only when its selector identifies the phase.
    // The browser measures coverage, counts and actual pixel travel.
    for (const sel of (f.users || []).flatMap(s => s.split(','))) {
      const permitted = /\[data-(?:enter\s*=\s*["']?(?:set-type|line-blocks)|moment\s*=\s*["']?lines-rise)\b/.test(sel);
      if (permitted && (ctx.loud || /\[data-temper\s*=\s*["']?loud\b/.test(sel))) continue;
      if (/:hover|:active|:focus|aria-expanded|data-ui|data-m-loop/.test(sel)) continue;
      // 2.5.4 (the motion contract): a reveal brings the heading in as dealt, staggers the content 16px and a picture
      // 40px (motion.js); the hero enters as dealt. A heading cut into words or letters, a travel over
      // 32px or a blur is still told
      const blur = ds.some(([k,v]) => k === 'filter' && /blur\(/i.test(v));
      const travel = ds.some(([k,v]) => /^(translate|transform)$/.test(k) && [...v.matchAll(/(-?[\d.]+)px/g)].some(m => Math.abs(Number(m[1])) > 32));
      if (/\b(?:reveal|in-view|inview)\b/.test(sel)) {
        const fragmented = /h[1-6]\b[^,]*\b(?:word|char|letter)s?\b/i.test(sel);
        if (fragmented || travel || blur) hit('reveal-heavy', f, sel+' uses '+f.name);
      } else if ((blur || travel) && /(?:\.hero\b|\[data-enter\b|\.entrance\b)/.test(sel)) hit('entrance-heavy', f, sel+' uses '+f.name);
    }
    const bad = [...new Set(ds.filter(([k]) => LAYOUT.test(k)).map(([k]) => k))];
    if (bad.length) F('motion-layout', `${f.where}:${f.line}`, `@keyframes ${f.name} animates ${bad.join(', ')}`);
    // a sprite strip steps its sheet's background position (its nature); anything else moves by transform and opacity
    if (ds.some(([k]) => /^background-position/.test(k)) && (f.users || []).some((u) => !/\[data-sprite/.test(u))) F('motion-background', `${f.where}:${f.line}`, `@keyframes ${f.name} animates background-position`);
    if (ds.some(([k, v]) => (k === 'transform' && isZeroScale(v)) || (k === 'scale' && /^0(\.0+)?$/.test(v.trim())))) F('motion-scale-zero', `${f.where}:${f.line}`, `@keyframes ${f.name} starts or ends at scale 0`);
    for (const [k, v] of ds) if (k === 'animation-timing-function') { const c = curve(v); if (c === 'in') F('motion-ease-in', `${f.where}:${f.line}`, `@keyframes ${f.name}: ${k}: ${v}`); }
  }
  if (/prefers-reduced-motion/.test(src)) ctx.reduced = true;
}

// ---------------------------------------------------------------- one script
function lintJs(src, where, base, F, ctx) {
  const s = blankComments(src).replace(/(^|[^:])\/\/[^\n]*/g, (m, a) => a + ' '.repeat(m.length - a.length));
  const at = (i) => `${where}:${base + lineAt(s, i) - 1}`;
  const each = (re, fn) => { for (const m of s.matchAll(re)) fn(m); };
  if (/prefers-reduced-motion/.test(s)) ctx.reduced = true;
  // Web Animations: el.animate([...keyframes], {duration, easing})
  each(/\.animate\(\s*(\[[\s\S]{0,600}?\]|\{[\s\S]{0,300}?\})\s*,\s*(\{[\s\S]{0,300}?\}|\d+)/g, (m) => {
    ctx.animates = true;
    const kf = m[1], opt = m[2];
    const keys = [...kf.matchAll(/([a-zA-Z]+)\s*:/g)].map((k) => k[1].replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()));
    const bad = [...new Set(keys.filter((k) => LAYOUT.test(k)))];
    if (bad.length) F('motion-layout', at(m.index), `animate() moves ${bad.join(', ')}`);
    if (/(?<![a-z-])scale\(\s*0\s*\)|(?<![a-z-])scale\s*:\s*['"]?0['"]?\s*[,}]/i.test(kf)) F('motion-scale-zero', at(m.index), clip(m[0], 90));
    const e = (opt.match(/easing\s*:\s*['"`]([^'"`]+)['"`]/) || [])[1];
    const c = curve((e || '').trim());
    if (c === 'in') F('motion-ease-in', at(m.index), `animate(..., { easing: '${e}' })`);
    if (c === 'over') F('motion-overshoot', at(m.index), `animate(..., { easing: '${e}' })`);
    if (/iterations\s*:\s*Infinity/.test(opt)) ctx.endless.push({ at: at(m.index), code: clip(m[0], 90) });
  });
  // style writes: el.style.transition = 'all ...'; el.style.height = ... inside an animation frame
  each(/\.style\.transition\s*=\s*['"`]([^'"`]*)['"`]/g, (m) => {
    for (const it of splitTop(m[1]).map(shorthand)) {
      const p = (it.first || (it.dur != null ? 'all' : '')).toLowerCase();
      if (p === 'all') F('motion-transition-all', at(m.index), clip(m[0], 90));
      else if (LAYOUT.test(p)) F('motion-layout', at(m.index), clip(m[0], 90));
      if (curve(it.ease) === 'in') F('motion-ease-in-ui', at(m.index), clip(m[0], 90));
    }
  });
  // Inspect the callback, including a named function reused by a timer or animation frame.
  const functions = new Map();
  const bodyAt = i => {
    let depth = 1, quote = '';
    for (let j = i + 1; j < s.length; j++) {
      const ch = s[j];
      if (quote) { if (ch === '\\') j++; else if (ch === quote) quote = ''; continue; }
      if (/['"\x60]/.test(ch)) { quote = ch; continue; }
      if (ch === '{') depth++;
      if (ch === '}' && --depth === 0) return s.slice(i + 1, j);
    }
    return '';
  };
  each(/(?:\bfunction\s+(\w+)\s*\([^)]*\)|\b(?:const|let)\s+(\w+)\s*=\s*(?:\([^)]*\)|\w+)\s*=>)\s*\{/g, m => {
    functions.set(m[1] || m[2], bodyAt(m.index + m[0].length - 1));
  });
  each(/\b(requestAnimationFrame|setInterval|setTimeout)\s*\(\s*/g, m => {
    const start = m.index + m[0].length;
    const arg = s.slice(start, start + 600);
    const named = arg.match(/^(\w+)\s*[,)]/);
    const inline = arg.match(/^(?:function\s*\w*\s*\([^)]*\)|(?:\([^)]*\)|\w+)\s*=>)\s*/);
    if (!named && !inline) return;
    const pos = start + (inline?.[0].length || 0);
    const body = named ? functions.get(named[1]) || '' : s[pos] === '{' ? bodyAt(pos) : s.slice(pos).split(/[,;\n]/, 1)[0];
    if (m[1] === 'requestAnimationFrame') {
      const prop = body.match(/\.style\.(top|left|width|height)\s*=|\.style\.setProperty\(\s*['"](top|left|width|height)['"]/);
      if (prop) F('motion-layout', at(m.index), 'animation frame writes ' + (prop[1] || prop[2]));
    } else if (/\.(textContent|innerText|innerHTML)\s*=|\.replaceChildren\(/.test(body) ||
      (/\.classList\.(toggle|replace|add|remove)\(/.test(body) && (m[1] === 'setInterval' || /words?|text|slides?|headlines?|captions?|phrases?/i.test(body)))) {
      ctx.timed.push({ at: at(m.index), code: clip(m[0] + (named?.[1] || body), 100) });
    }
  });
  if (/createElement\(\s*['"]button['"]/.test(s) && /['"]Pause\b/i.test(s) && /addEventListener\(\s*['"]click/.test(s)) ctx.paused = true;
  // GSAP: an ease that starts slow on a from() or to() entrance, a scale of 0, a staggered list
  each(/gsap\.(from|to|fromTo)\s*\(([\s\S]{0,400}?)\)/g, (m) => {
    ctx.animates = true;
    if (/ease\s*:\s*['"`][a-z0-9]+\.in['"`]/i.test(m[2])) F('motion-ease-in', at(m.index), clip(m[0], 90));
    if (/\bscale\s*:\s*0\s*[,}]/.test(m[2])) F('motion-scale-zero', at(m.index), clip(m[0], 90));
    if (/\bstagger\s*:/.test(m[2]) && /\bscrollTrigger\b/.test(m[2]) && stepMs((m[2].match(/\bstagger\s*:\s*([\d.]+)/) || [0, '1'])[1]) > 120) F('motion-stagger', at(m.index), clip(m[0], 90));
    if (/\b(width|height|top|left|margin\w*|padding\w*)\s*:/.test(m[2].replace(/scrollTrigger\s*:\s*\{[^}]*\}/, ''))) F('motion-layout', at(m.index), clip(m[0], 90));
  });
  // a delay that grows with the index: a staggered list (delay: i * 80, `${i * 0.1}s`)
  each(/(delay|animationDelay|transitionDelay)\s*[:=]\s*[^,;}\n]*\b(i|index|idx|n|k)\s*\*\s*[\d.]+/g, (m) => {
    // the lines of a headline, its words, a number's digits and a hero's steps may follow one another
    if (!/\b(enter|hero|lines?|words?|digits?|steps?|blocks?)\b/i.test(s.slice(Math.max(0, m.index - 600), m.index)) && stepMs((m[0].match(/\*\s*([\d.]+)/) || [0, '1'])[1]) > 120) F('motion-stagger', at(m.index), clip(m[0], 90));
  });
  each(/\b(lenis|locomotive-scroll|LocomotiveScroll|ScrollSmoother)\b/g, (m) => F('motion-scroll-library', at(m.index), m[0]));
}

// ---------------------------------------------------------------- one file
const RULES = {
  'reveal-heavy': ['WARN', 'a scroll reveal moves too far, splits a heading or changes a photograph', 'keep the content whole and use opacity'],
  'entrance-heavy': ['WARN', 'a hero entrance scales, filters or clips its content', 'let the dealt data-enter on the hero move it (motion.js); an entrance of your own is one small rise of the copy'],
  'hover-shift': ['WARN', 'a hover moves the control or its icon', 'change the background, border or underline'],
  'motion-timed-text': ['FAIL', 'a timer changes the text without a pause control', 'use a button to advance, or provide a working pause button'],
  'motion-rotate-paragraph': ['FAIL', 'a rotating word is inside a paragraph', 'keep the paragraph still and use this effect only in an h1 or h2'],
  'motion-counter-still': ['FAIL', 'the resting counter shows zero before the script runs', 'put the final figure in the markup'],

  'motion-transition-all': ['FAIL', 'transition: all (or a shorthand with no property) animates whatever changes next, layout included', 'name the properties: transition: transform 150ms var(--m-ease), opacity 150ms var(--m-ease)'],
  'motion-ease-in': ['FAIL', 'an entrance or animation that starts slow and ends hard (ease-in): it feels late, then lands with a thud', 'use var(--m-ease-enter) for an entrance, var(--m-ease) for a UI step'],
  'motion-scale-zero': ['FAIL', 'something grows from scale 0: nothing in the world appears from nothing', 'start at scale .9 to .96 with opacity 0, or let it fade'],
  'motion-layout': ['FAIL', 'a layout property animates (width, height, top, left, margin, padding): every frame reflows the page and the neighbours jump', 'move it with transform (translate, scale) or a clip-path, and fade with opacity'],
  'motion-no-reduced': ['FAIL', 'the page animates on its own but has no prefers-reduced-motion rule', 'add @media (prefers-reduced-motion: reduce) { ... } that shows the finished frame: animation: none, transition-property: opacity, color'],
  'motion-enter-variant': ['FAIL', 'a hero data-enter value the kit does not have, ', 'use the entrance the plan dealt, one of assets/motion/meta.json (rise, words, settle, aperture, unveil, product-at-work, stagger; set-type and line-blocks on loud pages; still and fade on older pages)'],
  'motion-two-moves': ['FAIL', 'one element carries a data-reveal and a data-scroll: two moves on one thing (it rises while it drifts or zooms)', 'keep one: the data-scroll on the picture, the reveal on its frame or caption, never both on one element'],
  'motion-nested-reveal': ['FAIL', 'a data-reveal inside a block that itself reveals: the travels add up and the inner part waits on the outer', 'reveal the block or its parts, not both: drop the inner data-reveal, or move the outer one to the parts (data-reveal="stagger" on their parent)'],
  'motion-scroll-library': ['FAIL', 'a smooth-scroll library takes the scroll from the visitor', 'delete it: the page scrolls natively; a moment holds its section with position: sticky'],
  'motion-ease-in-ui': ['WARN', 'a UI transition that starts slow (ease-in): the control seems to hesitate', 'var(--m-ease): a fast start and a soft landing'],
  'motion-slow-ui': ['WARN', 'a hover, focus or press transition over 400ms: the control answers late', '130ms in and 150ms out; menus use 180ms'],
  'motion-linear-ui': ['WARN', 'linear timing on a UI step: it starts and stops like a machine', 'linear is for loops and drifts; a step takes var(--m-ease)'],
  'motion-overshoot': ['WARN', 'a curve that passes its mark (a y value outside 0 to 1): a bounce', 'no bounce on a page; a spring only for a thing the hand moves (a switch knob), at most 2% past the mark'],
  'motion-endless': ['WARN', 'an animation that never ends, outside a card loop, and no pause button on the page', 'run it 1 to 2 times, or put it in a [data-m-loop] panel (motion.js adds its pause button)'],
  'motion-endless-info': ['INFO', 'an animation that never ends (judged on the page that links this file: a pause button, or a card loop)', ''],
  'motion-no-reduced-info': ['INFO', 'no prefers-reduced-motion rule in this file (judged on the page that links it)', ''],
  'motion-background': ['WARN', 'an animation steps or slides a background position: only a sprite strip ([data-sprite], assets/expressive) moves its background, frame by frame', 'move it with transform and opacity; a sprite sheet goes on a [data-sprite] element with steps(n)'],
  'motion-entrance-curve': ['WARN', 'an entrance runs on linear or the default ease: it starts and stops like a machine, or crawls in late', 'an ease-out: cubic-bezier(.16, 1, .3, 1) (var(--m-out-ease)), or let data-reveal do it (motion.js)'],
  'motion-entrance-far': ['WARN', 'an entrance travels more than 50px: the studied entrances rise 10 to 50px (26px at the median), further reads as a slide-in', 'a rise of 16 to 32px with the fade, or the fade alone'],
  'motion-late-text': ['WARN', 'text waits more than 600ms before it starts to show: the visitor looks at an empty place', 'start it within 300ms; what arrives together is at most 240ms apart in all'],
  'motion-hover-snap': ['WARN', 'a hover changes colour, fill or position with no transition: it snaps', 'a transition on the part itself, for the property that changes: transition: background-color 150ms var(--m-ease)'],
  'motion-crowd': ['WARN', 'more than eight parts of one section enter each on its own: the screen arrives in pieces', 'one data-reveal="stagger" on their parent, or let the text stand and move the picture'],
  'motion-every-block': ['WARN', 'nearly every text block of the page reveals on its own: fade on everything (the studied pages reveal about a third of their sections)', 'reveal the heading and one group a section and let the rest stand; give a picture a scroll detail instead (data-scroll="drift")'],
  'motion-stagger': ['WARN', 'a list that comes in item after item with more than 120ms between the items: the last ones arrive late', 'keep the stagger and shorten its step to 60 to 90ms: data-reveal="stagger" on the list or grid does it (motion.js, 75ms apart, everything in place under reduced motion)'],
};
function lint(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const ext = path.extname(file).toLowerCase(), dir = path.dirname(file);
  const found = new Map();
  const F = (id, where, code) => { if (!found.has(id)) found.set(id, []); found.get(id).push({ where, code }); };
  const ctx = { animates: false, reduced: false, endless: [], timed: [], paused: false, kind: KIND, trans: new Set(), hovers: [], hoverRules: new Set() };
  const rel = (p) => path.relative(process.cwd(), p).split(path.sep).join('/') || p;
  if (ext === '.css') lintCss(raw, rel(file), 1, F, ctx);
  else if (ext === '.js' || ext === '.mjs') lintJs(raw, rel(file), 1, F, ctx);
  else {
    const html = raw.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
    const where = rel(file);
    ctx.loud = /<html\b[^>]*\bdata-temper\s*=\s*["']?loud\b/i.test(html);
    ctx.kind = KIND || ((html.match(/<html\b[^>]*\bdata-type="([a-z]+)"/i) || [])[1] || '').toLowerCase();
    for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) lintCss(m[1], where, lineAt(html, m.index), F, ctx);
    for (const m of html.matchAll(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/gi)) lintCss(`x{${m[2] ?? m[3]}}`, where, lineAt(html, m.index), F, ctx);
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/.test(m[1]) || /type\s*=\s*["']?(application\/(ld\+)?json|importmap|text\/template)/i.test(m[1])) continue;
      lintJs(m[2], where, lineAt(html, m.index), F, ctx);
    }
    // the page's own linked files, from its folder (the kit under assets/ is linted on its own, unless --kit)
    const linked = [...html.matchAll(/<link\b[^>]*rel=["']?stylesheet[^>]*>/gi)].map((m) => ['css', (m[0].match(/href=["']([^"']+)["']/i) || [])[1]])
      .concat([...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map((m) => ['js', m[1]]));
    for (const [t, href] of linked) {
      if (!href || /^(https?:)?\/\//i.test(href) || href.startsWith('data:')) { if (href && /lenis|locomotive/i.test(href)) F('motion-scroll-library', where, href); continue; }
      const ref = href.split(/[?#]/)[0];
      const p = ref.startsWith('/') ? path.join(path.resolve(ROOT || dir), ref) : path.resolve(dir, ref);
      const kit = /(^|\/)assets\//.test(p.replace(/\\/g, '/'));
      if (kit && !KIT) { if (/motion\.(css|js)$/.test(href)) ctx.reduced = true; continue; }
      let txt = ''; try { txt = fs.readFileSync(p, 'utf8'); } catch { continue; }
      if (t === 'css') lintCss(txt, rel(p), 1, F, ctx); else lintJs(txt, rel(p), 1, F, ctx);
    }
    ctx.paused ||= /class=["'][^"']*\bloop-pause\b|aria-label=["'](Pause|Play)\b|ui\.pausable\(|data-m-loop/i.test(html);
    const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, m => m.replace(/[^\n]/g, ' '));
    for (const p of markup.matchAll(/<p\b[^>]*>[\s\S]*?(?:<\/p>|(?=<(?:p|section|div|h[1-6])\b)|$)/gi)) {
      if (/\bdata-moment\s*=\s*["']?word-rotate\b|\bdata-(?:rotating-words?|word-rotate)\b/i.test(p[0])) F('motion-rotate-paragraph', where + ':' + lineAt(markup, p.index), clip(p[0]));
    }
    for (const tag of markup.matchAll(/<([a-z][\w-]*)\b([^>]*(?:\bdata-(?:m-count|count(?:-to|-up)?|counter(?:-end)?)\b|class\s*=\s*["'][^"']*\b(?:counter|count-up)\b)[^>]*)>/gi)) {
      const body = markup.slice(tag.index + tag[0].length).split(new RegExp('</' + tag[1] + '\\s*>', 'i'), 1)[0].replace(/<[^>]*>/g, '');
      const first = body.match(/[-+]?\d[\d,.]*/)?.[0];
      const target = tag[2].match(/\bdata-(?:m-count|count-to|counter-end|target|count|counter)\s*=\s*["']?([-+\d.,]+)/i)?.[1];
      if (first && /^[-+]?0+[,.0]*$/.test(first) && !(target && Number(target) === 0))
        F('motion-counter-still', where + ':' + lineAt(markup, tag.index), clip(tag[0] + body));
    }
    // one move on one element (motion-audit-2: 18 elements on 13 pages carried a data-scroll and a data-reveal, a picture
    // drifting and zooming at once), and no reveal inside a block that itself rises or staggers (its travel adds up: a panel
    // rising while its rows rise inside it; motion.js leaves such a part standing); a section's own reveal may hold its heading's
    {
      const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
      const stack = [];
      for (const m of markup.matchAll(/<(\/)?([a-z][\w-]*)\b([^>]*)>/gi)) {
        const name = m[2].toLowerCase(), attrs = m[3] || '';
        if (m[1]) { const i = stack.map((x) => x.name).lastIndexOf(name); if (i >= 0) stack.length = i; continue; }
        // (a count and a clip cover move nothing: the kit keeps them beside a scroll move and inside a reveal, without the
        // rise or the settle, so they pass)
        const rvv = (attrs.match(/\sdata-reveal(?:\s*=\s*["']?([\w-]*))?/i) || [])[1] || '';
        const rv = /\sdata-reveal\b/i.test(attrs), sc = /\sdata-scroll\b/i.test(attrs);
        const at = where + ':' + lineAt(markup, m.index);
        if (rv && sc && !/^(count|clip)$/i.test(rvv)) F('motion-two-moves', at, clip(m[0]));
        else if (rv && !/^count$/i.test(rvv) && stack.some((x) => x.rv && /^(up|stagger)?$/i.test(x.rvv) && x.name !== 'section')) F('motion-nested-reveal', at, clip(m[0]));
        if (!VOID.test(name) && !/\/\s*$/.test(attrs)) stack.push({ name, rv, rvv });
      }
    }
    // 8 Dec (motion-detail): parts of one section entering each on its own, and fade on everything
    for (const sec of markup.matchAll(/<section\b[\s\S]*?<\/section>/gi)) {
      const own = [...sec[0].matchAll(/\sdata-reveal(?:\s*=\s*["']?([\w-]*))?/gi)].filter((m) => !/^count$/i.test(m[1] || '')).length;
      if (own > 8) F('motion-crowd', where + ':' + lineAt(markup, sec.index), `${own} parts with their own data-reveal in one section`);
    }
    {
      const blocks = [...markup.matchAll(/<(h[1-6]|p|li|figure|blockquote)\b([^>]*)>/gi)];
      const own = blocks.filter((m) => /\sdata-reveal\b/i.test(m[2])).length;
      if (blocks.length >= 12 && own / blocks.length >= 0.7) F('motion-every-block', where, `${own} of ${blocks.length} text blocks reveal each on its own`);
    }
    if (/<button\b[^>]*(?:data-[\w-]*pause|aria-label=["']Pause\b)|<button\b[^>]*>\s*Pause\b/i.test(markup)) ctx.paused = true;
    // Retired names are supported as still fallbacks. Unknown values remain a typo check.
    const hero = html.match(/<section\b[^>]*\bclass=["'][^"']*\bhero\b[^"']*["'][^>]*>/i);
    const ev = hero && hero[0].match(/\bdata-enter(?:\s*=\s*["']([^"']*)["'])?/i);
    if (ev) {
      const v = (ev[1] || '').trim();
      const at = `${where}:${lineAt(html, hero.index)}`;
      if (!ENTRANCES.has(v)) F('motion-enter-variant', at, `data-enter="${v}"`);

    }
  }
  // a page is judged whole; a lone .css or .js file has no page round it, so these two are only told (INFO)
  const page = !['.css', '.js', '.mjs'].includes(ext);
  // a hover snaps when neither its part nor the last part of its selector has a transition anywhere on the page (a kit
  // class has its own in the kit's CSS)
  if (!ctx.trans.has('*')) for (const h of ctx.hovers) {
    const bare = h.sels.filter((s) => {
      if (!s || KIT_HOVER.test(s) || ctx.trans.has(s)) return false;
      const last = lastTok(s);
      return !last || ![...ctx.trans].some((t) => lastTok(t) === last);
    });
    if (bare.length) F('motion-hover-snap', h.at, h.code);
  }
  if (page && !ctx.paused) for (const item of ctx.timed) F('motion-timed-text', item.at, item.code);
  if (ctx.endless.length && !ctx.paused) for (const e of ctx.endless) F(page ? 'motion-endless' : 'motion-endless-info', e.at, e.code);
  if (ctx.animates && !ctx.reduced) F(page ? 'motion-no-reduced' : 'motion-no-reduced-info', rel(file), 'animations, and no prefers-reduced-motion anywhere in its CSS or scripts');
  const findings = [...found].map(([id, hits]) => {
    const [sev, msg, fix] = RULES[id];
    return { sev, id, count: hits.length, msg, fix, examples: hits.slice(0, 4).map((h) => `${h.where}  ${h.code}`), hits };
  });
  const order = { FAIL: 0, WARN: 1, INFO: 2 };
  findings.sort((a, b) => order[a.sev] - order[b.sev]);
  return { file, kind: ctx.kind || null, findings };
}

// ---------------------------------------------------------------- run
const paths = files.map((f) => { try { return fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f; } catch { return f; } });
const results = [];
for (const f of paths) { try { results.push(lint(f)); } catch (e) { die(`cannot read ${f}: ${e.message}`); } }
const failed = results.some((r) => r.findings.some((f) => f.sev === 'FAIL'));
if (asJson) console.log(JSON.stringify({ files: results }, null, 1));
else {
  for (const r of results) {
    const n = (s) => r.findings.filter((f) => f.sev === s).length;
    console.log(`\n== ${r.file}  (motion)  ${n('FAIL')} FAIL, ${n('WARN')} WARN`);
    for (const f of r.findings) {
      console.log(`  ${f.sev.padEnd(4)} ${f.id.padEnd(20)} ${f.count} x ${f.msg}`);
      for (const e of f.examples) console.log(`       - ${e}`);
      if (f.fix && f.sev !== 'INFO') console.log(`       fix: ${f.fix}`);
    }
  }
}
process.exit(failed ? 1 : 0);
