/*
  taste-skill system.js - the page behaviour every build shares. Load it once, at the end of <body>:
    <script type="module" src="assets/system.js"></script>
  Write no second script for any of this.

  - nav: hover menus are CSS; this adds the phone sheet, the accordion, Escape and aria-expanded, and
    closes the sheet after a tap on any link in it.
  - tabs: [role=tablist] with [role=tab][aria-controls] and [role=tabpanel] (a click, the arrows, Home, End). aria-controls may name
    several ids (the tab's text and its screen in a frame); they are shown and hidden together.
  - text highlight: none. <p data-hl> (older markup) stays plain ink from the first frame; nothing
    changes colour on load (MO-62).
  - FAQ: every .faq answer is open (ST-47): a <details> in .faq is opened and stays open; a long one
    written as .faq--fold (ten questions or more) opens each answer on a click instead.
  - opening hours: <dl class="hours" data-tz="Europe/Berlin"> marks today's dt and dd .is-today in the
    venue's time zone (each dt names its days, "Mon to Fri", "Sat and Sun", "Daily", or carries
    data-days="mon-fri" / "sat,sun"). Without data-tz no row is marked: never the visitor's clock,
    and an .is-today written in the markup is taken out (it would be wrong six days a week). A
    [data-open-now] line reads "Open now, until 16:00" or "Closed, opens Tuesday at 7:30" from them, never from
    hours marked data-assumed (the brief did not give them).
  - forms: form.form is checked on submit: aria-invalid and the reason under each field to fix, a status line, the
    focus on the first; sent by fetch only to its data-endpoint, and data-sent shown only once that answers
    (references/system.md, Forms).
  - moments: a page with [data-moment] loads assets/moments/moments.js (references/moments.md), which
    mounts the dealt moments once; data-ready waits for them.
  - peek: [data-peek] holds rows [data-peek-to="key"] and photographs [data-peek-for="key"] (all but
    the first hidden); the photograph changes at once (MO-07) to the row under the pointer, the
    keyboard focus or a tap; on a phone the photograph sits under the row on show. A place's or a
    service's one moment (references/sections.md).
  - the header's action: its button steps aside (data-twin-on, hidden and inert) while a link or button in main that
    does the same (the same address or words) is on the screen under the bar: one screen, one copy of an action.
  - phone action bar: body > nav.actionbar shows (data-bar="shown") once the hero's main button has
    scrolled off the top, on the way up or at the page's end: it steps aside while the visitor scrolls
    down, so it never lies over the text being read (the gate's bar-covers). It hides (data-bar="hidden",
    inert) while that button, or a link or button that does what one of the bar's does (the same
    address, or the same words), is on the screen; never while the focus is in it (references/system.md, Nav).
  - visuals (assets/effects/fx.js and assets/ui/ui.js are loaded only when the page has any):
    * mounts every [data-fx] ground; only a ground inside the hero (.hero) moves, and not when its frame
      holds an object or a scene ([data-print], [data-scene], assets/objects). Every other one is
      drawn once when it nears the screen, kept as a plain picture and its WebGL context freed
      (ui.grounds), so a page holds at most
      3 live WebGL contexts (4 while an object moves on screen); a ground a fragment drives (the
      slider) stays live near the screen. The featured plan's lit border (data-glow="edge-glow",
      data-glow-params) rests on a quiet hairline and runs one light round its edge on hover or
      focus;
    * lights every ground that holds UI (a .panel, .panel__screen or .frame) and the closing band's
      (.frame--cta > .frame__fx) with the page's lit ground: <html data-ground="sand|sky|sage|painting">
      (system.css --ground-*), on light and dark pages alike; without data-ground the page palette
      picks one. data-fx-palette on the element wins; --hue on it changes only its accent;
    * starts every pasted [data-ui] fragment (assets/ui/<name>/fragment.html, its names, numbers and
      logos rewritten to the client's) and loads every [data-ui-load] one (the kit's sample text: a
      draft only, never shipped). Each holds its
      finished picture (system.js marks it data-ui-still, so ui.js holds it the moment its own load
      resolves) unless it, or an element around it, carries data-ui-loop (one per card group) or
      data-ui-cycles. On a phone (under 640px), on kind other (<meta name="site-kind"
      content="other">) and on a place nothing loops, voice included, and the hero's ground is drawn
      once: every fragment holds its finished picture and plays only while the pointer is on its card;
    * pause buttons: ui.js puts one on every loop when it starts to move (a 32px disc 12px in from
      the bottom-right corner of its panel or frame); system.js gives the hero's moving ground the
      same button, shared with a loop in that frame. A box that already holds a .loop-pause (a loop
      the page runs itself) gets none;
    * sets <html data-ready="1"> when all of it is drawn (shoot.mjs and consistency.mjs wait for it).
  - page tone: <html data-tone="dark|light"> from the palette's base (a dark footer stays dark).
  - pictures: lazy images are fetched once the page has loaded, so no photograph shows as an empty
    frame; one that fails to load is outlined in red and counted (<html data-broken>).
  - guards: a [bracketed placeholder], a "(sample)" tag, a line that explains or apologises ("Names
    and figures on this page are examples") or a printed .example address gets a red dashed outline
    and <html data-placeholders="n">; an effect id in more than two sections sets <html data-fx-repeat>.
*/
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const HERE = new URL('./', import.meta.url);
/* kind other (a cafe, a shop, a studio, a service firm) and a place: nothing moves by itself (MO-07) */
const kindOther = () => {
  const m = document.querySelector('meta[name="site-kind"]');
  return document.documentElement.dataset.type === 'place' || (!!m && m.content.trim().toLowerCase() === 'other');
};

import { desktopLinks } from './motion/parts/nav-highlight/header.js';
import { mobileSheet } from './motion/parts/menu-sheet/header.js';
import { forms } from './motion/parts/form-states/forms.js';

function nav() {
  const header = document.querySelector('.nav');
  if (!header) return;
  desktopLinks(header);
  mobileSheet(header);
}

