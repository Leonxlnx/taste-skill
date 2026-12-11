// The hero's composition (heroes.json sig, measured by assets/layout/layout-check.js lyRules.heroSig at 1440x900):
// which forms of a hero sig.mjs measures, the signature the plan's dealt hero should show, and the gate's hero-match
// check, which FAILs a built hero whose composition differs from it. Node 18+, no packages.

import fs from 'node:fs';
import path from 'node:path';

// every hero: heroes.json, then each fragment beside it (heroes-<group>.json, the same shape, until it is folded into
// heroes.json), each entry with the file it came from (not enumerable, so a write of that file never carries it)
export const FRAGMENT = /^heroes-[a-z0-9]+\.json$/;
export function loadHeroes(dir) {
  const main = JSON.parse(fs.readFileSync(path.join(dir, 'heroes.json'), 'utf8'));
  const files = [{ file: 'heroes.json', data: main }];
  for (const f of fs.readdirSync(dir).filter(f => FRAGMENT.test(f)).sort()) {
    try { files.push({ file: f, data: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }); } catch (e) { throw new Error(f + ': ' + e.message); }
  }
  const heroes = [];
  for (const { file, data } of files) for (const h of data.heroes || []) { Object.defineProperty(h, 'file', { value: file, enumerable: false }); heroes.push(h); }
  return { main, files, heroes };
}
// a hero's own group files beside the kit, from the fragment it came from (heroes-<g>.json: heroes-<g>.css and
// heroes-<g>.js in assets/layout): the palette command links the stylesheet after layout.css and the plan names the
// script, so a real build carries the template's rules and moves, never only its markup. A hero of heroes.json has none.
export function heroGroupFiles(hero, dir) {
  const g = /^heroes-([a-z0-9]+)\.json$/.exec((hero && hero.file) || '');
  const file = ext => g && fs.existsSync(path.join(dir, 'heroes-' + g[1] + '.' + ext)) ? 'assets/layout/heroes-' + g[1] + '.' + ext : null;
  return { css: file('css'), js: file('js') };
}
// a hero's id from its section's classes: the first hero--<id> that is no modifier (ids may be hyphenated)
export const MODIFIERS = new Set(['peek']);
export const heroIdOf = className => (String(className || '').match(/\bhero--[a-z0-9-]+/g) || []).map(c => c.slice(6)).find(id => !MODIFIERS.has(id)) || '';

// The axes deal.mjs deals per page within what the template takes. scales: a subset of quiet, large, display (missing:
// the template's own fixed size, quiet); aligns: a subset of left, centre, right (missing: the template's own fixed
// alignment, never dealt). The longest headline on two lines at a scale: h1.maxCharsAt[scale], else the quiet
// maxChars times the size step (large 84px, display 100px over the quiet 64px).
export const SCALE_STEP = { quiet: 1, large: 1.3, display: 1.56 };
export const scalesOf = h => (Array.isArray(h.scales) && h.scales.length ? h.scales : ['quiet']).filter(s => s in SCALE_STEP);
export const alignsOf = h => Array.isArray(h.aligns) && h.aligns.length ? h.aligns : null;
export const maxCharsAt = (h, scale) => h.h1?.maxCharsAt?.[scale] ?? Math.round((h.h1?.maxChars || 45) / (SCALE_STEP[scale] || 1));

// the words of a signature heroes.json keeps (layout-check.js measures px too, for the message)
export const SIG_KEYS = ['text', 'align', 'media', 'bleed', 'h1', 'height'];
// the heroes whose words stand across the wrap above the picture when the plan's headline line says across
export const HEADLINE_FORMS = ['split', 'collage', 'triptych'];
export const PLACE_FORMS = ['band', 'bleed', 'split', 'name', 'foot'];

// the forms of a hero sig.mjs measures beside its demo as it ships, as the attributes set on its <section> for each
export function sigForms(hero) {
  const forms = {};
  if (hero.id === 'place') for (const f of PLACE_FORMS) forms[f] = { 'data-form': f };
  // (side by side the template drops data-work-window, as the PLAN's headline line says; null removes an attribute)
  if (HEADLINE_FORMS.includes(hero.id)) { forms.across = { 'data-headline': 'across' }; forms.beside = { 'data-headline': 'split', 'data-work-window': null }; }
  // a hero whose template takes both alignments (heroes.json h1.aligns) is measured in each
  const aligns = alignsOf(hero) || [];
  for (const a of aligns.slice(1)) forms['align-' + a] = { 'data-hero-align': a };
  return forms;
}

