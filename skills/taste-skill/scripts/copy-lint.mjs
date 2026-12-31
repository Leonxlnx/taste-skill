#!/usr/bin/env node
/*
  taste-skill copy-lint.mjs - counts the countable tells of model-written website copy. Node 22, no packages.
  The rules it counts are in references/copy-tells.md.

    node <skill>/scripts/copy-lint.mjs <page.html | folder | .md | .txt> [more files] [--kind <kind>] [--category "<what is sold>"] [--json] [--year 2026]

  It reads the copy a visitor reads: headings, text, buttons, the footer, the <title> and the meta description. It
  skips scripts, styles, svg, code, <template>, <noscript>, hidden and aria-hidden parts, and the UI mocks (ui-*
  fragments, [data-ui], [data-fx], [data-diagram], role="img", app-frame, device): their words are the product's
  screen, not the page's copy. Names are still counted inside the mocks (a default-cast name is a tell anywhere), and
  a slop word or stock phrase inside a skipped part is a WARN (copy-unread). A part whose end tag is left out ends
  where the HTML rules end it. Words literal for a trade pass (a climbing harness, leverage up to 1:30, a powerful
  2,000 W motor), and so do literal virtue words (a quiet room, calm water, genuine parts).
  --kind (tech, software, gaming, product, place, service) lets a game keep its own nouns (realm, beacon); without it
  the kind the page declares is read (<meta name="site-kind">, page-kind, page-type, <html data-type>), as the gate does.
  A .md or .txt draft: the voice card lines (Voice:, Pairs:, Person:, Never: ...), fenced blocks, inline code (as
  code on a page) and part labels
  (## Hero, ## Footer) are notes, not copy; the footer is what stands under a heading named Footer.

  Levels:
    FAIL  fix it: chatbot residue, a left [NEED] or markdown, the old slop words and stock phrases, a fact held
          back (copy-withheld: "Price on request", an address that "comes with your confirmation email", a note
          about the client or the build), and any device used twice its budget plus one times or more (a tic,
          not a device). The gate blocks on these.
    WARN  over budget, or a weak spot: fix it, or keep it on purpose and say why in the report.
    INFO  look at it.
  Each finding has an id (copy-slop-word, copy-two-fragment, ...; the checker's copy-headline, copy-fact and the
  rest are its own), a count, examples, a fix and, in --json, every hit with its sentence (the gate makes one
  finding of each slop word, stock phrase, residue and withheld hit).
  With several files it also prints the first headings side by side and the heading phrases they share.
  --json prints {files: [...], cross: {...}} and nothing else. --year sets the year the copyright line should
  carry (default: this year).

  The page's structure (an .html page; references/copy.md, The copy notes, and copy-moves.md):
    copy-notes          FAIL: no .taste-skill/copy.md beside the page or one or two folders up (or the folder the
                        page sits in, when it is inside .taste-skill), or its voice card lacks Register, Hero form,
                        Admission, Enemy or Customer words. WARN: no fact sheet or no draft in it, or an admission or
                        an enemy written as "none". A .md named copy.md is checked the same way. The skill's own
                        files (the starter) are never asked for notes.
    copy-story          FAIL: the notes hold no ## Story block, its Shape is no id of library/stories.json, or its
                        Thread is empty (the message prints the block to fill in), or (a plan with a move) its Turn line
                        carries no axis: <from> → <to>, or an end that is neither the brief's nor marked Assumed. WARN: the Spine's headings are not
                        the draft's H2 lines in number and order, or a heading joins the one before by "also", "and"
                        or no word (references/story.md).
    ask-outcome         One line per mapped ask. A disclosed preview warns. A control that cannot deliver fails.
    copy-h1-category    WARN: the h1 is only a category label ("Yoga studio in Brooklyn", "Observability tool for
                        developers"): a noun phrase with a category noun (or the --category words, or the notes'
                        Category: line), no verb, no person, no figure. INFO when the voice card's hero form chose it.
    copy-close-repeat   FAIL: the close's heading repeats the heading or a button of the section before it.
    copy-close-ask      WARN: the close's heading only restates its own button (the ask as a heading).
    copy-heading-echo   WARN: two headings (h1, h2) share three content words or more, or two neighbouring
                        headings share a noun (references/copy.md: no repeated nouns across neighbouring headings).
    copy-heading-words  WARN: an h1 or h2 over 7 words; FAIL over 11 (the page's and the draft's; the gate's
                        heading-lines measures its rendered lines in the browser).
    copy-budget         FAIL (copy.md only): the draft over its word budgets: a section 40 running words beside its
                        heading, a paragraph 40, a lead 18, the hero 32 (headline, lead and terms), the page 650 (800 for software, tech and
                        gaming); buttons, labels, form messages, FAQ answers and the footer are not counted. The page
                        itself is measured in the browser (too-much-text).
  [NEED: ...] in a .md draft is INFO (copy-need: list it under "Client must supply"); on a page it is residue.
  Exit 0 no FAIL, 1 a FAIL in any file, 2 usage or an unreadable file.
*/
import './lib/help.mjs';   // first: --help prints the comment at the top and exits before anything runs
import fs from 'node:fs';
import {assessAsk, inferOutcome, outcomes, remedy} from './ask-outcome.mjs';
import { headingSubjects, copyTerms, headingFindings, itemContext, mascotRequest } from './heading-copy.mjs';
import { readStory, numbersOf, contentWords as storyWords } from './story-check.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const die = (m) => { console.error('copy-lint: ' + m); process.exit(2); };
const files = [];
const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let assetRoot, assetPage;
let asJson = false, KIND = '', YEAR = new Date().getFullYear(), CATEGORY = '';
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--json') asJson = true;
  else if (a === '--asset-root') assetRoot = path.resolve(args[++i] || die('--asset-root needs a folder'));
  else if (a === '--asset-page') assetPage = path.resolve(args[++i] || die('--asset-page needs a page'));
  else if (a === '--category') { CATEGORY = String(args[++i] || ''); if (!CATEGORY.trim()) die('--category needs the words for what is sold'); }
  else if (a === '--kind' || a === '--page') { KIND = String(args[++i] || '').toLowerCase(); if (!/^(tech|software|gaming|product|place|service)$/.test(KIND)) die('--kind takes tech, software, gaming, product, place or service'); }
  else if (a === '--year') { YEAR = parseInt(args[++i], 10); if (!(YEAR > 1990 && YEAR < 2200)) die('--year needs a year'); }
  else if (a.startsWith('--')) die('unknown option ' + a);
  else files.push(a);
}
if (!files.length) die('usage: copy-lint.mjs <page.html | folder | .md | .txt> [more] [--kind <kind>] [--category "<what is sold>"] [--json] [--year 2026]');

// ---------------------------------------------------------------- reading the copy
const ENT = { nbsp: ' ', amp: '&', mdash: '—', ndash: '–', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', bdquo: '"', middot: '·', hellip: '…', quot: '"', apos: "'", lt: '<', gt: '>', times: '×', deg: '°', euro: '€', pound: '£', copy: '©', shy: '', thinsp: ' ', ensp: ' ', emsp: ' ', bull: '•', rarr: '→', larr: '←', trade: '™', reg: '®', hairsp: '', zwj: '', zwnj: '' };
const decode = (s) => s
  .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(+n); } catch { return ' '; } })
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => { try { return String.fromCodePoint(parseInt(n, 16)); } catch { return ' '; } })
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? ' ');
// curly quotes and odd spaces read as their plain forms, so one rule matches both
const tidy = (s) => s.replace(/[‘’ʼ′]/g, "'").replace(/[“”„″]/g, '"').replace(/[    ]/g, ' ');
const squash = (s) => s.replace(/\s+/g, ' ').trim();

const BLOCK = new Set('address article aside blockquote body br dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr html li main nav ol p section summary table tbody td tfoot th thead tr ul option caption legend'.split(' '));
// a link or a button inside a sentence stays in its sentence, but is a line of its own (a label, a price)
const APART = new Set(['a', 'button', 'label']);
const LINE = new Set(['span', 'strong', 'small', 'b', 'em', 'i', 'mark', 'sup', 'sub', 'time', 'abbr', 'cite', 'q', 'data']);
const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
// the tags that shut an element whose end tag may be left out (the HTML rules for <p>, <li>, <dt>, <option>, table rows)
const SHUTS = { p: /^(address|article|aside|blockquote|details|dialog|div|dl|fieldset|figcaption|figure|footer|form|h[1-6]|header|hgroup|hr|main|menu|nav|ol|p|pre|search|section|table|ul)$/, li: /^li$/, dt: /^(dt|dd)$/, dd: /^(dt|dd)$/,
  option: /^(option|optgroup)$/, optgroup: /^optgroup$/, tr: /^tr$/, td: /^(td|th|tr)$/, th: /^(td|th|tr)$/, thead: /^(tbody|tfoot)$/, tbody: /^(tbody|tfoot)$/ };