// The same choice may be made in a picker, a tab row or the final form.
function choices() {
  const group = name => [...document.querySelectorAll('[data-choice]')].filter(e => e.dataset.choice === name);
  const value = e => e.dataset.value ?? (e.matches('[role=tab],button') ? e.getAttribute('value') || e.textContent.trim() : e.value);
  let writing = false;
  function set(name, values, source) {
    if (writing || !name) return;
    writing = true;
    try {
      for (const el of group(name)) {
        if (el === source || el.matches('[role=tablist]')) continue;
        const selected = values.includes(value(el));
        if (el.matches('[role=tab]')) {
          if (selected && el.getAttribute('aria-selected') !== 'true') el.click();
        } else if (el.matches('button')) el.setAttribute('aria-pressed', String(selected));
        else if (el.matches('[type=radio],[type=checkbox]')) el.checked = selected;
        else if (el.matches('select[multiple]')) for (const option of el.options) option.selected = values.includes(option.value);
        else if ('value' in el) el.value = values.join(', ');
        else continue;
        if (!el.matches('button,[role=tab]')) {
          el.dispatchEvent(new Event('input',{bubbles:true}));
          el.dispatchEvent(new Event('change',{bubbles:true}));
        }
      }
    } finally { writing = false; }
  }
  function from(el) {
    if (!el || !el.dataset.choice || writing) return;
    let values = [value(el)];
    if (el.matches('[type=radio]') && !el.checked) return;
    if (el.matches('[type=checkbox]')) {
      const scope = el.closest('fieldset,form,section') || document;
      values = group(el.dataset.choice).filter(x => scope.contains(x) && x.type === 'checkbox' && x.checked).map(value);
    }
    if (el.matches('select[multiple]')) values = [...el.selectedOptions].map(o => o.value);
    set(el.dataset.choice, values, el);
  }
  for (const event of ['input','change','choice-tab']) document.addEventListener(event, e => from(e.target));
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-choice-set]');
    if (link) {
      const pair = link.dataset.choiceSet.match(/^([^:]+):(.+)$/);
      if (pair) set(pair[1], [pair[2]]);
    } else {
      const button = e.target.closest('button[data-choice]:not([role=tab])');
      if (button) { button.setAttribute('aria-pressed','true'); from(button); }
    }
  });
  const initialized = new Set();
  for (const el of document.querySelectorAll('[data-choice]')) {
    if (el.matches('[role=tablist]') || initialized.has(el.dataset.choice) || el.matches('[type=radio]:not(:checked), [role=tab]:not([aria-selected=true]),button[aria-pressed=false]')) continue;
    initialized.add(el.dataset.choice);
    from(el);
  }
}

function tabs() {
  const parts = t => (t.getAttribute('aria-controls') || '').split(/\s+/).filter(Boolean).map(id => document.getElementById(id)).filter(Boolean);
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    if (list.dataset.choice) tabs.forEach(t => { t.dataset.choice ||= list.dataset.choice; });
    let first = true;
    const select = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        parts(t).forEach(el => {
          const was = el.hidden;
          el.hidden = !on;
          // a panel or a screen in a frame fades in on a chosen tab only (opacity only, nothing moves;
          // the panel shown at load is there on the first frame, MO-62)
          if (on && was && !first) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced() ? 0 : 180, easing: 'cubic-bezier(.4, 0, .2, 1)' });
        });
      });
      if (!first) tab.dispatchEvent(new Event('choice-tab',{bubbles:true}));
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        const to = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs[tabs.length - 1] : d ? tabs[(i + d + tabs.length) % tabs.length] : null;
        if (!to) return;
        e.preventDefault();
        select(to, true);
      });
    });
    select(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
    first = false;
  });
}

/* every FAQ answer open, for good: a <details> in .faq is opened and its summary no longer closes it.
   A long FAQ written as .faq--fold (ten questions or more) keeps its answers closed until a click */
function faq() {
  document.querySelectorAll('.faq:not(.faq--fold) details').forEach(d => {
    d.open = true;
    d.addEventListener('toggle', () => { if (!d.open) d.open = true; });
    const s = d.querySelector(':scope > summary');
    if (s) s.addEventListener('click', e => e.preventDefault());
  });
}

/* ------------------------------------------------------------------ opening hours
   today's row in the venue's time zone, from data-tz on the dl; never the visitor's clock */
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
function daySet(text) {
  const t = String(text || '').toLowerCase().replace(/\bweekdays\b/g, 'mon to fri').replace(/\bweekends?\b/g, 'sat and sun');
  if (/\b(daily|every day|all week|mon(day)?\s*(?:-|–|to)\s*sun(day)?)\b/.test(t)) return new Set(DAYS);
  const hits = [...t.matchAll(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\.?/g)];
  if (!hits.length) return null;
  const set = new Set();
  for (let i = 0; i < hits.length; i++) {
    const a = DAYS.indexOf(hits[i][1]);
    const next = hits[i + 1];
    const between = next ? t.slice(hits[i].index + hits[i][0].length, next.index) : '';
    if (next && /^\s*(?:-|–|to|till|until|through)\s*$/.test(between)) {
      const b = DAYS.indexOf(next[1]);
      for (let d = a; ; d = (d + 1) % 7) { set.add(DAYS[d]); if (d === b) break; }
      i++;
    } else set.add(DAYS[a]);
  }
  return set;
}
function hours() {
  document.querySelectorAll('dl.hours').forEach(dl => {
    dl.querySelectorAll('.is-today').forEach(el => el.classList.remove('is-today'));
    const tz = dl.dataset.tz;
    if (!tz) return;
    let today;
    try { today = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: tz }).format(new Date()).slice(0, 3).toLowerCase(); }
    catch { console.warn(`system.js: hours: unknown time zone ${tz}`); return; }
    for (const dt of dl.querySelectorAll('dt')) {
      const days = daySet(dt.dataset.days ? dt.dataset.days.replace(/,/g, ' and ') : dt.textContent);
      if (!days?.has(today)) continue;
      dt.classList.add('is-today');
      for (let dd = dt.nextElementSibling; dd && dd.tagName === 'DD'; dd = dd.nextElementSibling) dd.classList.add('is-today');
      break;
    }
  });
  openNow();
}
/* [data-open-now] (a line in the visit block or the hero's notice) reads "Open now, until 16:00" or
   "Closed, opens Tuesday at 7:30" from the first dl.hours with data-tz, in the venue's time zone; its
   own text stays when the hours cannot be read (no data-tz, a row without times) */