// the signature the dealt hero shows: its form's (the place form, an across headline), turned to the dealt alignment,
// with the dealt headline scale; null when the plan names no hero or heroes.json has no signature for it
export function expectedSig(plan, heroes) {
  const hero = plan && heroes.find(h => h.id === plan.hero);
  if (!hero || !hero.sig) return null;
  const forms = hero.sigForms || {};
  const form = hero.id === 'place' ? plan.heroForm
    : HEADLINE_FORMS.includes(hero.id) ? (plan.headline === 'across' ? 'across' : plan.headline === 'split' ? 'beside' : null) : null;
  const alignForm = plan.heroAlign && forms['align-' + plan.heroAlign];
  const sig = { ...(alignForm || (form && forms[form]) || hero.sig) };
  if (plan.heroAlign && sig.text !== 'over') { sig.align = plan.heroAlign; if (plan.heroAlign === 'centre') sig.text = 'centre'; }
  if (plan.heroScale) sig.h1 = plan.heroScale; else delete sig.h1;
  return { hero, form: form || (plan.heroAlign && alignForm ? 'align-' + plan.heroAlign : null), sig };
}

const TEXT = { left: 'the words on the left', centre: 'the words centred', right: 'the words on the right', over: 'the words over the picture' };
const MEDIA = { none: 'no picture', right: 'the picture to their right', left: 'the picture to their left', below: 'the picture below them', above: 'the picture above them', behind: 'the picture behind them' };
export const describe = s => s ? [TEXT[s.text] || s.text, MEDIA[s.media] || s.media].join(', ') + (s.h1 ? ', the headline ' + s.h1 : '') : 'nothing measured';

