/* taste-skill moves.js - the runtime of assets/moves (references/architecture.md, The move pieces).

   A move piece walks one axis taken from the brief with its readout on screen. It is a held stage of the architecture
   kit: <section class="mv" data-mv="<move>" data-ar-track>, its beats the [data-ar-step]s inside. architecture.js reads
   the scroll once a frame and writes --ar-x on the track (the beat the screen's middle is at, as a fraction: 1.5 is
   halfway from the second beat to the third), data-ar-at and .is-on on the beat; it also eases the wheel
   (html[data-ar-smooth]) and turns the stage off under 768px and with reduced motion (html.ar-on). This script never
   listens to the scroll, the wheel or the keys: it watches the track's own attributes and html's class (one
   MutationObserver) and writes, from --ar-x,

     --mv-x  on .mv__stage      the beat, clamped from the first to the last
     --mv-p  on .mv__stage      0 to 1 along the axis: each beat's data-mv-p, else its place (i / (n - 1)), between them
                                in proportion
     --mv-v  on .mv__stage      the piece's own value, 0 to 1 (the dial's level; each piece's below)
     .is-on  on [data-mv-pic]   the picture of the beat the screen is at (the beat's data-mv-shows names it)
     text    in [data-mv-out]   the readout, named by each piece below ("word" and "level" for the dial)
   and the piece's own states, listed with each piece below.

   Without .ar-on (a phone, reduced motion) every piece rests on its end state: the last beat's value, picture and
   readout, the beats listed under it. Without script the markup is that end state as written. Load it with defer after
   architecture.js. */
(() => {
  const d = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const num = (el, k, dflt = NaN) => { const v = parseFloat(el && el.getAttribute(k)); return Number.isFinite(v) ? v : dflt; };
  const lang = d.lang || undefined;
  const whole = (v) => Math.round(v).toLocaleString(lang);
  // a value per beat, between two beats in proportion
  const along = (vals, x) => {
    if (!vals.length) return 0;
    const k = clamp(x, 0, vals.length - 1), i = Math.floor(k), f = k - i;
    return i >= vals.length - 1 ? vals[vals.length - 1] : vals[i] + (vals[i + 1] - vals[i]) * f;
  };
  const write = (el, txt) => { if (el && el.textContent !== txt) el.textContent = txt; };
  const prop = (el, k, v) => { const s = typeof v === 'number' ? String(+v.toFixed(4)) : v; if (el.style.getPropertyValue(k) !== s) el.style.setProperty(k, s); };
  const mark = (el, c, on) => { if (el.classList.contains(c) !== on) el.classList.toggle(c, on); };
  // "9:00" -> 540; 540 -> "9:00"; 185 -> "3 h 05"
  const mins = (s) => { const m = /^(\d{1,2})[:.h](\d{2})$/.exec(String(s || '').trim()); return m ? +m[1] * 60 + +m[2] : 0; };
  const clock = (m) => { m = Math.round(m); return Math.floor(m / 60) % 24 + ':' + String(m % 60).padStart(2, '0'); };
  const span = (m) => { m = Math.round(m); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };

  /* ---- the pieces: each kind reads its beats once (init) and draws a place on its axis (draw) ---- */
  const KIND = {
    // dial: each beat names its level (data-mv-level, a percent) and the word for it (data-mv-word: Full, Half, Low)
    dial: {
      init(P) { P.levels = P.beats.map((b) => num(b, 'data-mv-level', 100)); P.words = P.beats.map((b) => b.getAttribute('data-mv-word') || ''); },
      draw(P, x) {
        const lv = along(P.levels, x);
        prop(P.stage, '--mv-v', clamp(lv / 100));
        for (const el of P.out('level')) write(el, whole(lv));
        for (const el of P.out('word')) write(el, P.words[Math.round(x)] || '');
      },
    },
  };

  /* ---- one piece ---- */
  const pieces = [];
  for (const el of document.querySelectorAll('[data-mv][data-ar-track]')) {
    const kind = KIND[el.getAttribute('data-mv')];
    if (!kind) continue;
    const beats = [...el.querySelectorAll('[data-ar-step]')].sort((a, b) => a.getAttribute('data-ar-step') - b.getAttribute('data-ar-step'));
    if (!beats.length) continue;
    const P = { el, kind, beats, n: beats.length, stage: el.querySelector('.mv__stage') || el, x: null,
      pics: [...el.querySelectorAll('[data-mv-pic]')], out: (k) => el.querySelectorAll(`[data-mv-out="${k}"]`) };
    P.ps = beats.map((b, i) => num(b, 'data-mv-p', P.n > 1 ? i / (P.n - 1) : 1));
    P.shows = beats.map((b) => b.getAttribute('data-mv-shows'));
    if (kind.init) kind.init(P);
    pieces.push(P);
  }
  if (!pieces.length) return;

  // where the piece is: --ar-x while the stage is on; before architecture.js reaches it, its first beat; in the stack
  // (a phone, reduced motion), its last
  const place = (P) => {
    if (!d.classList.contains('ar-on')) return P.n - 1;
    const x = parseFloat(P.el.style.getPropertyValue('--ar-x'));
    return clamp(Number.isFinite(x) ? x : 0, 0, P.n - 1);
  };
  const draw = (P, force) => {
    const x = place(P);
    if (!force && x === P.x) return;
    P.x = x;
    prop(P.stage, '--mv-x', x);
    prop(P.stage, '--mv-p', clamp(along(P.ps, x)));
    // the beat's picture: the one its beat names, else the last named before it
    const at = Math.round(x);
    let want = null; for (let i = at; i >= 0 && want == null; i--) want = P.shows[i];
    if (want != null) for (const p of P.pics) mark(p, 'is-on', p.getAttribute('data-mv-pic') === want);
    P.kind.draw(P, x);
  };
  const all = (force) => { for (const P of pieces) draw(P, force); };
  const watch = new MutationObserver((list) => {
    if (list.some((m) => m.target === d)) return all(true);
    const seen = new Set(list.map((m) => m.target));
    for (const P of pieces) if (seen.has(P.el)) draw(P);
  });
  watch.observe(d, { attributes: true, attributeFilter: ['class'] });
  for (const P of pieces) watch.observe(P.el, { attributes: true, attributeFilter: ['style', 'data-ar-at'] });
  for (const P of pieces) mark(P.el, 'mv-ready', true);
  all(true);
})();