const DAY_NAMES = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
function openNow() {
  const outs = document.querySelectorAll('[data-open-now]');
  const dl = document.querySelector('dl.hours[data-tz]');
  if (!outs.length || !dl) return;
  // hours the brief does not give (data-assumed on the dl or a row) never say "Open now": a visitor would walk to a
  // door that may be shut; the line keeps its own text (empty: nothing shows)
  if (dl.matches('[data-assumed]') || dl.querySelector('[data-assumed]')) return;
  let parts;
  try {
    parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: dl.dataset.tz })
      .formatToParts(new Date()).map(p => [p.type, p.value]));
  } catch { return; }
  const today = DAYS.indexOf(parts.weekday.slice(0, 3).toLowerCase());
  const nowMin = (+parts.hour % 24) * 60 + +parts.minute;
  const span = day => {
    for (const dt of dl.querySelectorAll('dt')) {
      const days = daySet(dt.dataset.days ? dt.dataset.days.replace(/,/g, ' and ') : dt.textContent);
      if (!days?.has(DAYS[day])) continue;
      const dd = dt.nextElementSibling;
      const m = dd && dd.tagName === 'DD' && dd.textContent.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(?:to|-|–|until)\s*(\d{1,2})(?:[:.](\d{2}))?/);
      if (!m) return { closed: true };
      const open = +m[1] * 60 + (+m[2] || 0);
      let close = +m[3] * 60 + (+m[4] || 0);
      if (close <= open) close += 1440; // runs past midnight (18 to 2)
      return { open, close, from: m[1] + (m[2] ? ':' + m[2] : ''), to: m[3] + (m[4] ? ':' + m[4] : ':00') };
    }
    return null;
  };
  // yesterday's hours that run past midnight are still open in the small hours of today
  const t = span(today), y = span((today + 6) % 7);
  let text = null;
  if (t && !t.closed && nowMin >= t.open && nowMin < t.close) text = `Open now, until ${t.to}`;
  else if (y && !y.closed && nowMin < y.close - 1440) text = `Open now, until ${y.to}`;
  else {
    for (let k = 0; k < 8 && !text; k++) {
      const d = (today + k) % 7, s2 = span(d);
      if (!s2 || s2.closed || (k === 0 && nowMin >= s2.open)) continue;
      text = `Closed, opens ${k === 0 ? 'today' : k === 1 ? 'tomorrow' : DAY_NAMES[DAYS[d]]} at ${s2.from}`;
    }
  }
  if (text) outs.forEach(o => { o.textContent = text; });
}

/* ------------------------------------------------------------------ forms
   form.form (references/system.md, Forms): checked on submit only, never while typing and never by a button held
   disabled before. A field that fails gets aria-invalid="true" and its reason under it (its .field__error, named by
   aria-describedby; without one, data-error on the field, else the browser's own words), the status line
   ([data-form-status], role="status") says how many to fix, and the focus moves to the first. A fixed field clears
   as it is typed in. With data-endpoint (the client's form address) the form is sent by fetch: "Sending" shows after
   300ms, then data-sent once the address answers 2xx, else data-failed; the button is held only while it sends.
   Without data-endpoint the browser sends it its own way (a mailto: stand-in opens the mail app) and no success line
   is ever shown. Paste is never blocked. */
/* ------------------------------------------------------------------ peek
   a list beside one photograph that changes to the row under the pointer, the focus or a tap */
function peek() {
  document.querySelectorAll('[data-peek]').forEach(root => {
    const rows = [...root.querySelectorAll('[data-peek-to]')];
    const pics = [...root.querySelectorAll('[data-peek-for]')];
    if (!rows.length || !pics.length) return;
    let cur = null;
    // the swap is instant (MO-07): the row's photograph shows, the others hide, nothing fades
    const show = row => {
      const pic = pics.find(p => p.dataset.peekFor === row.dataset.peekTo);
      if (!pic || row === cur) return;
      cur = row;
      // the row on show is marked beside its photograph only (from 1024); stacked, the list stays plain
      const wide = matchMedia('(min-width: 1024px)').matches;
      rows.forEach(r => r.classList.toggle('is-on', wide && r === row));
      pics.forEach(p => { p.hidden = p !== pic; });
      place();
    };
    // a phone stacks the photograph under the whole list, off screen from the row a visitor taps: there the
    // photographs' frame moves into the row on show (under its words), and back to its place from 640px
    const frame = pics[0].parentElement, home = frame.parentElement, after = frame.nextSibling;
    const phone = matchMedia('(max-width: 639px)');
    const movable = frame !== root && pics.every(p => p.parentElement === frame) && !rows.some(r => frame.contains(r));
    function place() {
      if (!movable || !cur) return;
      if (phone.matches) {
        if (frame.parentElement === cur) return;
        // the tapped row stays where it was on the screen when the photograph leaves a row above it
        const y = cur.getBoundingClientRect().top;
        cur.append(frame);
        const dy = cur.getBoundingClientRect().top - y;
        if (Math.abs(dy) > 1) scrollBy({ top: dy, behavior: 'instant' });
      }
      else if (frame.parentElement !== home) home.insertBefore(frame, after && after.parentNode === home ? after : null);
    }
    phone.addEventListener?.('change', place);
    // every photograph is fetched now, so a swap never shows an empty frame
    pics.forEach(p => { if (p.loading === 'lazy') p.loading = 'eager'; });
    show(rows.find(r => pics.some(p => !p.hidden && p.dataset.peekFor === r.dataset.peekTo)) || rows[0]);
    rows.forEach(r => {
      r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(r); });
      r.addEventListener('focusin', () => show(r));
      r.addEventListener('click', e => { if (!e.target.closest('a, button, input, select, textarea')) show(r); });
    });
  });
}

/* ------------------------------------------------------------------ phone action bar
   The bar repeats the page's main actions at a phone's foot, so it waits until the hero's main button has
   scrolled off the top, and steps away while a link or button on the screen does what one of its own does (the
   same address, or the same words): one screen never shows one action twice. It also steps away while the
   visitor scrolls down and comes back on the way up or at the page's end (whose footer pads for it), so it never
   lies over the running text being read (2.5.4 fix-28: the gate's bar-covers). Hidden it is inert (nothing in it
   takes the focus or is read), and it never hides while the focus is in it. Without script it is always there,
   and every section pads for it (system.css, --bar). */