const attrOf = (a, k) => { const m = a.match(new RegExp(`(?:^|\\s)${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return m ? (m[1] ?? m[2] ?? m[3]) : null; };
const hasAttr = (a, k) => new RegExp(`(?:^|\\s)${k}(?=[\\s=/>]|$)`, 'i').test(a);
const exampleClasses = new Set(['app-frame', 'device', 'hero__window', 'ui-win', 'ts-device', 'd-win', 'dw']);
const productExample = (attrs, inDemo = false) =>
  hasAttr(attrs, 'data-example') ||
  hasAttr(attrs, 'data-ui') ||
  (attrOf(attrs, 'class') || '')
    .split(/\s+/)
    .some((c) => exampleClasses.has(c) || (inDemo && c === 'part-frame'));

// Keep the frame for visual checks. Read its contents only in checks that inspect the actual UI.
function outsideExamples(raw) {
  const stack = [];
  let sampleDepth = -1,
    start = 0,
    copy = '';
  const tokens =
    /<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>|<(\/?)([\w:-]+)\b((?:"[^"]*"|\x27[^\x27]*\x27|[^\x27">])*)>/gi;
  const closeAt = (depth, offset) => {
    stack.length = depth;
    if (sampleDepth >= depth) {
      sampleDepth = -1;
      start = offset;
    }
  };
  for (const match of raw.matchAll(tokens)) {
    if (!match[3]) continue;
    const tag = match[3].toLowerCase(),
      attrs = match[4];
    if (match[2]) {
      const depth = stack.findLastIndex((node) => node.tag === tag);
      if (depth >= 0) closeAt(depth, match.index);
      continue;
    }
    if (SHUTS[stack.at(-1)?.tag]?.test(tag)) closeAt(stack.length - 1, match.index);
    if (VOID.has(tag) || attrs.endsWith('/')) continue;
    const demo = stack.at(-1)?.demo || attrOf(attrs, 'data-part') === 'demo-loop';
    if (sampleDepth < 0 && productExample(attrs, demo)) {
      copy += raw.slice(start, match.index + match[0].length);
      sampleDepth = stack.length;
    }
    stack.push({ tag, demo });
  }
  return copy + (sampleDepth < 0 ? raw.slice(start) : '');
}

// a UI mock, a drawn diagram or a part nobody sees: its words are not the page's copy
function hiddenOrMock(tag, a) {
  if (hasAttr(a, 'hidden') || /^true$/i.test(attrOf(a, 'aria-hidden') || '') || /^(img|presentation)$/i.test(attrOf(a, 'role') || '')) return true;
  if (hasAttr(a, 'data-example') || hasAttr(a, 'data-ui') || hasAttr(a, 'data-fx') || hasAttr(a, 'data-fx-mounted') || hasAttr(a, 'data-diagram')) return true;
  const cls = (attrOf(a, 'class') || '').split(/\s+/);
  return cls.some((c) => /^ui(-|$)/.test(c) || c === 'app-frame' || ['device','hero__window','ui-win','ts-device'].includes(c));
}
const EYEBROW = /^(eyebrow|kicker|overline|pretitle|section-label|section-kicker|tagline|tag-line)(__|--|$)/;

function readHtml(raw) {
  const title = tidy(decode(((raw.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/<[^>]+>/g, ' ')));
  const metaTag = [...raw.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((t) => /name\s*=\s*["']?description/i.test(t));
  const meta = metaTag ? tidy(decode(attrOf(metaTag.slice(5), 'content') || '')) : '';
  // the full text, mocks included, for the names
  const strip = (h) => h
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<![^>]*>|<\?[^>]*>/g, ' ')
    .replace(/<head\b[\s\S]*?<\/head>/gi, ' ')
    .replace(/<(script|style|svg|template|noscript|code|pre|kbd|samp|textarea|select|canvas|math|iframe|object)\b[\s\S]*?<\/\1>/gi, ' ');
  const html = strip(raw);
  const all = tidy(decode(html.replace(/<[^>]+>/g, ' ')));
  const blocks = [], lines = [], headings = [], unread = [];
  const documentRoot = {tag: null, classes: [], children: []};
  const ancestry = [documentRoot];
  let block = '', line = '', head = null, foot = 0, skip = null, eyebrows = 0;
  const flushLine = () => { const t = squash(line); if (t) lines.push({ text: t, footer: foot > 0 }); line = ''; };
  const flushBlock = () => { flushLine(); const t = squash(block); if (t) blocks.push({ text: t, heading: head ? head.level : 0, footer: foot > 0 }); block = ''; };
  const endSkip = () => { const t = squash(skip.text); if (t) unread.push(t); skip = null; };
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*)>|([^<]+)|</g)) {
    if (m[4] !== undefined || m[0] === '<') {
      const t = tidy(decode(m[4] ?? '<'));
      if (skip) { skip.text += t; continue; }
      block += t; line += t; if (head) { head.text += t; if (!head.grey) head.main += t; }
      continue;
    }
    const close = m[1] === '/', tag = m[2].toLowerCase(), a = m[3] || '';
    const selfClose = VOID.has(tag) || /\/\s*$/.test(a);
    // a skipped part ends at its end tag, at an end tag of a part around it, or where the next tag shuts it (an <li>
    // or a <p> whose end tag is left out): a missing end tag never hides the rest of the page
    if (skip) {
      if (selfClose) { if (BLOCK.has(tag)) skip.text += ' '; continue; }
      if (!close) {
        if (!skip.stack.length && SHUTS[skip.tag] && SHUTS[skip.tag].test(tag)) endSkip();
        else { skip.stack.push(tag); if (BLOCK.has(tag)) skip.text += ' '; continue; }
      } else {
        const i = skip.stack.lastIndexOf(tag);
        if (i >= 0) { skip.stack.length = i; if (BLOCK.has(tag)) skip.text += ' '; continue; }
        const own = tag === skip.tag;
        endSkip();
        if (own) continue;
      }
    }
    if (!close && hiddenOrMock(tag, a)) { if (!selfClose) { flushBlock(); skip = { tag, stack: [], text: '' }; } continue; }
    if (close) {
      const i = ancestry.findLastIndex(n => n.tag === tag);
      if (i >= 0) ancestry.length = i;
    } else if (!selfClose) {
      if (SHUTS[ancestry.at(-1)?.tag]?.test(tag)) ancestry.pop();
      const parent = ancestry.at(-1);
      const node = {tag, classes:(attrOf(a, 'class') || '').split(/\s+/).filter(Boolean), role:attrOf(a, 'role'), marked:hasAttr(a, 'data-case') || hasAttr(a, 'data-faq-item'), parent, children:[]};
      parent?.children.push(node);
      ancestry.push(node);
    }
    if (!close && (attrOf(a, 'class') || '').split(/\s+/).some((c) => EYEBROW.test(c))) eyebrows++;
    // a heading's grey second half (<span class="muted">, system.md) is the line under a name, not a second fragment
    if (head && !selfClose) {
      if (head.grey) { if (tag === head.grey.tag) head.grey.depth += close ? -1 : 1; if (head.grey.depth <= 0) head.grey = null; }
      else if (!close && (attrOf(a, 'class') || '').split(/\s+/).includes('muted')) head.grey = { tag, depth: 1 };
    }
    if (/^h[1-6]$/.test(tag)) {
      flushBlock();
      if (!close) {
        for (const n of ancestry) n.hasHeading = true;
        head = { level: +tag[1], text: '', main: '', grey: null, node: ancestry.at(-1) };
      }
      else if (head) { const t = squash(head.text); if (t) headings.push({ node: head.node, level: head.level, text: t, main: squash(head.main), footer: foot > 0 }); head = null; }
      continue;
    }
    if (tag === 'footer') { flushBlock(); foot = Math.max(0, foot + (close ? -1 : 1)); continue; }
    if (BLOCK.has(tag)) { flushBlock(); if (head) { head.text += ' '; head.main += ' '; } continue; }
    if (APART.has(tag)) { flushLine(); block += ' '; if (head) { head.text += ' '; head.main += ' '; } continue; }
    if (LINE.has(tag)) { flushLine(); if (!/\s$/.test(block)) block += ' '; }
  }
  flushBlock();
  if (skip) endSkip();
  for (const h of headings) {
    for (let n = h.node; n?.parent; n = n.parent) {
      const repeated = n.parent.children.some(peer => peer !== n && peer.tag === n.tag && peer.hasHeading && (n.tag === 'article' || n.tag === 'figure' || !n.classes.length || n.classes.some(c => peer.classes.includes(c))));
      if (itemContext(n.tag, n.classes, n.role, n.marked, n.parent.classes, repeated)) { h.item = true; break; }
    }
    delete h.node;
  }
  return { title: squash(title), meta: squash(meta), blocks, lines, headings, eyebrows, all: squash(all), unread, kind: declaredKind(raw), brands: brandsOf(raw, squash(title)) };
}
// the client's name as the page writes it: og:site_name or application-name, the logo's text (a class ending in logo,
// brand or wordmark) and the title before its first ":", "|" or dash; one to five words each
function brandsOf(raw, title) {
  const out = new Set();
  const keep = (s) => { s = squash(tidy(decode(String(s || '').replace(/<[^>]+>/g, ' ')))).replace(/^[\s"'.,:;|·–—-]+|[\s"'.,:;|·–—-]+$/g, ''); const n = wc(s); if (n >= 1 && n <= 5 && /\p{L}/u.test(s)) out.add(s); }; // a name in any script
  for (const m of raw.matchAll(/<meta\b[^>]*>/gi)) if (/(property|name)\s*=\s*["']?(og:site_name|application-name)["'\s>]/i.test(m[0])) keep(attrOf(m[0].slice(5), 'content'));
  const body = raw.replace(/<head\b[\s\S]*?<\/head>/i, ' ').replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/gi, ' ');
  for (const m of body.matchAll(/<(a|div|span|p|strong|b|h1)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    if ((attrOf(m[2], 'class') || '').split(/\s+/).some((c) => /(^|[_-])(logo|brand|wordmark)$/i.test(c))) keep(m[3]);
  }
  const t = title.split(/\s*[:|]\s*|\s+[–—·-]\s+/)[0];
  if (t && t !== title) keep(t);
  return [...out];
}
// the kind the page declares, read as gate.mjs and the checker read it (site-kind, page-kind, page-type, <html data-type>)
function declaredKind(raw) {
  raw = raw.replace(/<!--[\s\S]*?-->/g, '');   // a <meta> named as an example in a comment (the starter's) is no declaration
  const meta = (n) => { const t = [...raw.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((x) => new RegExp(`name\\s*=\\s*["']?${n}["'\\s>]`, 'i').test(x)); return t ? String(attrOf(t.slice(5), 'content') || '').trim().toLowerCase() : ''; };
  const site = meta('site-kind');
  if (/^(software|gaming|tech)$/.test(site)) return site;
  if (meta('page-kind') === 'place') return 'place';
  const t = meta('page-type') || (((raw.match(/<html\b[^>]*>/i) || [''])[0].match(/data-type\s*=\s*["']?([\w-]+)/i) || [])[1] || '').toLowerCase();
  return /^(software|product|place|service)$/.test(t) ? t : '';
}
// a draft in a .md or .txt file: the voice card (copy-voice.md section 2: Voice:, Pairs:, Person:, Never: ...),
// fenced blocks and inline code are notes, not copy (code on a page is skipped too); the footer is what stands under
// a heading named Footer
const DRAFT_LABEL = /^((the )?(hero|footer|prices?|faq|about|story|close|closing|nav|header|buttons|microcopy|meta)|(copy )?draft\b.*)$/i;
const CARD = /^(voice|register|pairs|person|sentences|humou?r|house words|never|tone|reader|notes?|hero form|admission|enemy|customer words|category|five seconds)\s*:/i;
// a code span opens on a backtick with an even run of backslashes before it; an escaped backtick (\`) is a literal
// backtick, so the words between two of them stay copy. Inside a span a backslash is literal (`C:\temp\`).
const INLINE_CODE = /(?<=(?:^|[^\\])(?:\\\\)*)(?:``[^`\n](?:[^\n]*?[^`\n])?``|`[^`\n]+`)/g;
// the copy notes (.taste-skill/copy.md): only what stands under "## Draft" is copy, up to "## Client must supply"
const DRAFT_START = /^#{1,3}\s*(the\s+)?(copy\s+)?draft\b/i;
const DRAFT_END = /^#{1,3}\s*(client must supply|report|checks?|open)\b/i;
// a draft line with its part named first: "H1: ...", "Lead: ...", "Button: ..."
const PART = /^(h[1-4]|eyebrow|lead|sub-?line|body|line|text|button|card|label|error|sent|empty|404|newsletter|cookie|footer|nav|quote|faq|q|a)\s*:\s*(.*)$/i;
function readText(raw) {
  let src = tidy(raw).split(/\r?\n/);
  const d = src.findIndex((l) => DRAFT_START.test(l.trim()));
  if (d >= 0) { src = src.slice(d + 1); const e = src.findIndex((l) => DRAFT_END.test(l.trim())); if (e >= 0) src = src.slice(0, e); }
  const parted = src.some((l) => /^([-*]\s+)?h1\s*:/i.test(l.trim()));
  const ls = []; let fence = false;
  for (const l0 of src) {
    let l = l0.trim();
    if (/^(```|~~~)/.test(l)) { fence = !fence; continue; }
    if (fence || !l || CARD.test(l.replace(/^[-*]\s+/, ''))) continue;
    if (l.includes('`')) {
      l = l.replace(INLINE_CODE, ' ').replace(/[ \t]{2,}/g, ' ').trim();
      if (!/[\p{L}\p{N}]/u.test(l)) continue; // a line that held only code
    }
    ls.push(l);
  }
  const blocks = []; let foot = false;
  for (const l of ls) {
    const lv = (l.match(/^#{1,6}(?=\s)/) || [''])[0].length;
    if (lv) foot = /^#+\s*(the\s+)?footer\b/i.test(l);
    if (parted) {
      // a draft whose lines name their part: a markdown heading is only a label for the part below it
      if (lv) continue;
      const p = l.replace(/^[-*]\s+/, '').match(PART);
      if (p) { const k = p[1].toLowerCase(); blocks.push({ text: p[2].trim(), heading: /^h[1-4]$/.test(k) ? +k[1] : 0, footer: foot || k === 'footer' }); }
      else blocks.push({ text: l.replace(/^[-*]\s+/, ''), heading: 0, footer: foot });
      if (!blocks[blocks.length - 1].text) blocks.pop();
      continue;
    }
    blocks.push({ text: l.replace(/^#+\s*/, '').replace(/^[-*]\s+/, ''), heading: lv <= 4 ? lv : 0, footer: foot && !lv });
  }
  // a heading that only labels a part of the draft (## Hero, ## Footer, # Copy draft: ...) is not copy
  const copy = blocks.filter((b) => !(b.heading && DRAFT_LABEL.test(b.text)));
  const headings = copy.filter((b) => b.heading).map((b) => ({ level: b.heading, text: b.text, footer: false }));
  return { title: '', meta: '', blocks: copy, lines: copy.map((b) => ({ text: b.text, footer: b.footer })), headings, eyebrows: 0, all: copy.map((b) => b.text).join(' '), unread: [], kind: '', brands: [] };
}

// ---------------------------------------------------------------- the rules (references/copy-tells.md)
// the first generation: one is a tell. A word that is literal for a trade keeps it (a climbing harness, bespoke
// tailoring, leverage up to 1:30, a powerful 2,000 W motor): a regex on the words after it, or a test of (after, before).
const SLOP = ['delve', 'delves', 'tapestry', 'testament to', 'realm', 'embark', 'beacon', 'multifaceted', 'paradigm', 'myriad', 'plethora', 'meticulous', 'meticulously', 'intricate', 'interplay', 'garner',
  'elevate', 'elevates', 'elevated', 'elevating', 'unlock', 'unlocks', 'unleash', 'unleashes', 'empower', 'empowers', 'empowering', 'harness', 'supercharge', 'supercharged', 'turbocharge', 'seamless', 'seamlessly', 'effortless', 'effortlessly',
  'cutting-edge', 'revolutionary', 'revolutionize', 'revolutionise', 'transformative', 'holistic', 'next-level', 'world-class', 'best-in-class', 'game-changer', 'game changer', 'game-changing', 'state-of-the-art', 'bespoke', 'synergy', 'leverage',
  'reimagine', 'reimagined', 'reimagining', 'next-generation', 'next-gen', 'powerful', 'robust', 'nestled', 'boasts', 'unparalleled', 'unrivaled', 'unrivalled'];
const SPEC = String.raw`\d[\d,.]*\s?(w|kw|hp|ps|v|nm|mah|wh|kwh|lumens?|lm|watts?|volts?|pa|bar|cc|l|litres?|liters?|kg|rpm)\b`;
const LITERAL = {
  harness: /^(?!(es|ed|ing)?\s+(the|your|our|its|their|this|that|every|all|ai|data|power)\b)/i,
  unlock: /^s?\s+(the |your |a )?(door|doors|bike|bikes|car|phone|scooter|scooters|locker|lockers|gate|box|room)\b/i,
  unlocks: /^\s+(the |your |a )?(door|doors|bike|car|phone|scooter|locker|gate|box|room)\b/i,
  elevated: /^\s+(train|track|tracks|walkway|platform|terrace|deck|heart rate|heart-rate|position|ground|site|plot|bed|beds|garden|view|views|railway|line)\b/i,
  seamless: /^\s+(knit|knitted|knitting|garments?|socks?|tights|leggings|bras?|tubes?|pipes?|steel|gutters?|flooring|floors?|stockings|underwear)\b/i,
  bespoke: /^\s+(tailoring|tailor|tailors|suits?|shirts?|shoes|boots|jackets?|trousers|joinery|kitchens?|furniture|cabinetry|wardrobes?)\b/i,
  // finance: the ratio a broker allows ("leverage up to 1:30", "with leverage")
  leverage: (a, b) => /^\s+(of\s+\d|up to|ratios?|limits?|\d)/i.test(a) || /^[^.]{0,24}\b\d+:\d+\b/.test(a) || /\b(with|max(imum)?|margin|financial|high|low|no)\s+$/i.test(b),
  tapestry: (a, b) => /^\s+(weaving|weavers?|workshops?|class(es)?|courses?|looms?|museum|studio|restoration|conservation|kits?|wool|yarn|frames?)\b/i.test(a) || /\b(woven|wool|silk|hand-woven|medieval|antique)\s+$/i.test(b),
  intricate: /^\s+(lace|beadwork|embroidery|carvings?|inlays?|marquetry|filigree|knotwork|cutwork|quilting|stitch(ing|es)?|engravings?|joints?|dovetails?|smocking|plasterwork|ironwork|woodwork|tracery)\b/i,
  // hardware: a figure with its unit right after the word ("a powerful 2,000 W motor")
  powerful: new RegExp(String.raw`^\s+(and\s+)?${SPEC}`, 'i'),
  robust: /^\s+(steel|stainless|aluminium|aluminum|alloy|oak|ash|beech|timber|cast[- ]iron|iron|carbon|frames?|chassis|casing|housing|hinges?|axles?|welds?|tyres?|tires?|zips?|stitching|canvas|leather)\b/i,
  realm: () => KIND === 'gaming', embark: () => KIND === 'gaming', beacon: () => /^(gaming|tech|software)$/.test(KIND),
};
const literal = (w, after, before) => { const l = LITERAL[w]; return !!l && (typeof l === 'function' ? l(after, before) : l.test(after)); };
const ARABIC_SLOP_AND_CALQUES = [
  /(?:يكسر|تكسر|ينكسر|كسر)\s+(?:ال)?(?:عمل|وكيل|نظام|أداء|دقة|تكامل|توافقية|كود|خادم|منصة|قواعد|حواجز)/u,
  /في عالم يتسارع/u,
  /أطلق العنان/u,
  /نقلة نوعية/u,
  /حلول متكاملة/u,
  /ليس مجرد [^\n.؟!]{1,40} بل/u,
  /ارتقِ?\s+ب(?:ـ|\S)/u,
  /بوابتك نحو/u,
];
// Brazilian Portuguese stock lines. \b does not see accented letters, so each phrase is bounded by \p{L}.
// The slogan form only: "mais do que um quarto" is also a quantity, and "chegou a ser discutido" is not an arrival.
const PORTUGUESE_STOCK = [
  /(?<!\p{L})(?:n[oa]|em um|num) (?:mundo|mercado|cenário) (?:(?:tão )?(?:acelerad|competitiv|digital|dinâmic)\p{L}* (?:de hoje|em que vivemos|dos dias de hoje)|cada vez mais (?:acelerad|competitiv|conectad|digital|dinâmic)\p{L}*)(?!\p{L})/iu,
  /(?<!\p{L})(?:desbloqueie|destrave|libere|liberte) (?:todo )?(?:o|seu|o seu) (?:verdadeiro |máximo )?(?:potencial|poder(?! (?!d[aeo]s? )\p{L}))(?!\p{L})/iu,
  /(?<!\p{L})(?:levar?|leve|leva|elevar?|eleve|eleva) (?:[oa]s? )?(?:seu|sua|seus|suas) [^.!?\n]{1,40}? (?:ao|a um|para o|para um) (?:próximo|novo|outro) (?:nível|patamar)(?!\p{L})/iu,
  /(?<!\p{L})(?:não (?:é|somos) (?:só|apenas|somente)|(?:(?<!\p{L} )|(?<=(?<!\p{L})(?:é|somos) ))mais (?:do )?que) uma? [^.!?\n,;:—–]{1,40}(?:[,;:]| [—–-]) (?:é|somos) uma?(?!\p{L})/iu,
  /(?<!\p{L})o futuro d[aeo]s? [^.!?\n,;:—–]{1,30}? (?:(?:já )?chegou(?: para ficar)?|é agora|começa (?:aqui|agora))(?! ?[\p{L}\d])/iu,
  /(?<!\p{L})diga adeus (?:a|à|ao|às|aos)(?!\p{L})/iu,
  /(?<!\p{L})mergulhe (?:n[oa]s?|neste|nesse|nesta|nessa) (?:universo|mundo|jornada|experiência)(?!\p{L})/iu,
  /(?<!\p{L})soluções (?:completas|integradas|inovadoras|personalizadas) para (?:[ao]s? )?(?:seu|sua|seus|suas|você|vocês|empresas?|negócios?)(?!\p{L})/iu,
  /(?<!\p{L})tudo na palma da sua mão(?!\p{L})/iu,
  /(?<!\p{L})(?:em|com) (?:apenas|só) (?:poucos|alguns|uns) cliques(?!\p{L})/iu,
  /(?<![\p{L},;] ?)não (?:procure|busque) mais(?=[.!:,])/iu,
];
const STOCK = [/in today'?s (fast-paced|digital|modern|ever-changing|busy)/i, /unlock the (power|potential)/i, /harness the power/i, /the future of [a-z]+ is (here|now)/i, /say goodbye to/i,
  /whether you'?re an? /i, /look no further/i, /join (thousands|millions|hundreds) of/i, /trusted by (teams|businesses|companies|brands|people) (worldwide|everywhere|around the world)/i, /imagine a world/i,
  /ready to (transform|take your|elevate|level up)/i, /ever-evolving/i, /one-stop shop/i, /take (it|your [a-z]+|things) to the next level/i,
  /\b(it'?s|this is|we'?re|we are) not just (a|an|another)\b/i, /\bnot only\b[^.!?]{1,60}\bbut also\b/i, /\bhere'?s the thing\b/i, /\blet that sink in\b/i, /\blet'?s dive in\b/i,
  /\bit'?s (important|worth) (to note|noting)\b/i, /\b(in|with) just a few clicks\b/i, /\bwe'?ve got you covered\b/i, /\bthe possibilities are endless\b/i, /\bat your fingertips\b/i, /\b[a-z]+ made (simple|easy)\b/i];
const RESIDUE = [/lorem ipsum/i, /\[(your |company |brand |business )?(company|brand|business|product) name\]/i, /\bcertainly!/i, /\bi hope this helps\b/i, /\bas an ai\b/i, /\[insert\b/i, /\[NEED\b[^\]]*\]?/i,
  /\{\{\s*[\w.]+\s*\}\}/, /\bgreat question!/i];
// a fact the page holds back from the visitor, or a note about the build left as copy (in the 2.5.3 test builds:
// "Price on request" on five pages, "The street address comes with your confirmation email", "Street and district
// are on the way in", "Hours are confirmed with the shop"). The checker's placeholder already FAILs "to be
// confirmed", "to follow", "until the client sends" and TBD; these are the rest. Each kind says what to write instead
const WITHHELD = [
  { msg: 'a price held back ("Price on request", "we reply with the price"): the visitor came for it', res: [
    /\b(prices?|pricing|fees?|rates?|costs?)\b[^.!?\n]{0,24}\b(on|upon|by) (request|application|enquiry|inquiry)\b/i,
    /\b(ask|contact us|email us|write to us|call us|get in touch|enquire|inquire) (for|about) (a |the |our )?(prices?|pricing|rates|fees)\b/i,
  ], // a price sent in the reply holds it back only on a page that shows none ("from 118 € a night", then the price for your dates)
  bare: [/\b(reply|replies|write back|get back to you|answer|send you|email you|tell you)\b[^.!?\n]{0,30}\bwith (the|a|our|your) (prices?|pricing)\b/i], fix: 'give the supplied rate and unit, or settle the missing terms in the enquiry (copy.md, What may be assumed)' },
  { msg: 'an address held back ("comes with your confirmation email", "on the way"): the visitor cannot find the door', res: [
    /\b(street|address|location|district)\b[^.!?\n]{0,30}\b(is|are) on (the|its|their) way\b(?!\s+(to|from|up|down|between|back|home|into|towards?|out)\b)/i,
    /\b(street|address|location)\b[^.!?\n]{0,30}\b(comes?|is sent|are sent|will be sent|follows?|arrives?|is shared|is given)\b[^.!?\n]{0,40}\b(confirmation|booking|once you book|after you book|by e-?mail|in the e-?mail|with your)\b/i,
    /\b(address|location)\b[^.!?\n]{0,20}\b(on|upon|after) (request|booking|confirmation)\b/i,
  ], fix: 'print the street and district the brief gives; with no street, the district (the brief\'s, else a plausible one with data-assumed, listed in the report) and a "See the area" link to its map search (copy.md, Contacts the brief does not give); never a house number' },
  { msg: 'a note about the client, the brief or the build on the page ("Hours are confirmed with the shop", "client to confirm")', res: [
    /\bclient (must|to) (supply|confirm|send)\b/i,
    /\bthe brief (gives|has|names|says) no\b|\bthe brief (does not|doesn'?t|did not) (give|say|name)\b/i,
    /\b(are|is|being) confirmed with (the )?(shop|client|owners?|studio|practice|team|venue|hotel|bar|caf[eé]|restaurant|bakery|office|firm)\b/i,
    /\b(hours|prices?|address|street|dates?|menu|details|times|fees)\b[^.!?\n]{0,20}\b(are|is) (still )?(being|to be) (checked|set|decided|agreed|finali[sz]ed)\b/i,
  ], fix: 'write the fact (a plausible one with data-assumed, listed in the report, when the brief leaves it out) or leave the line out; what the client must supply goes in the report, never onto the page' },
];
// a price on the page: a figure with its currency (118 €, £14, CHF 95, 9 EUR)
const PRICE_FIGURE = /[€£$¥₹]\s?\d|\d[\d.,']*\s?(€|£|\$|EUR|USD|GBP|CHF|SEK|NOK|DKK|PLN|CZK|kr|zł|Kč|Fr\.?)(?![\p{L}])|\b(EUR|USD|GBP|CHF|SEK|NOK|DKK|kr|Fr\.?)\s?\d/iu;
// markdown that leaked into a rendered page (a .md draft keeps its own); "** 4242" on a card mask is not bold
const MARKDOWN = [/\*\*(?=[^\s*])[^*\n]{1,60}(?<=[^\s*])\*\*/, /(^|\s)#{2,3} [A-Z]/];
const VIRTUE = ['honest', 'honestly', 'calm', 'calmly', 'quiet', 'quietly', 'actually', 'genuine', 'genuinely', 'truly', 'simply', 'thoughtful', 'thoughtfully', 'carefully', 'intentional', 'intentionally', 'steady', 'dependable'];
// a virtue word that is literal: a quiet room, calm water, genuine parts, a motor that runs quietly, a bay that stays calm
const VIRTUE_THING = /^\s+(rooms?|bedrooms?|hours?|streets?|lanes?|roads?|corners?|carriages?|coach|zones?|side|end|areas?|nights?|mornings?|evenings?|seasons?|months?|days?|weeks?|times?|tables?|spots?|places?|gardens?|courtyards?|villages?|valleys?|bays?|beach(es)?|coves?|waters?|seas?|lakes?|loch|rivers?|harbou?r|conditions|weather|winds?|mode|motors?|fans?|pumps?|engines?|compressors?|keyboards?|keys|switches|cabins?|wards?|floors?|carriage|neighbou?rhoods?|parts?|spares?|leather|wool|silk|antiques?|replacements?|oem|flow|current|supply|pace|state|climb|descent|rain|breeze)\b/i;
const VIRTUE_LIT_WORDS = new Set(['calm', 'quiet', 'steady', 'genuine']);
const VIRTUE_MACHINE = /\b(runs?|running|hums?|closes?|shuts?|opens?|spins?|turns?|rolls?|glides?|operates?|works?|starts?|drives?|flows?|sits?)\s+$/i;
const VIRTUE_SELF = /^(team|service|staff|approach|process|brand|company|studio|design|support|people|tone|voice|work|product|app|software|advice|prices?|pricing|way|style|we|i)$/i;
const VIRTUE_PLACE = /\b(the|a|this|that|its|their|each|every|our)\s+([a-z-]+)(\s+[a-z-]+)?\s+(is|are|stays?|gets?|was|were|feels?|remains?|keeps?|lies|lie|turns?|goes|go|falls?)\s+(\w+\s+)?$/i;
function virtueLiteral(w, after, before) {
  if (/ly$/.test(w)) return VIRTUE_MACHINE.test(before);
  if (!VIRTUE_LIT_WORDS.has(w)) return false;
  if (VIRTUE_THING.test(after)) return true;
  const p = before.match(VIRTUE_PLACE);
  return !!p && !VIRTUE_SELF.test(p[3] ? p[3].trim() : p[2]) && p[1].toLowerCase() !== 'our';
}
const CAST = ['Priya', 'Okafor', 'Raman', 'Natarajan', 'Sarah J', 'Elara', 'Aisha', 'Lena M', 'Marcus', 'Dana', 'Tomas', 'Nora', 'Mara', 'Isla', 'Maya', 'Ines', 'Jess'];
const CAST_CO = ['Fieldnote', 'Kestrel', 'Halcyon', 'Brightloop', 'Acme', 'Northwind', 'Lumen', 'Nimbus', 'Zenith', 'Apex', 'Vertex'];
// the names copy.md says never to coin: as the page's own brand (its title or h1) they FAIL
const COINED = new Set(['Fieldnote', 'Kestrel', 'Halcyon', 'Lumen', 'Nimbus']);
const NUM = '(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\\d+)';
const PUFF = [/\bserves as\b/i, /\bstands as\b/i, /\bpivotal\b/i, /\bcrucial\b/i, /\bplays an? (key|vital|crucial|pivotal|central) role\b/i, /\bin the heart of\b/i, /\bwhere [a-z]+(?: [a-z]+)? meets [a-z]+/i, /\bas seen in\b/i, /\bthe world of\b/i];
const REVEAL = [/\b(the result|the best part|the catch|the secret|the difference|the twist|the answer)\?\s/i, /\bwhy does (this|it) matter\?/i, /\b(one|a single) (thing|change|idea|question|rule)[^.:!?\n]{0,30}: /i, /\b(this section|below,? (we|you'?ll)|here are \d+ reasons|we'?ve added)\b/i];
// an abbreviation's full stop does not end a sentence or a heading fragment ("Rooms in St. Ives", "Breakfast at No. 7")
const ABBR = /\b(St|Ste|Dr|Mt|Mr|Mrs|Ms|Co|No|Nos|Nr|Ave|Rd|Ln|Ltd|Inc|Jr|Sr|Ft|Pt|Prof|Rev|Capt|Sgt|Lt|vs|approx|est|incl|excl|dept|tel|fig|vol|ca|cf|e\.g|i\.e|a\.m|p\.m)\./gi;
const unabbr = (s) => s.replace(ABBR, (m) => m.replace(/\./g, '․'));

// copy-taste's capped words: a tell when they carry a claim (an innovative app, curated picks, high-quality beans)
const CAP_WORDS = [/\binnovat(ive|ion|ions)\b/i, /\bstreamline[sd]?\b/i, /\bcurated\b(?!\s+by\b)/i, /\bhigh-quality\b/i, /\bpremium quality\b/i, /\bhassle-free\b/i, /\bunforgettable\b/i, /\bimmersive experience\b/i];
// abstract nouns used as metaphors (a landscape, an ecosystem, a journey that is not a trip, "the X space")
const METAPHOR = [/\b(digital|business|tech|startup|modern|competitive|marketing|media|retail|data|creative|product|developer|financial|healthcare) (landscape|ecosystem)\b/i, /\bin the [a-z]+ space\b/i,
  /\b(your|the|our|their) (fitness|wellness|learning|growth|career|coffee|skincare|health|healing|creative|design|brand|customer|buying|hiring|data|ai|digital|financial|yoga) journey\b/i,
  /\b(an?|the|your) (unique|elevated|premium|luxury|personali[sz]ed|tailored|one-of-a-kind) experience\b/i];
// the false range of copy-taste's stock lines: "from startups to enterprises"
const FALSE_RANGE = /\bfrom (startups?|beginners?|small businesses|solo(ists)?|freelancers?|individuals|first-timers|hobbyists) to (enterprises?|experts?|pros?|professionals|large (teams|companies)|global brands|teams)\b/i;

// ---------------------------------------------------------------- the copy notes and the page's structure
// the voice card's fields (references/copy.md, The copy notes): each must hold a value, not a placeholder
const NOTE_FIELDS = [['Register', /^(register|voice)$/], ['Hero form', /^hero form$/], ['Admission', /^admission$/], ['Enemy', /^enemy$/], ['Customer words', /^customer words$/]];
const noValue = (v) => !v || /^(<[^>]*>|\[[^\]]*\]|tbd|todo|\?+|-+|…|\.\.\.|x)$/i.test(v.trim());
function readNotes(t) {
  const f = {};
  for (const l of tidy(t).split(/\r?\n/)) {
    const m = l.trim().replace(/^([-*>]|\d+\.)\s+/, '').replace(/\*\*|__/g, '').match(/^([a-z][a-z ]{1,30}?)\s*:\s*(.*)$/i);
    if (m) { const k = m[1].toLowerCase().trim(); if (!(k in f) || noValue(f[k])) f[k] = m[2].trim(); }
  }
  return f;
}
function notesFindings(t, where, page, brief, dealtShape, move = null) {
  const f = readNotes(t), out = [];
  const val = (re) => { const k = Object.keys(f).find((x) => re.test(x)); return k === undefined ? '' : f[k]; };
  const missing = NOTE_FIELDS.filter(([, re]) => noValue(val(re))).map(([n]) => n);
  if (missing.length) out.push(['FAIL', missing, `${where}: the voice card lacks ${missing.join(', ')}`, 'fill every field from the brief before the page (references/copy.md, The copy notes): a gap goes to "Client must supply", never onto the page']);
  const weak = ['Admission', 'Enemy'].filter((n) => /^(none|n\/a|nothing|no)\b/i.test(val(new RegExp(`^${n.toLowerCase()}$`))));
  if (weak.length) out.push(['WARN', weak, `${where}: ${weak.join(' and ')} written as none`, 'take a limit and an enemy from the brief or from a plain fact of the trade (closed Mondays, iPhone only, re-typing invoices)']);
  const lines = tidy(t).split(/\r?\n/).map((l) => l.trim());
  const nope = [];
  if (!lines.some((l) => /^#{1,3}\s*(the\s+)?fact sheet\b/i.test(l))) nope.push('"## Fact sheet"');
  if (!lines.some((l) => DRAFT_START.test(l))) nope.push('"## Draft"');
  if (nope.length) out.push(['WARN', nope, `${where}: the ${nope.join(' and the ')} part${nope.length > 1 ? 's are' : ' is'} missing`,'the notes hold the fact sheet, the voice card, then the draft (copy the block in references/copy.md)']);
  out.push(...storyFindings(t, where, page, brief, dealtShape, move));
  return { out, f, val };
}
// the ## Story block (references/story.md, copy.md The copy notes): the shape, the thread, the turn, the bookend and the
// spine, written before the draft. FAIL copy-story: no block, a shape that is not in library/stories.json, an empty
// thread. WARN copy-story: a spine whose headings are not the draft's H2 lines in number and order, a join word that
// is "also" or "and" (or none).
const STORY_BLOCK = `## Story
Shape: <id from library/stories.json, and why the brief fits it>
Thread: <the one record, object, person or time that travels; its name and numbers>
Turn: #<the section where something changes> | <its kind> | <what changes> | axis: <from> → <to> (the plan's move line)
Bookend: <what the close brings back from the hero, and what it adds>
Spine:
- H1: <hero line> | beat: <id> | section: #<the hero section's id, or main's>
- <h2 of section 2> | beat: <dealt id> | section: #<id> | joins the previous by: <so / but / then / until / which means>
- ...
- Close: <the close's heading> | beat: <id> | section: #<close-id>`;
const shapes = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'library', 'stories.json'), 'utf8'));
const storyIds = () => shapes.map(s => s.id);
const headKey = (s) => tidy(decode(String(s).replace(/<[^>]+>/g, ' '))).toLowerCase().replace(/[*_`"']/g, '').replace(/[^\p{L}\p{N}%€$£ ]+/gu, ' ').replace(/\s+/g, ' ').trim();
function draftH2s(t) {
  const lines = tidy(t).split(/\r?\n/);
  const d = lines.findIndex((l) => DRAFT_START.test(l.trim()));
  if (d < 0) return null;
  let rest = lines.slice(d + 1); const e = rest.findIndex((l) => DRAFT_END.test(l.trim())); if (e >= 0) rest = rest.slice(0, e);
  return rest.map((l) => l.trim().replace(/^[-*]\s+/, '').match(/^h2\s*:\s*(.*)$/i)).filter(Boolean).map((m) => m[1].trim());
}
function storyFindings(t, where, page, brief, dealtShape, move = null) {
  const out = [], S = readStory(t);
  const fill = `copy this block into the notes before the draft and fill it from the brief (references/story.md):\n${STORY_BLOCK.split('\n').map((l) => '         ' + l).join('\n')}`;
  if (!S) { out.push(['FAIL', ['## Story'], `${where}: no ## Story block: the page's shape, thread, turn, bookend and spine come before the draft`, fill, 'copy-story']); return out; }
  const id = (S.shape.match(/[a-z]+(?:-[a-z]+)*/) || [''])[0];
  if (noValue(S.shape) || !storyIds().includes(id)) out.push(['FAIL', [S.shape || 'Shape:'], `${where}: Shape "${clip(S.shape || '', 40)}" is no shape of library/stories.json (${storyIds().join(', ')})`, 'write the dealt shape\'s id, or another from library/stories.json, and why the brief fits it', 'copy-story']);
  if (noValue(S.thread) || /^(none|n\/a|nothing|no)\b/i.test(S.thread)) out.push(['FAIL', ['Thread:'], `${where}: the story has no thread: name the one record, object, person or time that comes back in three sections`, 'Thread: a name and its numbers from the brief (an incident at 14:15, a booking for two nights, the 9 g camera); without one the shape is a list with a label on it', 'copy-story']);
  if (dealtShape && dealtShape !== id) out.push(['FAIL',[id],'The notes name '+id+' and the plan deals '+dealtShape+'.','Deal again with --story or map the planned shape.', 'copy-story']);
  // the move's axis on the Turn line (clean-9a item 7; r25: the moves that scored walked an axis from the brief, 18:00 to
  // 21:00; Tracewell's "hour one of a held day of 2.31 seconds" walked one the brief never gave): with a move dealt
  // (plan.json move), the Turn line ends | axis: <from> → <to>, each end the brief's own (its figures, its words) or
  // marked Assumed
  if (move && move.id !== 'range-opened' && move.axis) {
    const m = /\baxis\s*:\s*(.+?)\s*(?:→|->|–>|—>|\bto\b)\s*(.+?)\s*(?:\||$)/i.exec(S.turn || '');
    const want = `Turn: ${(/^#[\w-]+/.exec(S.turn || '') || ['#' + String(move.row || '<row>').replace(/^#/, '')])[0]} | ${move.fact} | <what changes> | axis: ${move.axis.from} → ${move.axis.to}`;
    if (!m) out.push(['FAIL', [S.turn ? 'Turn: ' + clip(S.turn, 50) : 'Turn:'], `${where}: the Turn line carries no axis: the plan deals the ${move.id} move, which walks ${move.axis.text}`, `end the Turn line with the move's axis, each end the brief's own or marked Assumed: ${want}`, 'copy-story']);
    else {
      const briefNums = new Set(numbersOf(brief)), briefWords = new Set(storyWords(brief));
      const own = (v) => { const n = numbersOf(v), w = storyWords(v.replace(/\([^)]*\)/g, ' ')); return n.length ? n.every((x) => briefNums.has(x)) : w.some((x) => briefWords.has(x)); };
      const bad = [m[1], m[2]].map((v) => v.trim()).filter((v) => !/\bassumed\b/i.test(v) && !(brief && own(v)));
      if (bad.length && brief) out.push(['FAIL', bad, `${where}: the Turn line's axis ${bad.map((v) => '"' + clip(v, 30) + '"').join(' and ')} ${bad.length > 1 ? 'are' : 'is'} neither in the brief nor marked Assumed`, `take each end from the brief, or mark it: "${clip(bad[0], 20)} (Assumed)"; the move line names them: ${move.axis.text}`, 'copy-story']);
    }
  }
  const shape = shapes.find(s => s.id === (dealtShape || id));
  if (shape) {
    const used = new Set();
    const missing = shape.beats.filter(b => b.required && !S.spine.some(line => {
      const target = page?.ids.get(line.section);
      if (line.beat !== b.id || !line.section || used.has(line.section)) return false;
      // the hero's line takes the hero section's id or the id on <main> (the starter's <main id="top">, whose first
      // section is the hero); every other line takes its own section's id
      if (page && !isSectionTarget(target) && !(line.kind === 'h1' && target?.name === 'main')) return false;
      used.add(line.section);
      return true;
    }));
    // a missing beat whose spine line names an id that is no section: say which id it named and what it is
    const named = missing.map(b => S.spine.find(line => line.beat === b.id && line.section)).filter(Boolean)
      .map(line => ({ line, target: page?.ids.get(line.section) })).filter(({ target }) => page && !isSectionTarget(target));
    const why = named.map(({ line, target }) => ` #${line.section} ${target ? 'is a <' + target.name + '>, not a section' : 'is on no element of the page'}` +
      (line.kind === 'h1' ? ': the H1 line takes the id of the hero section or of <main>' : ': the line takes the id of its own <section>')).join(';');
    const quote = S.short.replace(/^["“']|["”']$/g, '').trim();
    const short = !/[<>]/.test(quote) && /\b(short|small|compact|brief page|one[- ]screen|single[- ]screen|few sections|(?:[1-4]|one|two|three|four) sections|only (?:the )?hero and (?:the )?(?:close|closing section))\b/i.test(quote) && (!brief || headKey(brief).includes(headKey(quote)));
    if (missing.length) out.push([short ? 'WARN' : 'FAIL', missing.map(b => b.id), 'Missing story beats for ' + shape.id + ': ' + missing.map(b => b.id + ' — ' + b.show).join('; ') + (why ? '.' + why : ''), 'On each spine line write beat: <id> | section: #id (the H1 line: the id of the hero section or of <main>; every other line: the id of its <section>). Short: quotes the client asking for a small page.', 'copy-story']);
  }
  const heads = S.spine.filter((x) => x.kind !== 'h1'), draft = draftH2s(t);
  if (draft && draft.length && heads.length) {
    const n = Math.min(heads.length, draft.length);
    const off = []; for (let i = 0; i < n; i++) if (headKey(heads[i].head) !== headKey(draft[i])) off.push(`${i + 1}: spine "${clip(heads[i].head, 40)}" / draft "${clip(draft[i], 40)}"`);
    if (heads.length !== draft.length || off.length) out.push(['WARN', off.length ? off.slice(0, 4) : [`${heads.length} / ${draft.length}`], `${where}: the spine ${heads.length !== draft.length ? `has ${heads.length} headings, the draft ${draft.length} H2 lines` : 'and the draft\'s H2 lines differ'}${off.length ? ` (${off.length} out of order or reworded)` : ''}`, 'keep one order: the spine is the draft\'s H2 lines, the close included, in the order the page takes them', 'copy-story']);
  }
  const weak = heads.filter((x) => x.kind === 'h2').filter((x) => !x.join || /^(also|and|and also|plus)$/i.test(x.join.replace(/[.,;]$/, '')));
  if (weak.length) out.push(['WARN', weak.map((x) => `"${clip(x.head, 40)}" joins by "${x.join || 'nothing'}"`), `${where}: ${weak.length} heading${weak.length > 1 ? 's join' : ' joins'} the one before by ${weak.some((x) => x.join) ? '"also" or "and"' : 'no word'}: neighbours that only add are a list`, 'reorder, merge, or give the section a reason to follow the one before: so, but, then, until, which means', 'copy-story']);
  return out;
}
// .taste-skill/copy.md beside the page, one or two folders up, or the .taste-skill folder the page sits in (the gate
// lints rendered.html from inside it)
function findNotes(file) {
  const abs = path.resolve(file), tries = [];
  let d = path.dirname(abs);
  for (let i = 0; i < 3; i++) {
    if (path.basename(d) === '.taste-skill') tries.push(path.join(d, 'copy.md'));
    tries.push(path.join(d, '.taste-skill', 'copy.md'));
    const up = path.dirname(d); if (up === d) break; d = up;
  }
  const parts = abs.split(path.sep), k = parts.lastIndexOf('.taste-skill');
  if (k > 0) tries.push(path.join(parts.slice(0, k + 1).join(path.sep), 'copy.md'));
  return tries.find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } }) || null;
}
// the names names.json beside the page (or one or two folders up, or above the .taste-skill folder the page sits in)
// marks as given by the brief: "coined": false, "given": true, or a source naming the brief or the client
function givenNames(file) {
  const out = new Set(); if (!file) return out;
  const abs = path.resolve(file), tries = [];
  let d = path.dirname(abs);
  for (let i = 0; i < 3; i++) {
    tries.push(path.join(d, 'names.json'));
    if (path.basename(d) === '.taste-skill') tries.push(path.join(path.dirname(d), 'names.json'));
    const up = path.dirname(d); if (up === d) break; d = up;
  }
  const parts = abs.split(path.sep), k = parts.lastIndexOf('.taste-skill');
  if (k > 0) tries.push(path.join(parts.slice(0, k).join(path.sep), 'names.json'));
  const nf = tries.find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } });
  if (!nf) return out;
  let j = null; try { j = JSON.parse(fs.readFileSync(nf, 'utf8').replace(/^﻿/, '')); } catch { return out; }
  const list = Array.isArray(j) ? j : j && Array.isArray(j.names) ? j.names : [j];
  for (const e of list) {
    if (!e || typeof e !== 'object' || typeof e.name !== 'string') continue;
    if (e.coined === false || e.given === true || /\b(brief|client)\b/i.test(String(e.source || ''))) out.add(e.name.trim().toLowerCase());
  }
  return out;
}
// content words of a heading or a label: no articles, pronouns or small words; plural s dropped
const STOP = new Set("a an the and or but of for to in on at by with from into your you you're our we we're us my me i it it's its this that these those is are be was will can here now today just all every more very so as up out off".split(' '));
const normWords = (s) => tidy(s).toLowerCase().replace(/[^a-z0-9à-öø-ÿ'\s-]/g, ' ').split(/[\s-]+/).filter(Boolean);
const stem = (w) => w.replace(/'s$/, '').replace(/ies$/, 'y').replace(/(?<=[a-z]{3})s$/, '');
const contentWords = (s) => [...new Set(normWords(s).filter((w) => !STOP.has(w)).map(stem))];
// one says what the other says: the same content words, one inside the other, or most of them shared
function echoes(a, b) {
  const A = contentWords(a), B = contentWords(b);
  if (!A.length || !B.length) return false;
  const shared = A.filter((w) => B.includes(w)).length, all = new Set([...A, ...B]).size;
  return (shared === A.length && (A.length >= 2 || B.length === 1)) || (shared === B.length && B.length >= 2) || shared / all >= 0.6;
}
// the heads of a category label: what a page sells, said as a noun ("yoga studio", "observability tool", "architects")
const CATEGORY_NOUN = /^(apps?|tools?|platforms?|software|services?|agency|agencies|studios?|shops?|stores?|boutique|cafe|café|coffee|roasters?|roastery|bakery|bakeries|restaurants?|bistro|kitchen|bar|pub|brewery|winery|distillery|guesthouse|hotels?|inn|hostel|cabins?|gym|clinic|practice|dentists?|dental|physio(therapy)?|therapy|therapists?|lawyers?|firm|architects?|architecture|consultancy|consultants?|advisers?|advisors?|accountants?|bookkeeping|accounting|payroll|invoicing|branding|packaging|design|designers?|photographers?|photography|florists?|salon|barbers?|spa|yoga|pilates|school|courses?|classes|academy|workshops?|repairs?|garage|rental|hire|delivery|marketplace|api|sdk|database|observability|monitoring|analytics|crm|editor|assistant|game|games|camera|headphones|speakers?|desks?|chairs?|furniture|skincare|tea|chocolate|wine|beer|bikes?|bicycles?|infrastructure|hosting|tracker|planner|scheduler|maker|makers|supplies|ceramics|pottery|jewellery|jewelry|tailors?|printers?|printing|catering|tutoring|nursery|kindergarten|veterinary|vets?|framing|joinery|carpentry|plumbing|plumbers?|electricians?|cleaning|movers|removals|storage|food|cuisine|meals?|bread|pastry|pastries|cakes?|flowers|clothing|clothes|shoes|goods|groceries|produce|deli|bagels?|pizza|tacos|ramen|sushi|beans|stays?|tours?|trips|holidays|retreats?|camps?|events|weddings|venue|gallery|museum|label|brand|collective|co-op|cooperative|club)$/i;
const LABEL_STOP = /\b(you|your|you're|you'll|we|we're|we'll|our|us|i|i'm|my|me|it|it's|they|their|is|are|was|were|be|will|can|could|don't|doesn't|won't|isn't|never|not|no|every|just|only|still|again|hello|hi|welcome|ever|really)\b/i;
const NUMBERISH = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|thousand|first|second|third|half)\b/i;
function categoryLabel(h1, cat) {
  const t = tidy(h1).replace(/[.]+$/, '').trim();
  if (!t || /[?!:;]/.test(t) || NUMBERISH.test(t) || LABEL_STOP.test(t) || /^(?:see|find|trace|track|follow|choose|compare|make|build|meet|read|open|watch)\s+(?:the|a|an|each|what|how)\b/i.test(t)) return false;
  const words = normWords(t);
  if (words.length < 1 || words.length > 10) return false;
  const p = words.findIndex((w) => /^(for|in|on|at|near|by|from|across|around|beside|off|with|of|since)$/.test(w));
  const headWords = p > 0 ? words.slice(0, p) : p === 0 ? [] : words;
  if (!headWords.length) return false;
  const last = headWords[headWords.length - 1];
  const catWords = contentWords(cat || '');
  return CATEGORY_NOUN.test(last) || CATEGORY_NOUN.test(stem(last) + 's') || (catWords.length > 0 && catWords.includes(stem(last)));
}
// a hero form that is a label on purpose (copy-moves.md: 9 category and scope, 12 place and year)
const LABEL_FORM = /^\s*(9|12)\b|\b(scope|infrastructure|category (and|\+) (buyer|place)|name and genre|place and year)\b/i;
// the page's sections, headings and buttons, in document order, from the HTML as written
function structureOf(raw) {
  const html = raw.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|svg|template|noscript|code|pre)\b[\s\S]*?<\/\1>/gi, ' ');
  const txt = (s) => squash(tidy(decode(s.replace(/<[^>]+>/g, ' '))));
  const heads = [...html.matchAll(/<h([1-3])\b([^>]*)>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ level: +m[1], id: attrOf(m[2], 'id') || '', text: txt(m[3]), at: m.index })).filter((h) => h.text);
  const buttons = [];
  for (const m of html.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const cls = attrOf(m[2], 'class') || '', t = txt(m[3]);
    if (!t) continue;
    if (/^button$/i.test(m[1]) ? !/(toggle|menu|close|burger|tab|accordion|faq)/i.test(cls) : /(^|\s)(btn|button|cta)(\s|$|--|__)/i.test(cls)) buttons.push({ text: t, at: m.index });
  }
  const sections = [...html.matchAll(/<section\b([^>]*)>/gi)].map((m) => ({ at: m.index, attrs: m[1] }));
  // the close: the element marked as the closing call (the starter's .closing__cta, a close--* row, a #close section)
  let mark = -1;
  for (const m of html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)) {
    const cls = (attrOf(m[2], 'class') || '').split(/\s+/), id = attrOf(m[2], 'id') || '';
    if (cls.some((c) => /^(closing__cta|close|close--[\w-]+|final-cta|cta-final|cta-close)$/.test(c)) || /^(close|closing|final-cta)$/.test(id)) { mark = m.index; break; }
  }
  const byId = heads.find((h) => h.level === 2 && /^clos(e|ing)\b/i.test(h.id));
  const closeHead = byId || (mark >= 0 ? heads.find((h) => h.level === 2 && h.at > mark) : null);
  if (byId && (mark < 0 || mark > byId.at)) mark = byId.at;
  const h1 = heads.find((h) => h.level === 1) || null;
  let close = null;
  if (closeHead) {
    const nextHead = heads.find((h) => h.at > closeHead.at);
    const own = buttons.filter((b) => b.at > closeHead.at && (!nextHead || b.at < nextHead.at));
    // the section before the close: the last <section> that starts before it and is not the close's own
    let before = sections.filter((s) => s.at < mark);
    let prev = before[before.length - 1];
    if (prev) {
      const h = heads.find((x) => x.at > prev.at && x.level <= 2);
      if (h === closeHead) prev = before[before.length - 2];
    }
    let prevHead = null, prevButtons = [];
    if (prev) {
      const end = Math.min(...[...sections.filter((s) => s.at > prev.at).map((s) => s.at), mark, closeHead.at].filter((x) => x > prev.at));
      prevHead = heads.find((x) => x.at > prev.at && x.at < end && x.level <= 2) || null;
      prevButtons = buttons.filter((b) => b.at > prev.at && b.at < end);
    }
    close = { head: closeHead, own, prevHead, prevButtons };
  }
  return { h1, heads: heads.filter((h) => h.level <= 2), buttons, close };
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (w) => new RegExp(`\\b${esc(w).replace(/ /g, '\\s')}\\b`, 'gi');
// a sentence ends on . ! ? or the Arabic question mark, before a space and the next one's first letter in any script: a
// capital (A, Ö, Ж, Ω), a letter of a script without case (Arabic, Hebrew, Devanagari), or an opening quote or bracket
const SENT_END = '[.!?؟]', SENT_NEXT = '[\\p{Lu}\\p{Lt}\\p{Lo}"\'(«“„¿¡]';
const SENT_SPLIT = new RegExp('(?<=' + SENT_END + ')\\s+(?=' + SENT_NEXT + ')', 'u');
const SENT_STOP = new RegExp(SENT_END + '(?=\\s+' + SENT_NEXT + ')', 'gu'), SENT_LAST = new RegExp(SENT_END + '(\\s+' + SENT_NEXT + '|\\s*$)', 'u');
const sentencesOf = (text) => unabbr(text).split(SENT_SPLIT).map((s) => s.trim().replace(/․/g, '.')).filter((s) => /\p{L}/u.test(s));
const clip = (s, n = 110) => (s.length > n ? s.slice(0, n - 3) + '...' : s);
const wc = (s) => s.split(/\s+/).filter(Boolean).length;
// the sentence of a block that holds the character at i
function sentenceAt(b, i) {
  const t = unabbr(b);
  let s = 0; for (const m of t.matchAll(SENT_STOP)) { if (m.index >= i) break; s = m.index + 1; }
  const e = t.slice(i).search(SENT_LAST);
  return b.slice(s, e < 0 ? b.length : i + e + 1).trim();
}

// Read nested targets from the same HTML that is linted. Void elements never
// capture a control from the next section. Script and template markup is inert.
function pageTargets(raw, file, root) {
  const nodes = [], modules = [], mascotHosts = new Set();
  function closeFrom(index) {
    for (const n of stack.splice(index)) n.end = nodes.length;
  }
  const ids = new Map(), captions = [], stack = [], frames = new Map();
  const html = raw.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,(match,kind)=>{
    if (kind?.toLowerCase()==='script') {
      const tag = match.slice(0,match.indexOf('>'));
      if (attrOf(tag,'type')==='module' && attrOf(tag,'src')) modules.push(decode(attrOf(tag,'src')));
    }
    return ' '.repeat(match.length);
  });
  for (const m of html.matchAll(/<("[^"]*"|'[^']*'|[^'">])+>|[^<]+/g)) {
    const token = m[0], tag = token.match(/^<(\/?)([\w:-]+)\b([\s\S]*?)\/?>$/);
    if (!tag) {
      if (!token.startsWith('<') && stack.length && token.trim()) {
        const dialog = stack.findLast(n=>n.name==='dialog' && !n.hidden);
        if (dialog) dialog.dialogText += ' '+decode(token);
      }
      if (!token.startsWith('<') && stack.length && !stack.at(-1).hidden) {
        const value = token.trim() ? decode(token) : ' ';
        stack.at(-1).text += value;
        for (const n of stack) {
          if (n.caption) n.caption.text += value;
          if (n.labelText!==undefined) n.labelText += value;
        }
      }
      continue;
    }
    const name = tag[2].toLowerCase(), attrs = tag[3];
    if (tag[1]) { const i = stack.findLastIndex(n=>n.name===name); if (i>=0) closeFrom(i); continue; }
    if (SHUTS[stack.at(-1)?.name]?.test(name)) closeFrom(stack.length-1);
    const parent = stack.at(-1);
    const get = key => { const value = attrOf(attrs,key); return value===null ? (hasAttr(attrs,key) ? '' : null) : decode(value); };
    const n = {name, get, id:get('id'), at:m.index, start:nodes.length, end:nodes.length+1, text:'',
      hidden:parent?.hidden || hasAttr(attrs,'hidden') || get('aria-hidden')==='true' || /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/i.test(get('style') || ''),
      disabled:parent?.disabled || hasAttr(attrs,'disabled'), inLabel:parent?.inLabel || ['a','button'].includes(name),
      inHeading:parent?.inHeading || /^h[1-6]$/.test(name)};
    // Decorative artwork is visible even when hidden from screen readers.
    n.unpainted = parent?.unpainted || ['defs','symbol'].includes(name) || hasAttr(attrs,'hidden') ||
      /(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(get('style') || '');
    n.mascotHost = parent?.mascotHost || (get('data-mascot') !== null ? n : null);
    if (!n.unpainted) {
      if (n.mascotHost) mascotHosts.add(n.mascotHost);
      else if (name === 'use' && /#pose-[\w-]+$/.test(get('href') || get('xlink:href') || ''))
        mascotHosts.add(stack.findLast(el => el.name === 'svg') || n);
    }
    n.demo = parent?.demo || get('data-part')==='demo-loop';
    n.example = parent?.example || productExample(attrs,n.demo);
    n.work = parent?.work || /^(?:work|projects|portfolio|clients|cases)$/.test(n.id || '') || /^(?:case-rows|portfolio|projects)$/.test(get('data-own') || '');
    n.form = name==='form' ? n : parent?.form;
    if (name==='a' || name==='button' || get('role')==='button') n.labelText='';
    if (name==='dialog') n.dialogText='';
    if (!n.hidden) nodes.push(n);
    if (!n.hidden && n.id) ids.set(n.id,n);
    const classes = (attrOf(attrs,'class') || '').split(/\s+/);
    n.itemRow = classes.includes('item-row');
    n.pictureItem = name === 'li' && stack.at(-1)?.itemRow;
    const fact = classes.includes('fact-line');
    if (!stack.at(-1)?.hidden && !hasAttr(attrs,'hidden') && (['svg','canvas','picture','img','video'].includes(name) || attrOf(attrs,'role')==='img' || hasAttr(attrs,'data-diagram') || hasAttr(attrs,'data-chart') || hasAttr(attrs,'data-ui') || classes.includes('app-frame') || (n.hidden && ['div','span'].includes(name)))) {
      const pic = stack.findLast(p=>p.picture)?.picture || n;
      n.picture = pic;
      for (const p of stack) { p.lastPicture=pic; p.firstPicture ||= pic; }
    }
    if (n.hidden) { if (!VOID.has(name) && !token.endsWith('/>')) stack.push(n); continue; }
    if (fact || name === 'figcaption' || classes.some(c => /^(?:photo-|visual-)?caption$/.test(c))) {
      const frame = stack.findLast(p => p.name === 'figure' || p.name === 'article' || p.pictureItem) || stack.at(-1);
      n.caption = {fact,text:'',scope:frame,frame:frame?.lastPicture}; captions.push(n.caption);
    }
    if ((/^(input|textarea|select|button)$/.test(name) && attrOf(attrs,'type') !== 'hidden' && !hasAttr(attrs,'disabled')) ||
        (name === 'a' && hasAttr(attrs,'href')) || get('role') === 'button') {
      for (const parent of [...stack,n]) if (parent.id) parent.control = true;
    }
    if (!VOID.has(name) && !token.endsWith('/>')) stack.push(n);
  }
  for (const c of captions) { c.frame ||= c.scope?.firstPicture; if (c.fact && c.frame) frames.set(c.frame,(frames.get(c.frame)||0)+1); }
  closeFrom(0);
  return {parseLocal: file => pageTargets(fs.readFileSync(file,'utf8'),file,root),ids,captions,frames,nodes,modules,mascotHosts,file:assetPage || file,root:assetRoot || root || path.dirname(path.resolve(file))};
}

function staticPageForNotes(file) {
  const folder=path.dirname(path.resolve(file));
  const project=path.basename(folder)==='.taste-skill' ? path.dirname(folder) : folder;
  let target='index.html', root;
  for (const name of ['build.json','build.done.json']) {
    let build;
    try { build=JSON.parse(fs.readFileSync(path.join(project,'.taste-skill',name),'utf8')); } catch { continue; }
    if (build.url && !build.page) return null;
    if (build.page) target=build.page;
    if (typeof build.root==='string') root=path.resolve(project,build.root);
    break;
  }
  if (typeof target!=='string' || !/\.html?$/i.test(target) || /^https?:/i.test(target)) return null;
  try { return pageTargets(fs.readFileSync(path.resolve(project,target),'utf8'),path.resolve(project,target),root); } catch { return null; }
}
function isSectionTarget(target) {
  return !!target && (['section','header','footer','article'].includes(target.name) ||
    target.get('role') === 'region' || /(?:^|\s)(?:section|hero|closing__cta)(?:\s|$)/.test(target.get('class') || ''));
}
function briefAsks(notes, page, add, brief) {
  const rows = [];
  const fix = 'write each ask as "- ask -> #id : outcome" using play, go, send, file or show';
  const lines = notes.split(/\r?\n/);
  const client = lines.findIndex(l=>/^\s*(?:#{1,6}\s*)?Client must supply:?\s*$/i.test(l));
  const supply = [];
  if (client>=0) for (const line of lines.slice(client+1)) {
    if (/^\s*#{1,6}\s/.test(line)) break;
    if (line.trim()) supply.push(line.trim());
  }
  const head = lines.findIndex(l => /^\s*(?:#{1,6}\s*)?(?:\*\*)?Asks:(?:\*\*)?\s*$/i.test(l));
  const asks = [];
  if (head !== -1) for (const line of lines.slice(head+1)) {
    if (!line.trim()) continue;
    if (!/^\s*[-*]\s+/.test(line)) break;
    asks.push(line.replace(/^\s*[-*]\s+/,'').trim());
  }
  if (!asks.length) add('FAIL','brief-ask',['Asks:'],'the copy notes need an Asks: block with a mapping',fix);
  const editorial = [/\btell (?:us |visitors )?(?:our|the|their) story\b/i, /\bshow how (?:it|the game) plays\b/i, /\bmeet (?:the|our) bosses\b/i];
  for (const pattern of editorial) {
    const request = (brief + '\n' + notes.split('Asks:')[0]).match(pattern);
    if (request && !asks.some(line => pattern.test(line) || contentWords(request[0]).some(w => w.length >= 4 && !['tell','show','meet'].includes(w) && contentWords(line.split('->')[0]).includes(w)))) {
      add('FAIL','brief-ask',[request[0]],'Map the requested editorial content to its section.',fix);
    }
  }
  const mappings = [];
  for (const line of asks) {
    const skip = line.match(/^(.+?)\s*->\s*none:\s*(\S.*)$/i);
    if (skip) add('WARN','brief-ask',[skip[1]],skip[1]+' — '+skip[2],fix);
    const match = line.match(/^(.+?)\s*->\s*#([^\s#:]+)(?:\s*:\s*(.*))?$/);
    if (!match && !skip) { add('FAIL','brief-ask',[line],'invalid ask mapping',fix); continue; }
    const ask = (match || skip)[1].trim();
    const declared = match?.[3]?.trim().toLowerCase();
    const outcome = declared ? (outcomes.includes(declared) ? declared : null) : inferOutcome(ask);
    // A deferral can mention a planned, absent ID. Only resolve a reading
    // answer that the notes explicitly say is already present.
    const answer = skip && outcome==='show' && /\b(answered|shown|covered|provided)\b/i.test(skip[2])
      ? skip[2].match(/#([\w-]+)/)?.[1] : null;
    const id = match?.[2] || (page?.ids?.has(answer) ? answer : null);
    const row = {ask,id:id || null,outcome};
    mappings.push({row,line,skip,declared});
  }
  const legacy = mappings.every(m=>!m.declared);
  for (const {row,line,skip,declared} of mappings) {
    row.legacy = legacy;
    const {ask,id,outcome} = row;
    rows.push(row);
    const target = page && id && page.ids.get(id);
    if (page && id && !target) add('FAIL','brief-ask',[line],'target #'+id+' is missing from the page',fix);
    if (editorial.some(pattern => pattern.test(ask)) && (!id || outcome !== 'show' || (page && !isSectionTarget(target)))) add('FAIL','brief-ask',[line],'This editorial ask needs a show destination.',fix);
    if (!outcome) {
      row.detail = 'choose play, go, send, file or show';
      add('WARN','ask-outcome',[ask],'"'+ask+'": '+row.detail,fix);
      continue;
    }
    if (!declared && !skip) add('WARN','ask-outcome',[ask],'"'+ask+'": add ": '+outcome+'" to confirm the inferred outcome.',fix);
    if (skip && !id) { row.state='preview'; row.detail=skip[2]; continue; }
    if (!page) continue; // A writer can lint the notes before the page exists.
    const sharedOutcome = mappings.some(m=>m.row.outcome===outcome && m.row.id && m.row.id!==id);
    Object.assign(row,assessAsk(row,page,supply,sharedOutcome,brief+' '+notes.split('Asks:')[0]));
    if (!target) continue;
    if (outcome==='send' && !target.control && !skip && row.missingForm && !declared) {
      add('FAIL','brief-ask',[line],'#'+id+' needs a field or button for "'+ask+'"',fix);
    } else if (row.state==='pretends') {
      add('FAIL','ask-outcome',[line],'"'+ask+'" at #'+id+': '+row.detail+'.',remedy(outcome),{where:'#'+id+' ('+outcome+')'});
    } else if (row.state==='preview') {
      add('WARN','ask-outcome',[line],'"'+ask+'" is a preview: needs '+row.detail+'.'+(row.hint ? ' '+row.hint : ''),remedy(outcome));
    }
  }
  return rows;
}

function lint(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const isHtml = /\.html?$/i.test(file);
  const publicHtml = isHtml ? outsideExamples(raw) : raw;
  const R = isHtml ? readHtml(publicHtml) : readText(raw);
  R.publicHtml = publicHtml;
  R.raw = raw; R.file = file;
  // --kind wins; else the kind the page declares (as the gate reads it), so a game linted by hand keeps its nouns
  const kindNow = KIND || R.kind || '';
  const saved = KIND; KIND = kindNow;
  try { return { ...lintRead(R, isHtml), file, kind: kindNow || null }; } finally { KIND = saved; }
}
function lintRead(R, isHtml) {
  const body = R.blocks.map((b) => b.text);
  const text = body.join('\n');
  const prose = R.blocks.filter((b) => wc(b.text) >= 5).map((b) => b.text).join(' ');
  const proseBlocks = R.blocks.filter((b) => wc(b.text) >= 5).map((b) => b.text);
  const words = wc(text);
  const out = [];
  // hits are { m: what matched, s: the sentence it is in } (or plain strings); the gate makes one finding of each
  const hitOf = (h) => (typeof h === 'string' ? { m: h, s: h } : h);
  const exOf = (h) => { const x = hitOf(h); return x.m === x.s ? x.s : `"${x.m}" in: ${x.s}`; };
  const add = (sev, id, hits, msg, fix, extra = {}) => out.push({ sev, id, count: Array.isArray(hits) ? hits.length : hits, msg, fix,
    examples: Array.isArray(hits) ? [...new Set(hits.map(exOf))].slice(0, 4).map((e) => clip(e)) : [],
    hits: Array.isArray(hits) ? hits.map(hitOf).map((x) => ({ match: clip(x.m, 80), sentence: clip(x.s, 160) })) : [], ...extra });
  // every match of a pattern, with its sentence; checked against the copy and, for the old slop, the title and meta too
  const hitsIn = (re, src = body) => src.flatMap((b) => [...b.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'))].map((m) => ({ m: m[0].trim(), s: sentenceAt(b, m.index) })));
  const withMeta = [...body, R.title, R.meta].filter(Boolean);

  // ---- FAIL: residue, the old slop, stock phrases
  // a [NEED: ...] in a draft marks a gap for the client's list; on a page it is residue
  const residue = [...(isHtml ? RESIDUE : RESIDUE.filter((re) => !/NEED/.test(re.source))), ...(isHtml ? MARKDOWN : [])].flatMap((re) => hitsIn(re, withMeta));
  if (residue.length) add('FAIL', 'copy-residue', residue, 'chatbot residue, a template token, markdown or a [NEED] left on the page', 'write the real words from the brief; a fact the page needs and the brief leaves out is a plausible one with data-assumed, listed in the report (copy.md, What may be assumed); else leave the element out');
  if (!isHtml) { const need = hitsIn(/\[NEED\b[^\]]*\]?/i, withMeta); if (need.length) add('INFO', 'copy-need', need, `${need.length} open [NEED] gap${need.length > 1 ? 's' : ''} in the draft`, 'list each under "Client must supply"; on the page, a fact the page needs to work is assumed (data-assumed, copy.md, What may be assumed), proof is left out'); }
  // a fact held back, or a note about the build: one finding per kind, one hit per sentence
  const pricedPage = PRICE_FIGURE.test(text);
  for (const w of WITHHELD) {
    const res = [...w.res, ...(w.bare && !pricedPage ? w.bare : [])];
    const seen = new Set(), hits = res.flatMap((re) => hitsIn(re, withMeta)).filter((h) => !seen.has(h.s) && seen.add(h.s));
    if (hits.length) add('FAIL', 'copy-withheld', hits, `${w.msg}${hits.length > 1 ? ` (${hits.length} lines)` : ''}`, w.fix);
  }
  // a listed word inside the client's name (Elevate Pilates, Beacon Dental) is the name, not copy: the name as the
  // page writes it (same case, whole words) is left out and counted once below
  const brandRes = (R.brands || []).filter((n) => SLOP.some((w) => wordRe(w).test(n))).map((n) => new RegExp(`(?<![\\w-])${esc(n).replace(/ /g, '\\s+')}(?![\\w-])`, 'g'));
  const inBrand = (b, i, len) => brandRes.some((re) => [...b.matchAll(re)].some((x) => x.index <= i && i + len <= x.index + x[0].length));
  const branded = [];
  const slopIn = (src, mark) => {
    const found = [];
    for (const w of SLOP) for (const b of src) for (const m of b.matchAll(wordRe(w))) {
      const after = b.slice(m.index + m[0].length, m.index + m[0].length + 40), before = b.slice(Math.max(0, m.index - 40), m.index);
      if (literal(w, after, before)) continue;
      if (inBrand(b, m.index, m[0].length)) { if (mark) branded.push({ m: m[0].toLowerCase(), s: sentenceAt(b, m.index) }); continue; }
      found.push({ m: m[0].toLowerCase(), s: sentenceAt(b, m.index) });
    }
    return found;
  };
  const slop = slopIn(withMeta, true);
  if (slop.length) add('FAIL', 'copy-slop-word', slop, `old slop words (${[...new Set(slop.map((s) => s.m))].slice(0, 6).join(', ')})`, 'replace each word with the fact it stands in for: the step count, the figure, the material, the place (a word in the client\'s own name is not counted when the logo, the title before its ":" or og:site_name writes the name)');
  if (branded.length) add('WARN', 'copy-brand-word', branded, `the brand name holds a listed word (${[...new Set(branded.map((s) => s.m))].join(', ')}): read as the name, not counted`, 'keep it when the brief gives this name and say so in the report; a name you coined gets another (copy.md, names.json)');
  const arSlop = ARABIC_SLOP_AND_CALQUES.flatMap((re) => hitsIn(re, withMeta));
  if (arSlop.length) add('FAIL', 'copy-arabic-slop-calque', arSlop, 'stock Arabic phrases or literal English calques', 'use idiomatic Arabic and concrete facts from the brief');
  const ptStock = PORTUGUESE_STOCK.flatMap((re) => hitsIn(re, withMeta));
  if (ptStock.length) add('FAIL', 'copy-portuguese-stock', ptStock, 'stock Portuguese phrases that fit any business', 'say what this business does, for whom, with one fact from the brief');
  const stock = [...STOCK, FALSE_RANGE].flatMap((re) => hitsIn(re, withMeta));
  if (stock.length) add('FAIL', 'copy-stock-phrase', stock, 'stock phrases that fit any business', 'say what this business does, for whom, with one fact from the brief');
  // words in a part the lint skips (a UI mock, a hidden or aria-hidden part): a product's own screen may hold them,
  // but copy moved into such a part to get past the lint is still copy
  const unread = R.unread || [];
  const hid = [...slopIn(unread), ...STOCK.flatMap((re) => hitsIn(re, unread))];
  if (hid.length) add('WARN', 'copy-unread', hid, `${hid.length} slop word${hid.length > 1 ? 's or phrases' : ' or phrase'} inside a UI mock or a hidden part (not counted above)`, 'if a visitor reads it as the page\'s copy, it is copy: fix it there; a real product screen\'s own strings may stay, say so in the report');

  // ---- budgeted devices: WARN over the budget, FAIL at twice the budget plus one or more
  const budget = (id, hits, max, msg, fix, failAt = max * 2 + 1) => {
    if (hits.length >= failAt) add('FAIL', id, hits, `${msg}: ${hits.length}, budget ${max} (a tic, not a device)`, fix, { budget: max });
    else if (hits.length > max) add('WARN', id, hits, `${msg}: ${hits.length}, budget ${max}`, fix, { budget: max });
    else if (hits.length) add('INFO', id, hits, `${msg}: ${hits.length} of ${max}`, '', { budget: max });
  };
  const bodyHeadings = R.headings.filter(h => !h.footer && h.level <= 4);
  const hText = bodyHeadings.map(h => h.text);
  const hMain = bodyHeadings.map(h => h.main ?? h.text);
  budget('copy-two-fragment', hMain.filter((h) => /^[^.?!]{2,48}[.!] [^.?!]{2,55}[.!]?$/.test(unabbr(h)) && wc(h) <= 14), 1, 'two-fragment headings "X. Y."', 'spend it once where it lands hardest; give the other headings a plain label, a claim or the thing they name');
  budget('copy-number-pair', hMain.filter((h) => new RegExp(`^${NUM}\\b[^.]*?[,.]\\s+${NUM}\\b`, 'i').test(unabbr(h))), 1, 'number-pair headings "Four X, one Y"', 'say what the section holds ("Recent buildings") and let the first line carry the claim');
  // a question in the buyer's words (an FAQ entry) is not the device
  const contrast = hitsIn(/, not (?!only|just)[a-z]|\bisn't\b|\bnot just\b|\brather than\b|\binstead of\b|\bwithout the\b|\bnot by\b/i, body.filter((b) => !/\?\s*$/.test(b)));
  budget('copy-contrast', contrast, 2, 'contrast frames ("X, not Y", isn\'t, rather than, instead of, without the)', 'state the positive fact on its own; count all the forms together');
  budget('copy-negation', hitsIn(/\bNo [^.,\n]{1,30}(, no |\. No )[^.\n]{0,40}/), 1, 'negation runs "No X, no Y"', 'keep one, and only if each item is a refusal a buyer can check');
  const virtue = [];
  for (const b of proseBlocks) for (const w of VIRTUE) for (const m of b.matchAll(wordRe(w))) {
    const word = m[0].toLowerCase(), after = b.slice(m.index + m[0].length, m.index + m[0].length + 30), before = b.slice(Math.max(0, m.index - 50), m.index);
    if (virtueLiteral(word, after, before)) continue;
    virtue.push({ m: word, s: sentenceAt(b, m.index) });
  }
  budget('copy-virtue', virtue, 2, 'virtue words about the business (honest, calm, quiet, actually, simply...; a quiet room or calm water is literal and not counted)', 'show it with a fact or a limit from the brief instead of saying it');
  const riders = hitsIn(/, (ensuring|enabling|allowing|empowering|helping|letting|giving|making it|creating|delivering|fostering)\b[^\n]*/i);
  budget('copy-ing-rider', riders, 1, '-ing riders (", ensuring...", ", allowing...")', 'end the sentence at its claim, or make the rider its own sentence with a subject', 99);
  // one fact repeated word for word where it belongs (copy.md) is one use
  const phrases = (re) => [...new Set(body.flatMap((b) => [...b.matchAll(new RegExp(re.source, 'gi'))].map((m) => m[0].toLowerCase())))];
  budget('copy-since', phrases(/\bsince (19|20)\d\d\b/), 1, '"since [year]"', 'say it once, where it matters', 99);
  budget('copy-response-time', phrases(/\b(within|in under) (one|two|three|24|48|\d+) (working |business )?(days?|hours?)\b/), 1, 'response-time promises', 'keep one, only if the brief gives it', 99);
  const puff = [...PUFF, ...METAPHOR].flatMap((re) => hitsIn(re));
  budget('copy-puffery', puff, 0, 'puffery and dead metaphors (serves as, pivotal, in the heart of, where X meets Y, the digital landscape, your wellness journey, a unique experience)', 'name the street, the figure or the outlet; plain "is" and "has" read as a person', 99);
  const capped = CAP_WORDS.flatMap((re) => hitsIn(re));
  if (capped.length) add('WARN', 'copy-cap-word', capped, `${capped.length} word${capped.length > 1 ? 's' : ''} that stand in for a claim (innovative, streamlined, curated, high-quality, hassle-free)`, 'say what is new, how many steps it saves, who chose it and how, what it is made of');
  budget('copy-reveal', REVEAL.flatMap((re) => hitsIn(re)), 0, 'staged reveals and process talk ("The result?", "One thing changed: X", "this section")', 'make the point directly; the page never talks about itself', 99);
  const proofy = hitsIn(/\b\d+(\.\d+)?\s?x (faster|more|better|cheaper|quicker)\b|\b\d[\d,.]*\s?(k|m)?\+ (teams|customers|users|companies|businesses|clients|people|members|creators|developers|happy)\b|\b(9\d|100)% (of )?(customers|clients|users|satisfaction|satisfied)\b/i);
  if (proofy.length) add('WARN', 'copy-proof-figure', proofy, `${proofy.length} proof figure${proofy.length > 1 ? 's' : ''} ("3x faster", "10,000+ teams", "98% satisfied")`, 'keep a figure only when the brief gives it, with its unit and in a sentence; never round, never invented');

  // ---- punctuation
  const emd = (prose.match(/—/g) || []).length;
  if (emd > 2) add('WARN', 'copy-em-dash', emd, `${emd} em dashes in the body (budget 2)`, 'use a comma, a colon, parentheses or a full stop where each is natural');
  const bang = [...body.filter((b) => b.includes('!') && /[a-z]/i.test(b))];
  if (bang.length) add('WARN', 'copy-exclaim', bang, `${bang.length} line${bang.length > 1 ? 's' : ''} with an exclamation mark`, 'end on a full stop: copy.md bans exclamation marks');
  const arrows = R.lines.filter((l) => /(→|->|⟶|↗|»)\s*$/.test(l.text)).map((l) => l.text);
  if (arrows.length >= 3) add('WARN', 'copy-arrows', arrows, `${arrows.length} links or lines ending on a typed arrow`, 'the label says where it goes; the kit draws the one arrow on the main button (svg.m-arrow)');
  const emoji = R.lines.filter((l) => /^\p{Extended_Pictographic}/u.test(l.text)).map((l) => l.text);
  if (emoji.length >= 2) add('WARN', 'copy-emoji', emoji, `${emoji.length} lines that start with an emoji`, 'a list needs no pictures for bullets; an icon from icons.mjs where a mark helps');

  // ---- numbers in strips, markers, labels
  // a run of short number lines with no sentence between: a stat strip. Prices and times are a menu or a timetable,
  // and step numbers set apart (01, 02) are counted as step numbers (copy-numbered), not as figures.
  const PRICE = /^([$€£]\s?)?(\d{1,6}|\d{1,3}([.,' ]\d{3})+)([.,]\d{1,2})?\s?(€|£|\$|eur|kr|chf|zł|,-)?$/i;
  const TIME = /^\d{1,2}[:.]\d\d\s?(am|pm|a\.m\.|p\.m\.)?(\s?[–-]\s?\d{1,2}[:.]\d\d\s?(am|pm)?)?$/i;
  const STAT = /^[~<>≈+−-]?\s?[$€£]?\d[\d,.]*\s?(%|\+|k|kg|m|ms|min|x|×|★|\/5|\/10| ?of \d+| ?days?| ?hrs?| ?hours?| ?years?| ?weeks?)?$|^\d+(\.\d)?\s?\/\s?5$/i;
  let run = { s: 0, t: 0, l: [] }; const strips = [];
  // one unit down a column (75 min, 60 min, 45 min) is a timetable or a spec list, not a strip of claims
  const unit = (l) => (l.match(/[^\d\s.,]+\s*$/) || [''])[0].trim().toLowerCase();
  const endRun = () => {
    // plain numbers counting up from 1 (1, 2, 3 on a row of cards) are step numbers, as 01, 02 are
    const steps = run.l.length >= 2 && run.l.every((l, i) => /^\d{1,2}\.?$/.test(l) && parseInt(l, 10) === i + 1);
    const units = new Set(run.l.filter((l) => !TIME.test(l)).map(unit));
    if (!steps && (run.s >= 3 || (run.s >= 2 && run.s + run.t >= 3)) && !(units.size === 1 && !units.has(''))) strips.push(run.l.join(' / '));
    run = { s: 0, t: 0, l: [] };
  };
  for (const { text: l } of R.lines) {
    if (/^0\d\.?$/.test(l)) continue;
    if (PRICE.test(l) && /[.,]\d{2}\b|[$€£]|eur|kr|chf/i.test(l)) continue;
    if (TIME.test(l)) { run.t++; run.l.push(l); } else if (STAT.test(l)) { run.s++; run.l.push(l); } else if (wc(l) > 9) endRun();
  }
  endRun();
  if (strips.length) add('WARN', 'copy-stat-strip', strips, `stat strip x${strips.length}`, 'a strip only of figures the brief gives (a price, hours, a count); otherwise put each number in the sentence it proves, or leave it out');
  const numbered = R.lines.filter((l) => /^0\d\.?$/.test(l.text)).length;
  if (numbered >= 6) add('WARN', 'copy-numbered', numbered, `${numbered} step numbers`, 'name each step in its own words, or by its hour or date; never 01, 02 counters (SKILL.md, Never)');


  // ---- people and names, mocks included
  const people = CAST.filter((n) => new RegExp(`\\b${esc(n)}\\b`).test(R.all));
  if (people.length) add('WARN', 'copy-cast', people, `default-cast names: ${people.join(', ')}`, 'person names come only from the brief; a mock\'s names fit its locale and are not the names every model picks');
  const brandText = [R.title, ...R.headings.filter((h) => h.level === 1).map((h) => h.text)].join(' ');
  const cos = CAST_CO.filter((n) => new RegExp(`\\b${esc(n)}\\b`).test(R.all));
  const brandAll = cos.filter((n) => COINED.has(n) && new RegExp(`\\b${esc(n)}\\b`).test(brandText));
  // a name the brief gives is the client's, not coined: names.json beside the page says so (2.5.3: "Kestrel" FAILed
  // twice although the brief named it and names.json said "given by the brief")
  const given = givenNames(R.file);
  const brandCos = brandAll.filter((n) => ![...given].some((g) => new RegExp(`\\b${esc(n.toLowerCase())}\\b`).test(g)));
  if (brandAll.length > brandCos.length) add('INFO', 'copy-cast-company', brandAll.filter((n) => !brandCos.includes(n)), `the brand is a name models coin, given by the brief (names.json): ${brandAll.filter((n) => !brandCos.includes(n)).join(', ')}`, 'keep it; say in the report that the brief gives it');
  if (brandCos.length) add('FAIL', 'copy-cast-company', brandCos, `the brand is a name every model coins: ${brandCos.join(', ')}`, 'coin another name and search it (copy.md, names.json); if the brief gives this name, write it in names.json beside the page as {"name": "<it>", "coined": false, "source": "the brief"}');
  let otherText = R.all;
  for (const name of given) otherText = otherText.replace(new RegExp(`\\b${esc(name)}\\b`, 'gi'), ' ');
  const otherCos = cos.filter(n => !brandAll.includes(n) && new RegExp(`\\b${esc(n)}\\b`).test(otherText));
  if (otherCos.length) add('WARN', 'copy-cast-company', otherCos, `default fictional company names: ${otherCos.join(', ')}`, 'coin another name (copy.md, names.json)');
  const quotes = body.filter((b) => /^["“][^\n]{20,}["”]$/.test(b)).length;
  if (quotes >= 3) add('INFO', 'copy-quotes', quotes, `${quotes} quoted testimonials`, 'only quotes the brief gives, with name and role or town; none is fine');

  // ---- the footer: facts, not a sign-off
  const footLines = R.lines.filter((l) => l.footer).map((l) => l.text);
  const tailLines = footLines.length || !isHtml ? footLines : R.lines.slice(-10).map((l) => l.text);
  const signoff = tailLines.filter((l) => /^(made|designed|built|crafted|roasted|grown|brewed|baked|written|fired|poured|stitched|shot|printed|sewn|cooked)\b[^.]{0,40}\b(in|by|on|with|at|since)\b/i.test(l) || /^(every|since) [^.]{3,30}\.$/i.test(l));
  if (signoff.length) add('WARN', 'copy-footer-signoff', signoff, 'a sign-off line in the footer', 'the footer holds facts: the brand, the year, Privacy, Terms, the credits line');
  const cy = [...(R.all + ' ' + R.title).matchAll(/©\s*(?:[^\d\n]{0,30}?)((?:19|20)\d\d)(?:\s*[–-]\s*((?:19|20)\d\d))?/g)].map((m) => +(m[2] || m[1]));
  if (cy.length && Math.max(...cy) < YEAR) add('WARN', 'copy-stale-year', cy.map(String), `the copyright line says ${Math.max(...cy)}`, `write the current year (${YEAR})`);

  // ---- lists of three and rhythm: information only, unless the rhythm is a drumbeat
  const triads = [...prose.matchAll(/(?:^|[.:;!?] |, )([a-z][\w'-]*(?: [\w'-]+){0,2}), ([a-z][\w'-]*(?: [\w'-]+){0,2}),? (?:and|or) ([\w'-]+)/gi)].map((m) => m[0].replace(/^[.:;!?,] /, ''));
  if (triads.length) add('INFO', 'copy-triads', triads, `${triads.length} list${triads.length > 1 ? 's' : ''} of three (about one in ${Math.round(words / triads.length)} words)`, 'fine when there are three things; never back to back');
  const sents = sentencesOf(prose);
  if (sents.length >= 15) {
    const lens = sents.map(wc), mean = lens.reduce((a, b) => a + b, 0) / lens.length;
    const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length), frag = lens.filter((n) => n <= 4).length / lens.length;
    add('INFO', 'copy-rhythm', 0, `${sents.length} sentences, mean ${mean.toFixed(1)} words, spread ${sd.toFixed(1)}, ${(frag * 100).toFixed(0)}% of 4 words or fewer`, '');
    if (sd < 4) add('WARN', 'copy-rhythm', 0, `every sentence about ${mean.toFixed(0)} words long (spread ${sd.toFixed(1)})`, 'let length follow meaning: one sentence a section may run long');
    if (frag > 0.3) add('WARN', 'copy-rhythm', 0, `${(frag * 100).toFixed(0)}% of sentences are 4 words or fewer`, 'join the fragments that carry one thought');
  }
  // ---- the copy notes: the fact sheet, the voice card and the draft come before the page
  const insideSkill = R.file && (path.resolve(R.file) + path.sep).startsWith(SKILL_DIR + path.sep);
  let notes = null, asks = [];
  const nf = isHtml ? findNotes(R.file) : R.file;
  const page = isHtml ? pageTargets(R.raw,R.file) : staticPageForNotes(R.file);
  if (page && isHtml) {
    // a label above a heading (SKILL.md, Never): a kicker class, a sticker or tag, a chapter-head, or a short line in
    // capitals directly above an h1 to h6. No exception: a chapter is named by its h2, a game's world by its art.
    for (const node of page.nodes) {
      const next = page.nodes[node.end];
      if (!next || !/^h[1-6]$/.test(next.name) || node.inHeading) continue;
      const children = page.nodes.slice(node.start,node.end);
      if (children.slice(1).some(n => n.end === node.end && n.start > node.start && labelled(n))) continue;
      if (!labelled(node)) continue;
      const words = children.map(n => n.text).join(' ').replace(/\s+/g,' ').trim();
      add('FAIL','copy-eyebrows',[words || node.name],'a label above a heading','drop it; if the page truly needs the words (a chapter a reader navigates), put them in the heading’s own line and type');
    }
    // copy-heading-label (WARN): any other short line (six words at most, no full stop) set directly above an h1 or h2,
    // outside a figure, nav, footer, form or link: small or tracked, it reads as a kicker all the same. An announcement
    // pill or badge (a link or not, up to twelve words) over the h1 or an h2 is told the same way
    const NOT_TEXT = /^(?:a|button|img|svg|picture|video|canvas|iframe|nav|ul|ol|dl|form|input|select|textarea|label|figure|figcaption|table|blockquote|h[1-6])$/;
    const BADGE = /^(?:pill|badge|announce\w*|news)$|[-_](?:pill|badge|announce\w*)$/;
    const candidate = (n) => {
      const next = page.nodes[n.end];
      const badge = (n.get('class') || '').split(/\s+/).some(c => BADGE.test(c));
      if (!next || !/^h[12]$/.test(next.name) || n.inHeading || (n.inLabel && !(badge && n.name === 'a')) || labelled(n)) return false;
      if (!/^(?:p|span|div|small|strong|b|em|i|time|mark)$/.test(n.name) && !(badge && n.name === 'a')) return false;
      if (page.nodes.slice(n.start + 1,n.end).some(x => NOT_TEXT.test(x.name) && !(badge && x.name === 'svg'))) return false;
      if (page.nodes.slice(0,n.start).some(x => x.end > n.start && /^(?:figure|figcaption|nav|footer|form|button|a|label|dialog)$/.test(x.name))) return false;
      const words = page.nodes.slice(n.start,n.end).map(x => x.text).join(' ').replace(/\s+/g,' ').trim();
      if (badge) return /[\p{L}\p{N}]/u.test(words) && words.split(' ').length <= 12;
      return /[\p{L}\p{N}]/u.test(words) && words.split(' ').length <= 6 && words.length <= 48 && !/[.!?…]$/.test(words);
    };
    for (const node of page.nodes) {
      if (!candidate(node)) continue;
      if (page.nodes.slice(0,node.start).some(x => x.end === node.end && (candidate(x) || labelled(x)))) continue;
      const words = page.nodes.slice(node.start,node.end).map(x => x.text).join(' ').replace(/\s+/g,' ').trim();
      add('WARN','copy-heading-label',[words],'a short line directly above a heading reads as a label','drop it, or move the words into the heading’s own line and type; never small caps or a tracked tiny line');
    }
    function labelled(n) {
      const classes = (n.get('class') || '').split(/\s+/);
      if (classes.some(c => EYEBROW.test(c) || c === 'chapter-head') || n.get('data-world-tag') !== null || n.get('data-sticker') !== null) return true;
      const words = page.nodes.slice(n.start,n.end).map(x => x.text).join(' ').replace(/\s+/g,' ').trim();
      // capitals drawn into an icon (a file type on a document glyph, a chip's logo) are the icon's, not a label
      const stop = page.nodes[n.end]?.at ?? R.raw.length;
      if (page.nodes.slice(0,n.start + 1).some(x => x.end === n.end && /<(?:svg|img|picture)\b/i.test(R.raw.slice(x.at,stop)))) return false;
      return /^(?=.*[A-Z])[A-Z\d\s-]{2,36}$/.test(words);
    }
  }
  let brief = '', dealtShape = '', move = null;
  if (nf) {
    try {
      const plan = JSON.parse(fs.readFileSync(path.join(path.dirname(nf),'plan.json'),'utf8'));
      brief = plan.brief || '';
      dealtShape = plan.story || '';
      move = plan.move || null;
    } catch {}
  }
  const sourceNotes = nf && fs.existsSync(nf) ? fs.readFileSync(nf,'utf8') : '';
  const vocabulary = copyTerms({ title: R.title, description: R.meta, heroText: R.headings.find(h => h.level === 1)?.text }, { category: CATEGORY, products: headingSubjects(brief,sourceNotes) });
  for (const {h, sev, msg} of headingFindings(R.headings.map(h => ({...h, full:h.text, foot:h.footer})), vocabulary)) {
    add(sev, 'copy-headings', [h.full], msg, sev === 'WARN' ? 'name the subject if the heading is unclear' : '');
  }
  if (!isHtml && /^copy\.md$/i.test(path.basename(R.file || ''))) notes = notesFindings(R.raw, path.basename(R.file), page, brief, dealtShape, move);
  else if (isHtml && !insideSkill) {
    const nf = findNotes(R.file);
    if (!nf) add('FAIL', 'copy-notes', ['.taste-skill/copy.md'], 'no copy notes: .taste-skill/copy.md is missing beside the page (or one or two folders up)', 'before the page, copy the block in references/copy.md (The copy notes) to .taste-skill/copy.md and fill the fact sheet, the voice card and the draft');
    else { let t = ''; try { t = fs.readFileSync(nf, 'utf8'); } catch { /* unreadable reads as empty */ } const rel = path.relative(process.cwd(), nf); notes = notesFindings(t, rel && !rel.startsWith('..') && !path.isAbsolute(rel) ? rel : nf, page, brief, dealtShape, move); }
  }
  if ((isHtml && !insideSkill) || (!isHtml && /^copy\.md$/i.test(path.basename(R.file || '')))) {
    if (isHtml && page && mascotRequest(brief)) {
      const count = page.mascotHosts.size;
      if (count < 3) add('WARN','mascot-once',[String(count)],'The requested mascot appears in '+count+' places.','Give it distinct poses in the hero, a content section and the close or footer.');
    }
    if (isHtml && page && (brief || sourceNotes)) {
      const facts = sourceNotes.match(/^##\s+Fact sheet\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/im)?.[1] || '';
      const nameText = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
      const evidence = ' ' + nameText(brief + '\n' + facts.replace(/^Assumed:.*$/gim,'')) + ' ';
      for (const node of page.nodes) {
        if (node.example) continue;
        const caseCard = (node.work || /\b(case|project|client)(?:-card)?\b/.test(node.get('class') || '')) && ['article','li','figure'].includes(node.name);
        const label = node.get('data-project-name') || node.get('data-client-name') || node.get('data-case-name') ||
          (caseCard && page.nodes.slice(node.start,node.end).find(n=>/^h[2-5]$/.test(n.name))?.text);
        if (!label || evidence.includes(' ' + nameText(label) + ' ')) continue;
        const words = nameText(label).split(' ').filter(w => !/^(a|an|the|of|in|for|and|at|to)$/.test(w));
        const explicit = ['data-project-name','data-client-name','data-case-name'].some(attr => node.get(attr));
        if (explicit || words.some(w => !evidence.includes(' ' + nameText(w) + ' ') && !evidence.includes(' ' + nameText(w) + 's '))) add('FAIL','invented-work',[label],'This work name has no source in the brief or fact sheet.','Use the kind of work supplied by the brief.');
      }
    }
    asks = briefAsks(sourceNotes,page,add,brief);
    // a price is supplied when the brief gives it ("Rooms from 140 euro") or when the notes' fact sheet derives it from
    // one the brief gives, on one line ("Rates: double from €140 (brief); balcony €165, family €230, derived from it");
    // only a price with neither source is invented. A rate under the brief's "from" price contradicts it. (r9 Haus Alma:
    // copy.md asks a guesthouse for its rates, and every assumed rate above the brief's 140 euro WARNed)
    const money = /(?:[€£$]|USD|EUR|GBP)\s*\d+(?:[.,]\d+)*|\d+(?:[.,]\d+)*\s*(?:[€£$]|USD\b|EUR(?:OS?)?\b|GBP\b|dollars?\b|pounds?\b)/gi;
    const moneyKey = term => (/€|eur/i.test(term) ? '€' : /£|gbp|pound/i.test(term) ? '£' : '$') + term.match(/\d+(?:[.,]\d+)*/)[0].replace(/[.,](?=\d{3}\b)/g, '').replace(/[.,]0+$/, '');
    const amount = key => Number(key.slice(1).replace(',', '.'));
    const briefPrices = new Set((brief.match(money) || []).map(moneyKey));
    const fromPrices = [...brief.matchAll(new RegExp('\\bfrom\\s+(' + money.source + ')', 'gi'))].map(m => moneyKey(m[1]));
    const factSheet = sourceNotes.match(/^##\s+Fact sheet\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/im)?.[1] || '';
    const derivedPrices = new Set(factSheet.split(/\r?\n/).filter(line => (line.match(money) || []).some(t => briefPrices.has(moneyKey(t))))
      .flatMap(line => line.match(money) || []).map(moneyKey));
    if (isHtml && page) for (const node of page.nodes.filter(n => !n.example && n.get('data-assumed') !== null)) {
      const value = page.nodes.slice(node.start,node.end).filter(n => !n.example).map(n => n.text).join(' ').trim();
      const duration = /\b(?:\d+|a|an|one|two|three|four|five|six|seven|eight)[ -]+(?:(?:working|business)[ -]+)?(?:hours?|days?|weeks?|months?)\b/gi;
      const timing = /\b(?:within|ship(?:s|ping)?|deliver\w*|repl\w*|respond\w*|response|rollout|weeks?)\b/i;
      const normalizeTerm = term => term.toLowerCase().replace(/eur/g,'€').replace(/usd/g,'$').replace(/gbp/g,'£').replace(/[\s-]/g,'').replace(/,(?=\d{3}\b)/g,'').replace(/^([\d.,]+)([€£$])$/, '$2$1');
      const missing = (pattern, text) => {
        const supplied = new Set((brief.match(pattern) || []).map(normalizeTerm));
        return (text.match(pattern) || []).some(term => !supplied.has(normalizeTerm(term)));
      };
      const prices = (value.match(money) || []).map(moneyKey);
      const under = prices.find(p => fromPrices.some(f => f[0] === p[0] && amount(p) < amount(f)));
      const invented = prices.filter(p => !briefPrices.has(p) && !derivedPrices.has(p));
      if (under) add('WARN','assumed-terms',[value],`An assumed element gives ${under}, under the brief's "from ${fromPrices.find(f => f[0] === under[0])}".`,'Keep every rate at or above the price the brief gives as its lowest.');
      else if (invented.length || value.split(/[.!?\n]/).some(line => timing.test(line) && missing(duration,line)))
        add('WARN','assumed-terms',[value],invented.length ? `An assumed element gives a price with no source (${[...new Set(invented)].join(', ')}): neither the brief nor the notes' fact sheet derives it.` : 'An assumed element gives a commercial duration.',
          invented.length ? (briefPrices.size ? `Derive it from the brief's price in the fact sheet, on one line with it (Rates: from ${[...briefPrices][0]} (brief); <room> <rate>, derived from it), or leave it for the enquiry.` : 'Use the rate supplied by the brief, or leave it for the enquiry.') : 'Use the timing supplied by the brief.');
    }
    if (page) for (const c of page.captions) {
      const t = c.text.trim().replace(/\s+/g,' ');
      if (!t && !c.fact) continue;
      const explanation = /\b(illustrative (?:image|picture|photo(?:graph)?|render(?:ing)?)|(?:drawing|illustration|picture|photo(?:graph)?|render(?:ing)?|image) of|(?:this|the) (?:picture|photo(?:graph)?|image|drawing|illustration) (?:is|shows|depicts|represents)|for (?:illustrative purposes|illustration only)|stock photo(?:graph)?|stand[- ]in|placeholder|shown (?:above|below|here)|made (?:in|with) code)\b/i.test(t);
      if (explanation || /^(?:illustration|drawing|render|image|photograph)[.!]?$/i.test(t) || !c.fact || !t || !c.frame || [...t].length > 60 || page.frames.get(c.frame) > 1)
        add('FAIL','caption',[t],'a picture may carry one short fact line','use one .fact-line of at most 60 characters for a name, place, size, year or price');
    }
  }
  if (notes) for (const [sev, hits, msg, fix, id] of notes.out) add(sev, id || 'copy-notes', hits, msg, fix);

  // ---- the page's structure: the hero's h1, the close, headings that say the same thing
  if (isHtml) {
    const S = structureOf(R.publicHtml);
    const cat = CATEGORY || (notes ? notes.val(/^category$/) : '');
    if (S.h1 && categoryLabel(S.h1.text, cat)) {
      const form = notes ? notes.val(/^hero form$/) : '';
      const chosen = form && LABEL_FORM.test(form);
      add(chosen ? 'INFO' : 'WARN', 'copy-h1-category', [S.h1.text], `the h1 is only a category label: "${clip(S.h1.text, 70)}"${chosen ? ' (the voice card chose this form)' : ''}`,
        'choose a hero form on purpose (copy-moves.md, The hero) and write it on the voice card; keep the category in the heading or its pictured subject and use the lead for one decision-bearing fact');
    }
    const C = S.close;
    if (C) {
      const rep = [];
      if (C.prevHead && echoes(C.head.text, C.prevHead.text)) rep.push({ m: C.prevHead.text, s: `close "${C.head.text}" / heading above "${C.prevHead.text}"` });
      for (const b of C.prevButtons) if (echoes(C.head.text, b.text)) rep.push({ m: b.text, s: `close "${C.head.text}" / button above "${b.text}"` });
      if (rep.length) add('FAIL', 'copy-close-repeat', rep, 'the close\'s heading repeats the section above it', 'the close says something new: the hero\'s promise with one fact from the brief, the admission turned into a reason, or the low-pressure exit; the button keeps the main action\'s words');
      else if (C.own.some((b) => echoes(C.head.text, b.text))) add('WARN', 'copy-close-ask', [C.head.text], `the close's heading only restates its button ("${clip(C.head.text, 60)}")`, 'the button already asks; the heading gives the reason to click now (a fact from the brief, a time, a price, the risk taken away)');
    }
    const echo = [];
    for (let i = 0; i < S.heads.length; i++) for (let j = i + 1; j < S.heads.length; j++) {
      const a = S.heads[i], b = S.heads[j];
      if (C && ((a === C.head && b === C.prevHead) || (b === C.head && a === C.prevHead))) continue;
      const shared = contentWords(a.text).filter((w) => contentWords(b.text).includes(w));
      if (shared.length >= 3) echo.push({ m: shared.join(' '), s: `"${a.text}" / "${b.text}"` });
      // neighbours (clean-1 item 6): two headings in a row share a word of five letters or more (a noun, most often:
      // "Rooms panelled in pine" then "Rooms for families")
      else if (j === i + 1) { const near = shared.filter((w) => w.length >= 5); if (near.length) echo.push({ m: near.join(' '), s: `neighbours "${a.text}" / "${b.text}"` }); }
    }
    if (echo.length) add('WARN', 'copy-heading-echo', echo, `${echo.length} pair${echo.length > 1 ? 's' : ''} of headings share a key phrase`, 'each heading says its own thing: name the part, then let the line under it carry the claim; one phrase belongs to one heading');
  }

  // ---- the owner's rules (references/copy.md, Write like a copywriter): an h1 or h2 of 7 words at most (WARN over 7, FAIL over 11),
  // and in the draft (.taste-skill/copy.md) the word budgets the gate measures on the page (too-much-text)
  for (const h of R.headings.filter((x) => !x.footer && !x.item && x.level <= 2 && wc(x.text) > 7)) {
    const n = wc(h.text);
    add(n > 11 ? 'FAIL' : 'WARN', 'copy-heading-words', [h.text], `the h${h.level} "${clip(h.text, 70)}" has ${n} words (2 to 7${n > 11 ? ', over 11 fails' : ''})`,
      'cut it to 7 words or fewer, one idea with a turn: the lead under it carries the rest; it must sit on two lines at 1440, 1024 and 768 (heading-lines)');
  }
  if (!isHtml && /^copy\.md$/i.test(path.basename(R.file || ''))) for (const [sev, hits, msg, fix] of draftBudgets(R.raw, R.file)) add(sev, 'copy-budget', hits, msg, fix);

  const order = { FAIL: 0, WARN: 1, INFO: 2 };
  out.sort((a, b) => order[a.sev] - order[b.sev]);
  return { words, headings: hText, findings: out, asks };
}

// ---------------------------------------------------------------- the draft's word budgets
// The draft under ## Draft, read part by part (H1:, Lead:, Body: ...; a draft written with # headings reads its
// paragraphs as body and the first one under a heading as its lead). The hero is the H1 and what follows it up to the
// first H2; every H2 opens a section. Running words are the lead, body, line, text, card and quote parts: headings,
// buttons, labels, the form's messages, FAQ answers (Q:, A:), the footer and the meta lines are not. Budgets: a section
// 40, a paragraph 40, a lead 18, the hero 32 (its headline, lead and terms), the page 650 (800 for software, tech and
// gaming, as --kind or the plan.json beside the notes names the kind). Each over budget is a FAIL.
const RUNNING = /^(lead|sub-?line|body|line|text|card|quote)$/i;
function draftBudgets(raw, file) {
  let kind = KIND;
  if (!kind) try { kind = String(JSON.parse(fs.readFileSync(path.join(path.dirname(file), 'plan.json'), 'utf8')).kind || ''); } catch { /* no plan */ }
  const cap = /^(software|tech|gaming)$/.test(kind) ? 800 : 650;
  let src = tidy(raw).split(/\r?\n/);
  const d = src.findIndex((l) => DRAFT_START.test(l.trim()));
  if (d < 0) return [];
  src = src.slice(d + 1);
  const e = src.findIndex((l) => DRAFT_END.test(l.trim()));
  if (e >= 0) src = src.slice(0, e);
  const parted = src.some((l) => /^([-*]\s+)?h1\s*:/i.test(l.trim()));
  const parts = []; let fence = false, foot = false, sinceHead = 9;
  for (const l0 of src) {
    const l = l0.trim();
    if (/^(```|~~~)/.test(l)) { fence = !fence; continue; }
    if (fence || !l || CARD.test(l.replace(/^[-*]\s+/, ''))) continue;
    const md = l.match(/^(#{1,6})\s+(.*)$/);
    if (md) {
      foot = /^(the\s+)?footer\b/i.test(md[2]);
      if (!parted && !DRAFT_LABEL.test(md[2])) { parts.push({ kind: 'h' + Math.min(md[1].length, 4), text: md[2] }); sinceHead = 0; }
      continue;
    }
    if (foot) continue;
    const p = l.replace(/^[-*]\s+/, '').match(PART);
    if (p) parts.push({ kind: p[1].toLowerCase().replace('-', ''), text: p[2].trim() });
    else if (!parted) { parts.push({ kind: sinceHead === 0 ? 'lead' : 'body', text: l.replace(/^[-*]\s+/, '') }); sinceHead++; }
  }
  const out = [], secs = []; let cur = null;
  for (const p of parts) {
    if (p.kind === 'h1' || p.kind === 'h2') { cur = { head: p.text, hero: p.kind === 'h1', words: 0, heroWords: p.kind === 'h1' ? wc(p.text) : 0, longest: null }; secs.push(cur); continue; }
    if (p.kind === 'footer' || !cur) continue;
    const n = wc(p.text);
    if (cur.hero && (RUNNING.test(p.kind) || p.kind === 'terms')) cur.heroWords += n;
    if (!RUNNING.test(p.kind)) continue;
    cur.words += n;
    if (!cur.longest || n > cur.longest.n) cur.longest = { n, text: p.text };
    if (/^(lead|subline)$/.test(p.kind) && n > 18) out.push(['FAIL', [p.text], `a lead of ${n} words under "${clip(cur.head, 50)}" (18 at most)`, 'one sentence: what the heading means for the visitor']);
    else if (n > 40) out.push(['FAIL', [p.text], `a paragraph of ${n} words under "${clip(cur.head, 50)}" (40 at most)`, 'cut it to two short sentences, or set what is a list as a list']);
  }
  const first = (s) => (s.longest ? `cut "${clip(s.longest.text, 50)}" (${s.longest.n} words) first` : 'cut its longest paragraph first');
  for (const s of secs) {
    if (s.hero && s.heroWords > 32) out.push(['FAIL', [s.head], `the hero "${clip(s.head, 50)}" holds ${s.heroWords} words (headline, lead and terms: 32 at most)`, first(s)]);
    else if (!s.hero && s.words > 40) out.push(['FAIL', [s.head], `the section "${clip(s.head, 50)}" holds ${s.words} running words (40 beside its heading at most)`, first(s)]);
  }
  const total = secs.reduce((a, s) => a + s.words, 0);
  if (total > cap) out.push(['FAIL', [String(total)], `the draft holds ${total} running words (${cap} at most on a ${cap === 800 ? 'software' : 'place, product or service'} page)`,
    `cut the longest sections first: ${[...secs].sort((a, b) => b.words - a.words).slice(0, 2).map((s) => `"${clip(s.head, 40)}" (${s.words})`).join(', ')}`]);
  return out;
}

// ---------------------------------------------------------------- across files
function crossFile(results) {
  if (results.length < 2) return { heroes: [], shared: [] };
  const shape = (h) => h.toLowerCase().replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\b/g, '#').replace(/[^\p{L}\p{M}# ]/gu, '').trim(); // letters and marks of any script
  // each file by its path below the folder all of them share (pages/x and pages/mobile/x are two files)
  const dirs = results.map((r) => path.resolve(path.dirname(r.file)).split(path.sep));
  let k = 0; while (dirs.every((d) => k < d.length && d[k] === dirs[0][k])) k++;
  const name = (f) => path.relative(dirs[0].slice(0, k).join(path.sep) || path.sep, path.resolve(f)).split(path.sep).join('/');
  const grams = new Map();
  for (const r of results) {
    const seen = new Set();
    for (const h of r.headings) {
      const toks = shape(h).split(/\s+/);
      for (let i = 0; i + 3 <= toks.length; i++) {
        const g = toks.slice(i, i + 3).join(' ');
        if (/^(the|a|of|and|to|in|for|your|our|we|you)( |$)/.test(g) && /( the| a| of| and| to)$/.test(g)) continue;
        if (!seen.has(g)) { seen.add(g); grams.set(g, (grams.get(g) || []).concat(name(r.file))); }
      }
    }
  }
  const shared = [...grams].filter(([, fs_]) => fs_.length >= 2).map(([g, fs_]) => `"${g}" in ${fs_.length} files: ${fs_.join(', ')}`).slice(0, 25);
  return { heroes: results.map((r) => `${name(r.file)}: ${r.headings[0] || '(no heading)'}`), shared };
}

// ---------------------------------------------------------------- run
const paths = files.map((f) => { try { return fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f; } catch { return f; } });
const results = [];
for (const f of paths) { try { results.push(lint(f)); } catch (e) { die(`cannot read ${f}: ${e.message}`); } }
const cross = crossFile(results);
for (const r of results) for (const a of r.asks) {
  const state = a.state || (a.outcome ? 'awaiting page' : a.detail);
  a.line = a.ask+' -> '+(a.outcome || 'outcome needed')+' — '+state+(a.state && a.detail ? ': '+(a.state==='preview' ? 'needs ' : '')+a.detail : '');
}
const failed = results.some((r) => r.findings.some((f) => f.sev === 'FAIL'));
if (asJson) console.log(JSON.stringify({ files: results, cross }, null, 1));
else {
  for (const r of results) {
    const n = (s) => r.findings.filter((f) => f.sev === s).length;
    console.log(`\n== ${r.file}  (${r.words} words)  ${n('FAIL')} FAIL, ${n('WARN')} WARN`);
    for (const f of r.findings) {
      console.log(`  ${f.sev.padEnd(4)} ${f.id.padEnd(20)} ${f.msg}`);
      for (const e of f.examples) console.log(`       - ${e}`);
      if (f.fix && f.sev !== 'INFO') console.log(`       fix: ${f.fix}`);
    }
    for (const a of r.asks) console.log('  '+a.line);
  }
  if (cross.heroes.length) {
    console.log('\n== across files: the first headings side by side');
    for (const h of cross.heroes) console.log('  ' + h);
    if (cross.shared.length) { console.log('== heading phrases shared across files'); for (const s of cross.shared) console.log('  ' + s); }
  }
}
process.exit(failed ? 1 : 0);