// the gate's hero-match: the built hero's signature (check.mjs at 1440x900) against the dealt hero's. Its composition
// (where the words stand, where the picture stands), the headline's size band when the plan dealt a scale and the
// alignment when it dealt one; how tall the hero is and whether its picture bleeds stay the template's business
// A type-led hero (its signature shows no picture) dealt together with a picture idea that fills its ground (plan.json
// picture: a photograph, a ground, a scene; not the type family) is built as both lines say: the picture behind the
// words, the words over it. That is the dealt composition, not a mismatch (r16: three of six pages waived it).
// A composed hero (lib/composed.mjs: a [data-scene], the big piece or the signature in the hero, opts.composed) is the
// builder's scene: only a hero dealt with a picture and built with none still FAILs.
export const groundBehind = (plan) => !!(plan && plan.picture && plan.picture.id && plan.picture.family && plan.picture.family !== 'type');
// The hero rule (clean-5 item 3; the clean refs, 7): a headline of five words or more sits at 40 to 64px, a display
// size (80px and up at 1440) only for the name or four words at most and never beside a second headline (another line
// of 40px or more in the hero). Held on every built hero with a measured headline, dealt or not; a long headline built
// at the quiet size where the plan dealt large or display is the rule, not a mismatch.
export const LONG_HEADLINE = 5, DISPLAY_PX = 80, SECOND_PX = 40, MARK_SHARE = 0.8, SMALL_PX = 36;
export function heroRule(built, o = {}) {
  if (!built || built.scene || !built.px) return [];
  const out = [];
  // (clean-8a item 3; r24 Tracewell: the name drawn huge over the real headline set at body size, "upside down" to both
  // critics): a drawn wordmark beside the headline stands smaller than it, its height under 0.8 of the headline's size.
  // Held on a composed hero too: it is the hero's type, not its composition
  if ((built.mark || 0) >= MARK_SHARE * built.px) out.push({ check: 'hero-match', where: 'hero wordmark',
    msg: 'The hero draws the name ' + built.mark + 'px tall beside a headline at ' + built.px + 'px, so the headline is the hero: the name in the header at nav size, or smaller than the headline (under ' + Math.round(MARK_SHARE * built.px) + 'px).',
    fix: 'set the wordmark at nav size in the header and let the headline be the largest line of the hero (40 to 64px at 1440); the name stands large only where the hero is the name (references/type-elements.md)' });
  // (clean-8a item 4; r24 Tracewell: live-demo's own headline at 26px, the plan's hero size line "about 26px at 1440"):
  // a hero headline you can read, 36px or more at 1440 (every template sets 40 to 64px at the quiet scale), a composed
  // hero too; a drawn headline (an svg or img in the h1) is measured by its drawing, not its font size
  if (built.px < SMALL_PX && !built.drawn) out.push({ check: 'hero-match', where: 'hero headline small',
    msg: 'The hero headline stands at ' + built.px + 'px at 1440, so set it at 40 to 64px: the headline is the hero, never a note at body size.',
    fix: 'keep the template\'s own headline size (data-hero-scale="quiet": 40 to 64px at 1440) and give its words the room (two lines at most); a corner note under a product is still the hero\'s headline (references/layout-v4.md, the hero rule)' });
  // (the display-size rules hold the hero's own type; a composed hero's scene sets its own: lib/composed.mjs)
  if (o.composed) return out;
  if (built.px >= DISPLAY_PX && (built.words || 0) >= LONG_HEADLINE) out.push({ check: 'hero-match', where: 'hero headline size',
    msg: 'The hero headline says ' + built.words + ' words at ' + built.px + 'px, so set it at 40 to 64px (data-hero-scale="quiet"): 80px and up is for the client\'s name or a headline of four words or fewer.',
    fix: 'cut the headline to four words or fewer to keep the display size, or set data-hero-scale="quiet" on the hero (references/layout-v4.md, the hero rule)' });
  if (built.px >= DISPLAY_PX && (built.second || 0) >= SECOND_PX) out.push({ check: 'hero-match', where: 'hero second headline',
    msg: 'The hero sets its headline at ' + built.px + 'px beside a second line at ' + built.second + 'px, so keep one display element: the other line at the lead size, or the headline at 40 to 64px.',
    fix: 'one display element a hero: a name or a short headline large, everything beside it at the lead size (references/layout-v4.md, the hero rule)' });
  return out;
}
// A software hero's headline leads (clean-11a item 4; r27 Tracewell: live-demo's headline at 44px beside a trace window
// over half the screen, "the hero headline is h3 scale beside a huge dashboard", "double the headline sizes"): a hero that
// sets the product's window beside the words (live-demo, collage, split, triptych) sets its headline at 56 to 64px at
// 1440 and keeps the window to about 60% of the width (62% at most)
export const WINDOW_HEROES = ['live-demo', 'collage', 'split', 'triptych'], WINDOW_H1_PX = 56, WINDOW_SHARE = 0.62;
export function windowRule(plan, built) {
  if (!plan || !built || built.scene || !built.px || built.drawn) return [];
  const soft = plan.kind === 'software' || plan.pageType === 'software' || (plan.kind === 'tech' && /\bui\b/.test(String(plan.has || '')));
  if (!soft || !WINDOW_HEROES.includes(plan.hero)) return [];
  const out = [];
  if (built.px < WINDOW_H1_PX) out.push({ check: 'hero-match', where: 'hero headline beside the window',
    msg: 'The ' + plan.hero + ' headline stands at ' + built.px + 'px beside the product window at 1440, so set it at 56 to 64px: the headline leads, the window shows.',
    fix: 'keep the template\'s headline size (data-hero-scale="quiet": 64px at 1440; live-demo\'s note 640px wide) and the window to about 60% of the width (references/layout-v4.md, the hero rule)' });
  if (['left', 'right'].includes(built.media) && (built.mediaW || 0) > WINDOW_SHARE) out.push({ check: 'hero-match', where: 'hero window share',
    msg: 'The window beside the ' + plan.hero + ' headline takes ' + Math.round(built.mediaW * 100) + '% of the width at 1440, so keep it to about 60%: the words need their columns.',
    fix: 'start the window after the words\' columns (live-demo: its --tw-l past the 640px note), or let it run off the right edge from there (references/layout-v4.md, the hero rule)' });
  return out;
}
export function heroMatch(plan, built, heroes, opts = {}) {
  if (!plan || !built || built.scene) return [];
  const rule = [...heroRule(built, { composed: !!opts.composed }), ...windowRule(plan, built)];
  const want = expectedSig(plan, heroes);
  if (!want) return rule;
  const { hero, form, sig } = want;
  const parts = [];
  const overGround = sig.media === 'none' && built.media === 'behind' && groundBehind(plan);
  if (opts.composed) {
    if (sig.media !== 'none' && built.media === 'none') parts.push(['picture', MEDIA.none, MEDIA[sig.media] || sig.media]);
  } else {
    if (built.text !== sig.text && !(overGround && built.text === 'over')) parts.push(['words', TEXT[built.text] || built.text, TEXT[sig.text] || sig.text]);
    if (built.media !== sig.media && !overGround) parts.push(['picture', MEDIA[built.media] || built.media, MEDIA[sig.media] || sig.media]);
  }
  // (a headline of five words or more built at the quiet size where large or display was dealt keeps the hero rule)
  const longQuiet = built.h1 === 'quiet' && (built.words || 0) >= LONG_HEADLINE && ['large', 'display'].includes(sig.h1);
  if (opts.composed) { /* the scene's own type */ } else if (sig.h1 && built.h1 !== sig.h1 && !longQuiet) parts.push(['headline', 'a ' + built.h1 + ' headline' + (built.px ? ' (' + built.px + 'px)' : ''), 'a ' + sig.h1 + ' one (data-hero-scale="' + sig.h1 + '")']);
  if (!opts.composed && plan.heroAlign && sig.text !== 'over' && built.align !== sig.align) parts.push(['alignment', 'lines aligned ' + built.align, 'lines aligned ' + sig.align + ' (data-hero-align="' + sig.align + '")']);
  if (!parts.length) return rule;
  const label = hero.id + (form && !form.startsWith('align-') ? ' (' + (hero.id === 'place' ? 'data-form="' + form + '"' : 'data-headline="' + (form === 'beside' ? 'split' : form) + '"') + ')' : '');
  const msg = 'The hero at 1440 shows ' + parts.map(p => p[1]).join(', ') + ' and the plan dealt ' + label + ' with ' + parts.map(p => p[2]).join(', ') + ', so build the dealt composition: ' + describe(sig) + '.';
  return [{ check: 'hero-match', where: 'hero ' + label, msg,
    fix: 'copy the hero section of <skill>/assets/layout/' + hero.demo + ' with the attributes the PLAN\'s hero lines print, and keep its composition (' + describe(sig) + '); a hero the brief prescribes is planned with start.mjs plan --hero <id>, never built in place of the dealt one' }, ...rule];
}