function actionbar() {
  const bar = document.querySelector('body > nav.actionbar');
  if (!bar) return;
  const set = shown => {
    const v = shown ? 'shown' : 'hidden';
    if (bar.dataset.bar === v) return;
    bar.dataset.bar = v;
    bar.inert = !shown;
  };
  if (!('IntersectionObserver' in window)) { set(true); return; }
  set(false);
  const words = el => (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const own = [...bar.querySelectorAll('a[href], button')];
  const hrefs = new Set(own.filter(a => a.tagName === 'A').map(a => a.href));
  const labels = new Set(own.map(words).filter(Boolean));
  const twins = [...document.querySelectorAll('a[href], button')].filter(el => !bar.contains(el) && ((el.tagName === 'A' && hrefs.has(el.href)) || labels.has(words(el))));
  // Hide the shortcut while its destination form is in view.
  for (const link of own.filter(el => el.tagName === 'A' && el.hash && el.origin === location.origin && el.pathname === location.pathname && el.search === location.search)) {
    let id;
    try { id = decodeURIComponent(link.hash.slice(1)); } catch { continue; }
    const target = document.getElementById(id);
    if (target?.matches('form')) twins.push(target);
    else if (target) twins.push(...target.querySelectorAll('form'));
  }
  const hero = document.querySelector('main > :is(.hero, .section--hero)');
  const lead = hero ? hero.querySelector('.btn--primary') || hero.querySelector('.btn') || hero : null;
  let past = !lead; // no hero: only the twins on the screen decide
  const onScreen = new Set();
  // the way the visitor scrolls: down hides the bar (it would ride over the text being read), up or the page's end
  // brings it back
  let last = scrollY, down = false, raf = 0;
  const end = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const update = () => {
    const show = past && !onScreen.size && (!down || end());
    if (!show && bar.contains(document.activeElement)) return;
    set(show);
  };
  if (lead) new IntersectionObserver(es => {
    for (const e of es) past = !e.isIntersecting && e.boundingClientRect.top < 0;
    update();
  }).observe(lead);
  // a twin under the bar's own strip is hidden by it, so it counts once it is above the strip
  if (twins.length) {
    const io = new IntersectionObserver(es => {
      for (const e of es) { if (e.isIntersecting) onScreen.add(e.target); else onScreen.delete(e.target); }
      update();
    }, { rootMargin: '0px 0px -64px 0px' });
    twins.forEach(t => io.observe(t));
  }
  addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const y = scrollY;
      if (y > last + 2) down = true; else if (y < last - 2) down = false;
      last = y;
      update();
    });
  }, { passive: true });
  bar.addEventListener('focusout', () => setTimeout(update));
  update();
}

/* ------------------------------------------------------------------ the header's action and its twin
   One screen never shows one action twice (clean-9c item 5; r25 Nordlicht f2: "Order the lamp" in the header and at the
   hero's foot, "two order buttons"; Feld r23 "Start a project" twice): the header's button (a .btn in the header bar,
   never the menu's own panel) steps aside, data-twin-on, while a link or button in main that does what it does (the same
   address, or the same words) is on the screen under the bar, and comes back once it has gone, as the phone action bar
   does and as the header over a full-bleed hero steps aside from the hero's words. Stepped aside it is hidden and inert
   (system.css), never while the focus is in it. Without script it stays. */
function navTwins() {
  const nav = document.querySelector('body > header.nav, body > .nav, body > header[data-part]');
  if (!nav || !('IntersectionObserver' in window)) return;
  const words = el => (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const acts = [...nav.querySelectorAll('a.btn, button.btn')].filter(a => !a.closest('[data-menu-panel], dialog, details:not([open])') && !a.matches('[data-menu-button], [aria-expanded]'));
  const panel = nav.querySelector('[data-menu-panel]');
  const covers = el => {
    if (nav.classList.contains('is-open')) return true;
    if (!nav.hasAttribute('data-menu-open') || !panel) return false;
    if (getComputedStyle(panel).position === 'fixed' && panel.offsetWidth >= innerWidth - 2 && panel.offsetHeight >= innerHeight - (nav.offsetHeight || 72) - 2) return true;
    const p = panel.getBoundingClientRect(), r = el.getBoundingClientRect();
    return p.width > 0 && p.height > 0 && p.left <= r.left + 1 && p.right >= r.right - 1 && p.top <= r.top + 1 && p.bottom >= r.bottom - 1;
  };
  const updates = [];
  for (const act of acts) {
    const w = words(act);
    const same = el => (act.tagName === 'A' && el.tagName === 'A' && el.href === act.href && act.getAttribute('href') !== '#') || (w && words(el) === w);
    const twins = [...document.querySelectorAll('main a[href], main button')].filter(el => !el.closest('[data-ui], [aria-hidden="true"], template') && same(el));
    if (!twins.length) continue;
    const panelTwin = () => !!panel && nav.hasAttribute('data-menu-open') && (act.hasAttribute('data-open-booking') || [...panel.querySelectorAll('a[href], button')].some(el => el.offsetWidth && same(el)));
    const seen = new Set();
    const update = () => {
      const visible = [...seen].some(t => !covers(t)) || panelTwin();
      const on = seen.size > 0 && visible && !act.contains(document.activeElement);
      act.toggleAttribute('data-twin-on', on);
      act.inert = on;
    };
    const io = new IntersectionObserver(es => { for (const e of es) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); } update(); }, { rootMargin: `-${Math.round(nav.offsetHeight || 72)}px 0px 0px 0px` });
    twins.forEach(t => io.observe(t));
    act.addEventListener('focusout', () => setTimeout(update));
    updates.push(update);
  }
  if (updates.length) new MutationObserver(() => updates.forEach(u => u())).observe(nav, { attributeFilter: ['class', 'data-menu-open'] });
}

/* ------------------------------------------------------------------ visuals */
let probe;
function rgb(value) {
  value = (value || '').trim();
  if (!value) return null;
  probe = probe || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  probe.canvas.width = probe.canvas.height = 1;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#000';
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return d[3] ? [d[0], d[1], d[2]] : null;
}
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');

// The page's lit ground (references/cards.md: sand, sky, sage or painting, <html data-ground>, picked at
// random from the three on a tech page; a page of kind other has none, it is flat). Without data-ground the
// page palette picks one, so two sites never share it by default.
const GROUNDS = ['sand', 'sky', 'sage'];
function groundTokens() {
  const html = document.documentElement;
  if (!html.dataset.ground) {
    const first = document.querySelector('.card [data-fx], .frame [data-fx], .frame[data-fx]');
    const root = getComputedStyle(html);
    const key = `${root.getPropertyValue('--p-bg')}${root.getPropertyValue('--p-accent')}`.replace(/\s/g, '');
    let h = 0;
    for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    html.dataset.ground = first?.dataset.fx === 'painterly-landscape' ? 'painting' : GROUNDS[h % GROUNDS.length];
  }
  const cs = getComputedStyle(html);
  const t = k => cs.getPropertyValue(`--ground-${k}`).trim();
  return { bg: t('bg'), surface: t('surface'), ink: t('ink'), muted: t('muted'), accent: t('accent') };
}
// Match UI effects to their section. An explicit art palette or coloured matte keeps its direction.
function lightGrounds() {
  const g = groundTokens();
  document.querySelectorAll('[data-fx]').forEach(el => {
    if (el.dataset.fxPalette) return;
    const band = el.matches('.frame--cta > .frame__fx');
    if (!band && !el.matches('.panel, .panel__screen, .frame')) return;
    const style = getComputedStyle(el);
    const art = band || el.closest('[data-matte="colour"]');
    const colour = token => hex(rgb(style.getPropertyValue(token)) || [64, 64, 64]);
    const palette = art ? g : { bg: colour('--ui-matte'), surface: colour('--surface'),
      ink: colour('--ink'), muted: colour('--muted'), accent: colour('--ink') };
    el.dataset.fxPalette = JSON.stringify(palette);
    if (!band) el.style.backgroundColor = palette.bg;
  });
}

// the featured plan's lit border (cards.css .plan.is-featured): it rests on a quiet accent hairline;
// on hover or keyboard focus one light runs round its edge (edge-glow, mounted for that lap, then
// faded and freed), so nothing moves on its own or because the page scrolled
function glowOnHover(fx, els) {
  for (const el of els) {
    let busy = false;
    const lap = async () => {
      if (busy || reduced()) return;
      busy = true;
      try {
        let params = {};
        try { params = JSON.parse(el.dataset.glowParams || '{}'); } catch { /* defaults */ }
        const c = await fx.mount(el, el.dataset.glow, { palette: fx.readPalette(el), params, seed: 2 });
        const r = el.getBoundingClientRect(), per = 2 * (r.width + r.height);
        await new Promise(res => setTimeout(res, per / Math.max(40, Math.min(c.params?.speed || 400, per / 4)) * 1000));
        el.classList.add('is-fading');
        await new Promise(res => setTimeout(res, 650));
        c.destroy();
      } catch (e) { console.warn('system.js: glow', e); }
      el.classList.remove('is-fading');
      busy = false;
    };
    el.addEventListener('pointerenter', lap);
    el.addEventListener('focusin', lap);
    fx.load(el.dataset.glow).catch(() => {});
  }
}

async function visuals() {
  // a lit border written as data-fx="edge-glow" is the hover light (data-glow), never a ground
  document.querySelectorAll('[data-fx="edge-glow"]:not([data-show-field])').forEach(el => {
    el.dataset.glow = 'edge-glow';
    if (el.dataset.fxParams && !el.dataset.glowParams) el.dataset.glowParams = el.dataset.fxParams;
    el.removeAttribute('data-fx');
  });
  const grounds = [...document.querySelectorAll('[data-fx]')];
  // Quiet and lively plans keep a flat border, including legacy glow markup.
  const glows = document.documentElement.dataset.temper === 'loud' ? [...document.querySelectorAll('[data-glow]')] : [];
  const frags = [...document.querySelectorAll('[data-ui-load], [data-ui]')].filter(el => !el.parentElement?.closest('[data-ui-load]'));
  if (!grounds.length && !frags.length && !glows.length) return;
  const phone = window.matchMedia('(max-width: 639px)').matches || kindOther();
  const [fx, ui] = await Promise.all([
    grounds.length || glows.length ? import(new URL('effects/fx.js', HERE).href).then(m => m.default) : null,
    import(new URL('ui/ui.js', HERE).href).then(m => m.default),
  ]);
  const name = el => el.dataset.uiLoad || el.dataset.ui || '';
  const loops = el => !phone && !!el.closest('[data-ui-loop], [data-ui-cycles]');
  // a fragment that does not loop is held on its finished picture as soon as its own load resolves
  frags.forEach(el => { if (!loops(el)) el.setAttribute('data-ui-still', ''); });
  const opts = el => { try { return JSON.parse(el.dataset.uiOpts || '{}'); } catch { return {}; } };
  const run = el => (el.dataset.uiLoad ? ui.load(el, el.dataset.uiLoad, opts(el)) : ui.start(el)).catch(e => console.warn(e));

  if (fx) lightGrounds();
  await Promise.all([
    fx && grounds.length && ui.grounds(document, fx),
    ...frags.map(run),
  ]);
  if (fx && glows.length) glowOnHover(fx, glows);
}

/* ------------------------------------------------------------------ page tone
   <html data-tone="dark|light"> from the palette's base, so a dark footer stays dark on a dark page
   (system.css .footer--dark) instead of turning into the light inverse */
function luminance(c) {
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
}
function tone() {
  const html = document.documentElement;
  const style = getComputedStyle(html);
  const c = rgb(style.getPropertyValue('--p-bg'));
  if (c) html.dataset.tone = luminance(c) < 0.18 ? 'dark' : 'light';
  // Soften secondary text only as far as this particular brand colour allows.
  if (!document.querySelector('.ground-brand')) return;
  const brand = rgb(style.getPropertyValue('--p-accent')), ink = rgb(style.getPropertyValue('--p-accent-ink'));
  if (!brand || !ink) return;
  const ground = luminance(brand) + .05;
  for (const share of [.24, .16, .08]) {
    const mix = ink.map((v, i) => Math.round(v + (brand[i] - v) * share));
    const y = luminance(mix);
    const grey = Math.round(255 * (y <= .0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - .055));
    const muted = Array(3).fill(grey);
    const text = luminance(muted) + .05;
    if (Math.max(text, ground) / Math.min(text, ground) >= 4.6) {
      html.style.setProperty('--p-brand-muted', hex(muted));
      break;
    }
  }
}

/* ------------------------------------------------------------------ brand fields under body text
   A .ground-brand or .ground-accent box whose own paragraphs (12 words or more under 24px, straight on the field)
   read under 7:1 in their ink keeps its hue and steps in OKLCH lightness away from the ink until they read 7:1
   (fix-39 item 2: white body text on a #d10a6d field read 5.28:1). It writes --bg on the box; a field with display
   type alone keeps its tone (large text needs 3:1). scene.js does the same for a scene's data-ground. */