// The booking bar's place (deal.mjs BOOK_PLACES, plan.json bookPlace) against where the built page's bar stands at
// 1440x900 (layout-check.js lyRules.bookPlace, check.mjs's hero sig.book): the gate's book-match. A plan with no
// booking bar or no dealt place (before deal-1 item 6) is not held; a page with no bar at all is deal-drift's.
export const BOOK_WHERE = {
  foot: "on the hero's foot, inside its .wrap after .hero-text",
  words: "in the hero's words column, under the lead (.hero__text)",
  section: 'in a short band right after the hero (main > section.book-after)',
  nav: "in the nav's panel, opened by its main button (details.nav-book in .nav__actions, or in place of a nav part's own action)",
  ride: 'on a compact bar right after the hero that rides under the nav (div.book-ride, sticky)',
};
export function bookMatch(plan, built) {
  if (!plan?.heroBook || !plan.bookPlace || !built) return [];
  const got = Array.isArray(built.book) ? built.book : [];
  if (!got.length || (got.length === 1 && got[0] === plan.bookPlace)) return [];
  const where = got.map(p => BOOK_WHERE[p] || p).join(' and ');
  const msg = 'The booking bar at 1440 stands ' + where + ' and the plan dealt it ' + BOOK_WHERE[plan.bookPlace] + ', so move it there' + (got.length > 1 ? ' and keep only that one' : '') + '.';
  return [{ check: 'book-match', where: 'booking bar ' + plan.bookPlace, msg,
    fix: 'put the one form.hero-book ' + BOOK_WHERE[plan.bookPlace] + ', as the PLAN\'s booking line says (<skill>/assets/layout/hero-place.html shows each place in a comment); the full form stays at the close' }];
}