function brandFields() {
  const lin1 = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const gam1 = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
  const lum = c => { const [r, g, b] = c.map(lin1); return .2126 * r + .7152 * g + .0722 * b; };
  const rat = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  const oklab = c => { const [r, g, b] = c.map(lin1);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), q = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * q, 1.9779984951 * l - 2.428592205 * m + .4505937099 * q, .0259040371 * l + .7827717662 * m - .808675766 * q]; };
  const linOf = ([L, A, B]) => { const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, q = (L - .0894841775 * A - 1.291485548 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * q, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * q, -.0041960863 * l - .7034186147 * m + 1.707614701 * q]; };
  const deepen = (c0, ink, need) => {
    const li = lum(ink); if (rat(lum(c0), li) >= need) return null;
    const [L, A, B] = oklab(c0), C = Math.hypot(A, B), h = Math.atan2(B, A), down = li > lum(c0);
    for (let k = 1; k <= 200; k++) {
      const L2 = down ? L - k * .004 : L + k * .004; if (L2 <= 0 || L2 >= 1) break;
      let c = C, out = null;
      for (let j = 0; j < 40 && !out; j++) { const v = linOf([L2, c * Math.cos(h), c * Math.sin(h)]); if (v.every(x => x >= -1e-4 && x <= 1.0001)) out = v; else c *= .94; }
      if (!out) continue;
      const to = out.map(x => Math.round(gam1(Math.min(1, Math.max(0, x)))));
      if (rat(lum(to), li) >= need) return to;
    }
    return null;
  };
  const solid = c => { const v = rgb(c); if (!v) return false; const m = /\/\s*([\d.]+)(%?)\s*\)$/.exec(c) || /^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\s*\)$/.exec(c); return !m || (m[2] ? +m[1] / 100 : +m[1]) >= .5; };
  // one brand ground a page (clean-4 item 2): the boxes deepened under their body text and the ones that are not take
  // one tone, the deepest the text needed (scene.js's --p-brand-ground on <html> when the scenes set it first)
  const boxes = [], tones = [];
  for (const f of document.querySelectorAll('.ground-brand, .ground-accent')) {
    // (a scene's data-ground is scene.js's: it deepens the ground it paints)
    if (f.hasAttribute('data-field-deep') || (f.hasAttribute('data-ground') && document.documentElement.classList.contains('scn-ground'))) continue;
    const bg = rgb(getComputedStyle(f).backgroundColor); if (!bg) continue;
    for (const p of f.querySelectorAll('p, li, dd, blockquote')) {
      if (p.closest('[aria-hidden="true"], [data-ui], [data-ground="screen"], figure')) continue;
      const cs = getComputedStyle(p);
      if (parseFloat(cs.fontSize) >= 24 || cs.display === 'none' || (p.textContent || '').trim().split(/\s+/).length < 12) continue;
      let clear = true;
      for (let a = p; a && a !== f; a = a.parentElement) { const c = getComputedStyle(a); if ((c.backgroundImage && c.backgroundImage !== 'none') || solid(c.backgroundColor)) { clear = false; break; } }
      if (!clear) continue;
      const ink = rgb(cs.color); if (!ink) break;
      const to = deepen(bg, ink, 7.05);
      if (to) tones.push(to);
      break;
    }
    boxes.push(f);
  }
  const accent = rgb(getComputedStyle(document.documentElement).getPropertyValue('--p-accent'));
  const set = rgb(getComputedStyle(document.documentElement).getPropertyValue('--p-brand-ground'));
  const far = c => (accent ? c.reduce((t, v, i) => t + Math.abs(v - accent[i]), 0) : 0);
  const tone = set || (tones.length ? tones.reduce((a, c) => (far(c) > far(a) ? c : a)) : null);
  if (!tone) return;
  for (const f of boxes) {
    const bg = rgb(getComputedStyle(f).backgroundColor);
    // a brand box only: the colour itself (a .ground-accent of another colour keeps its own)
    if (!bg || (accent && bg.some((v, i) => Math.abs(v - accent[i]) > 6))) continue;
    f.style.setProperty('--bg', hex(tone)); f.setAttribute('data-field-deep', '');
  }
}

/* ------------------------------------------------------------------ pictures always draw
   A photograph never shows as an empty frame: once the page has loaded, every lazy image is fetched
   (so one far down the page is there when a visitor or a screenshot reaches it), and one that fails
   to load is outlined in red and counted (<html data-broken="n">), like a placeholder. */
function pictures() {
  const html = document.documentElement;
  let broken = 0;
  const fail = img => {
    if (img.dataset.broken != null) return;
    img.dataset.broken = '';
    img.setAttribute('data-placeholder', '');
    html.dataset.broken = String(++broken);
    console.warn(`system.js: a picture did not load: ${img.currentSrc || img.src}`);
  };
  document.querySelectorAll('img').forEach(img => {
    // an SVG with only a viewBox reports no natural width though it draws: decode() tells
    if (img.complete && img.getAttribute('src') && !img.naturalWidth) img.decode().catch(() => fail(img));
    else img.addEventListener('error', () => fail(img), { once: true });
  });
  // a lazy picture whose sizes starts with auto (photos.mjs prints it so) is first given its own laid-out width, so the
  // file its srcset picks fits its box once it turns eager (auto alone counts only while lazy). Never one a scene grows
  // to the full screen: that one keeps the list after auto
  const eager = () => document.querySelectorAll('img[loading="lazy"]').forEach(img => {
    const w = img.offsetWidth;
    if (/^\s*auto\b/i.test(img.getAttribute('sizes') || '') && w > 0 && !img.closest('[data-big-scene]')) img.sizes = w + 'px';
    img.loading = 'eager';
  });
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(eager);
  else window.addEventListener('load', () => idle(eager), { once: true });
}

/* ------------------------------------------------------------------ guards
   Faults that shipped before: a [bracketed placeholder] or a "(sample)" tag in visible text, a line that
   explains or apologises ("Names and figures on this page are examples", "made in code", "photographs
   follow"), a printed .example address, and one effect in more than two sections. Each is marked so it
   shows in every screenshot and the checker can read it: [data-placeholder] (a red dashed outline,
   system.css) and <html data-placeholders="n">; <html data-fx-repeat="id ...">. */
const PLACEHOLDER = /\[(?!\d{1,3}\])[^\]\n]{1,60}\]|\((?:sample|placeholder|example)[^)]{0,30}\)|\bsample (?:figure|price|name|quote|number|photo|page)s?\b|\bplaceholder\b|\bnames and figures\b|\b(?:are|is) (?:examples?|illustrative|invented)\b|\bfor illustration\b|\b(?:made|drawn|rendered) in code\b|\bphotographs? (?:follow|to follow|coming)\b|\bto be replaced\b|[\w.+-]+@[\w-]+\.example\b|\bwww\.[\w-]+\.example\b/i;
function guards() {
  const html = document.documentElement;
  let n = 0;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    // source code keeps its brackets (a list index, a JSON array), and a citation mark [1] is no stand-in
    acceptNode: t => (t.parentElement?.closest('script, style, template, noscript, code, pre, kbd, samp') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const prose = /\b(preview|draft|demo|not sent)\b/i.test(t.parentElement.textContent) ? t.textContent.replace(/\bplaceholder\b/gi,'') : t.textContent;
    if (PLACEHOLDER.test(prose)) { t.parentElement.setAttribute('data-placeholder', ''); n++; }
  }
  document.querySelectorAll('img[alt]').forEach(img => { if (PLACEHOLDER.test(img.alt)) { img.setAttribute('data-placeholder', ''); n++; } });
  // the old figures note, whatever its words
  document.querySelectorAll('.figures-note').forEach(el => { if (!el.hasAttribute('data-placeholder')) { el.setAttribute('data-placeholder', ''); n++; } });
  if (n) { html.dataset.placeholders = String(n); console.warn(`system.js: ${n} placeholder, sample tag, apology or .example address left in visible text`); }
  // an effect id in at most two sections (a card group counts once; the closing band is a section)
  const seen = new Map();
  document.querySelectorAll('[data-fx]').forEach(el => {
    if (el.closest('.nav')) return;   // the menu card's panel is hidden until hover: not counted
    const sec = el.closest('section, footer') || el;
    if (!seen.has(el.dataset.fx)) seen.set(el.dataset.fx, new Set());
    seen.get(el.dataset.fx).add(sec);
  });
  const repeat = [...seen].filter(([, s]) => s.size > 2).map(([id]) => id);
  if (repeat.length) { html.dataset.fxRepeat = repeat.join(' '); console.warn(`system.js: effect in more than two sections: ${repeat.join(', ')}`); }
}

/* ------------------------------------------------------------------ moments
   The page's one or two dealt moments (assets/moments, references/moments.md): loaded only when the page
   holds a [data-moment]; data-ready waits for them. mount is idempotent, so nothing mounts twice. */
async function moments() {
  if (!document.querySelector('[data-moment]')) return;
  const m = await import(new URL('moments/moments.js', HERE).href);
  await m.ready;
}

function fitClosingName() {
  const word = document.querySelector('.close__word');
  if (!word) return;
  let lastWidth = 0;
  function fit() {
    const width = word.clientWidth;
    if (!width) return;
    lastWidth = width;
    word.style.fontSize = '';
    word.style.whiteSpace = 'nowrap';
    const range = document.createRange();
    range.selectNodeContents(word);
    const natural = range.getBoundingClientRect().width;
    if (natural <= width) return;
    const size = Math.floor(parseFloat(getComputedStyle(word).fontSize) * width / natural);
    if (size >= 32) word.style.fontSize = size + 'px';
    else word.style.whiteSpace = 'normal';
  }
  fit();
  document.fonts?.ready.then(fit);
  new ResizeObserver(() => { if (word.clientWidth !== lastWidth) fit(); }).observe(word);
}

/* ------------------------------------------------------------------ chapter bar (references/story.md)
   nav.chapter-nav[data-chapter-nav] holds links to the chapters' ids in page order. Pinned under the fixed nav from
   the first chapter's top to the last chapter's foot, the chapter on screen marked with aria-current; under 640px
   folded into one line ("2 / 5 · Name") that opens the list. Without script: the plain row of links. */
function chapterNav() {
  const nav = document.querySelector('[data-chapter-nav]');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const items = links.map(a => ({ a, el: document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))) })).filter(x => x.el);
  if (items.length < 2) return;
  const bar = nav.querySelector('.chapter-nav__bar') || nav;
  const inner = nav.querySelector('.chapter-nav__in') || bar;
  const list = nav.querySelector('ol');
  const phone = matchMedia('(max-width: 639px)');
  const now = document.createElement('button');
  now.type = 'button'; now.className = 'chapter-nav__now';
  now.setAttribute('aria-expanded', 'false');
  if (list) { if (!list.id) list.id = 'chapter-list'; now.setAttribute('aria-controls', list.id); }
  inner.insertBefore(now, inner.firstChild);
  const fold = () => { nav.classList.toggle('is-folding', phone.matches); if (!phone.matches) { nav.classList.remove('is-open'); now.setAttribute('aria-expanded', 'false'); } };
  now.addEventListener('click', () => { const open = !nav.classList.contains('is-open'); nav.classList.toggle('is-open', open); now.setAttribute('aria-expanded', String(open)); });
  links.forEach(a => a.addEventListener('click', () => { nav.classList.remove('is-open'); now.setAttribute('aria-expanded', 'false'); }));
  phone.addEventListener?.('change', fold);
  fold();
  document.documentElement.classList.add('has-chapter-bar');
  const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 72;
  let current = -1, ticking = false;
  function update() {
    ticking = false;
    const top = navH(), first = items[0].el.getBoundingClientRect(), last = items[items.length - 1].el.getBoundingClientRect();
    const h = bar.offsetHeight;
    const pinned = first.top <= top && last.bottom > top + h;
    const after = last.bottom <= top + h;
    if (pinned && !nav.classList.contains('is-pinned')) nav.style.minHeight = nav.offsetHeight + 'px';
    nav.classList.toggle('is-pinned', pinned);
    nav.classList.toggle('is-after', after);
    if (!pinned && !after) nav.style.minHeight = '';
    const line = top + h + innerHeight * 0.25;
    let ix = 0; items.forEach((x, i) => { if (x.el.getBoundingClientRect().top <= line) ix = i; });
    if (ix !== current) {
      current = ix;
      items.forEach((x, i) => { if (i === ix) x.a.setAttribute('aria-current', 'true'); else x.a.removeAttribute('aria-current'); });
      now.textContent = (ix + 1) + ' / ' + items.length + ' · ' + items[ix].a.textContent.replace(/^\s*\d+\s*/, '').trim();
    }
  }
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
}

/* ------------------------------------------------------------------ the header's ground
   The header stands in the ground of what is under it, so it never sits as a strip of another colour over a section
   (clean-4 kit item 4; r22: a white bar over plum and brown, a black one over white): over the page's own ground it is
   the page's bar; over a section on the other ground (an inverse, a brand-colour or a dark scene, the scenes' live
   ground) it takes that section's ground, ink and action, and data-on="brand" over the brand colour. The clear header
   over a full-bleed hero is heroes-a.js's. <header data-ground-nav="off"> keeps the page's bar everywhere. */
function headerGround() {
  const nav = document.querySelector('body > .nav, body > header.nav');
  if (!nav || nav.dataset.groundNav === 'off') return;
  nav.dataset.groundNav = '';
  const KEYS = ['--bg', '--surface', '--ink', '--muted', '--heading-ink', '--accent', '--accent-ink', '--action', '--action-ink', '--line', '--line-strong'];
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = c => { probe.clearRect(0, 0, 1, 1); probe.fillStyle = 'rgba(0,0,0,0)'; probe.fillStyle = c; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data]; };
  const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= 12;
  const hero = document.querySelector('main > .hero:first-child');
  const bleedHero = hero && hero.querySelector(':scope > .hero__bg') ? hero : null;
  let last = '', ticking = false;
  const clear = () => { if (last === '') return; last = ''; for (const k of KEYS) nav.style.removeProperty(k); nav.removeAttribute('data-on'); };
  // (a toned bar, .nav--tone, is the inverse ground's band; once the hero has gone, over a section on the page's own
  // ground it takes the page's bar, so it never stands as a black strip over white sections: clean-11b item 8, r27
  // Nordlicht f8-9, "the switch from black to white clips headings under the nav")
  const tone = nav.classList.contains('nav--tone');
  const onPage = (on) => { if (!tone) return; if (on) nav.setAttribute('data-on', 'page'); else if (nav.getAttribute('data-on') === 'page') nav.removeAttribute('data-on'); };
  const update = () => {
    ticking = false;
    const page = rgba(getComputedStyle(document.documentElement).getPropertyValue('--p-bg').trim() || '#fff');
    const y = Math.min(innerHeight - 1, Math.round(nav.getBoundingClientRect().bottom + 2));
    const under = document.elementsFromPoint(Math.round(innerWidth / 2), Math.max(0, y)).find(e => !nav.contains(e) && e !== nav);
    const sec = under && under.closest('main > [data-ar-track] > *, main > *, body > footer, body > section, footer');
    if (!sec || (bleedHero && bleedHero.contains(sec))) { onPage(false); return clear(); }
    let ground = null;
    for (let a = sec; a; a = a.parentElement) { const c = rgba(getComputedStyle(a).backgroundColor); if (c[3] >= 230) { ground = c; break; } }
    if (!ground) ground = rgba(getComputedStyle(document.documentElement).backgroundColor);
    if (ground[3] < 230 || near(ground, page)) { clear(); onPage(!!hero && !hero.contains(sec) && ground[3] >= 230); return; }
    onPage(false);
    const cs = getComputedStyle(sec), key = ground.join() + cs.color;
    if (key === last) return;
    last = key;
    nav.style.setProperty('--bg', `rgb(${ground[0]} ${ground[1]} ${ground[2]})`);
    for (const k of KEYS.slice(1)) { const v = cs.getPropertyValue(k).trim(); if (v) nav.style.setProperty(k, v); else nav.style.removeProperty(k); }
    nav.style.setProperty('--ink', cs.color);
    // (a section that takes its ground from data-ground keeps the page's --surface: a light tint over a dark ground, so a
    // control filled with it stood as a blank white disc, r25 Tracewell f2-5; the bar's surface is a tint of its own ground)
    const sf = rgba(cs.getPropertyValue('--surface').trim() || 'transparent'), lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    if (sf[3] < 230 || Math.abs(lum(sf) - lum(ground)) > 60) nav.style.setProperty('--surface', `color-mix(in oklab, rgb(${ground[0]} ${ground[1]} ${ground[2]}) 90%, ${cs.color})`);
    const brand = sec.matches('.ground-brand, .ground-accent') || /^(--p-accent|--accent|brand|accent)$/.test(sec.getAttribute('data-ground') || '');
    if (brand) nav.setAttribute('data-on', 'brand'); else nav.removeAttribute('data-on');
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
}

function init() {
  try { tone(); } catch (e) { console.warn('system.js: tone', e); }
  try { brandFields(); } catch (e) { console.warn('system.js: brand fields', e); }
  try { chapterNav(); } catch (e) { console.warn('system.js: chapter-nav', e); }
  nav();
  fitClosingName();
  tabs();
  choices();
  try { faq(); } catch (e) { console.warn('system.js: faq', e); }
  try { hours(); } catch (e) { console.warn('system.js: hours', e); }
  try { forms(); } catch (e) { console.warn('system.js: forms', e); }
  try { peek(); } catch (e) { console.warn('system.js: peek', e); }
  // a bar that could not be wired stays shown, as without script, and the hero pads for it again
  try { actionbar(); } catch (e) { console.warn('system.js: actionbar', e); const b = document.querySelector('body > nav.actionbar'); if (b) { b.dataset.bar = 'always'; b.inert = false; } }
  try { pictures(); } catch (e) { console.warn('system.js: pictures', e); }
  try { guards(); } catch (e) { console.warn('system.js: guards', e); }
  try { headerGround(); } catch (e) { console.warn('system.js: header ground', e); }
  try { navTwins(); } catch (e) { console.warn('system.js: the header action', e); }
  Promise.all([
    visuals().catch(e => console.warn('system.js: visuals', e)),
    moments().catch(e => console.warn('system.js: moments', e)),
  ]).finally(() => { document.documentElement.dataset.ready = '1'; });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();

export default { init };

// An operational notice is part of the fixed header, so its height also clears the hero.
const serviceNotice = document.querySelector('header.nav > .service-notice');
if (serviceNotice) {
  const measure = () => document.documentElement.style.setProperty('--notice-height', serviceNotice.offsetHeight + 'px');
  serviceNotice.querySelector('[data-dismiss-notice]')?.addEventListener('click', () => {
    serviceNotice.hidden = true;
    measure();
    document.querySelector('.nav__logo')?.focus();
  });
  new ResizeObserver(measure).observe(serviceNotice);
  measure();
}
