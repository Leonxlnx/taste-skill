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
  // an invalid or template lang ("[en]") must not throw RangeError from toLocaleString: fall back to the browser's language
  let lang;
  try { new Intl.Locale(d.lang); lang = d.lang; } catch { lang = undefined; }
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
  // a count's unit, one or many ([data-mv-out="unit"] with data-one and data-many: " prize", " prizes")
  const units = (P, n) => { for (const el of P.out('unit')) { const w = el.getAttribute(n === 1 ? 'data-one' : 'data-many'); if (w != null) write(el, w); } };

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
    // converter: the brief's figure (data-mv-figure on the section, 40000) in the reader's units: at their rate (the
    // slider input[data-mv-rate], or data-mv-rate on the section: 10 a day) and data-mv-per of those to the big unit
    // (365 days a year) it lasts figure / (rate * per) big units, "11 years". The count ("count") and the big units
    // ("years") climb together along the axis (--mv-p, --mv-v) and one block a big unit fills with them
    // (.mv-conv__scale, --f on each block, --n the blocks a row); the slider recomputes the line and the blocks. In the
    // type form there is no slider: a beat may name another rate (data-mv-rate on the beat), and the rate glides to it
    // between the beats, the big units with it
    converter: {
      init(P) {
        P.fig = num(P.el, 'data-mv-figure', 0); P.per = num(P.el, 'data-mv-per', 1);
        P.input = P.el.querySelector('input[data-mv-rate]');
        P.scale = P.el.querySelector('.mv-conv__scale');
        const base = num(P.el, 'data-mv-rate', 1);
        let r = base; P.rates = P.beats.map((b) => (r = num(b, 'data-mv-rate', r)));
        P.byBeat = !P.input && P.beats.some((b) => b.hasAttribute('data-mv-rate'));
        const set = (x = P.n - 1) => {
          const rate = Math.max(1e-6, P.input ? +P.input.value : P.byBeat ? along(P.rates, x) : base);
          P.rate = rate; P.big = P.fig / (rate * P.per);
          const n = Math.max(1, Math.min(60, Math.ceil(P.big - 1e-9)));
          if (P.scale && (!P.blocks || P.blocks.length !== n)) {
            P.blocks = Array.from({ length: n }, () => document.createElement('i'));
            P.scale.replaceChildren(...P.blocks);
            prop(P.scale, '--n', String(num(P.scale, 'data-mv-cols', Math.min(n, 20))));   // (data-mv-cols: a week's 7, a year's 12)
          }
        };
        P.set = set; set();
        if (P.input) P.input.addEventListener('input', () => { set(); draw(P, true); });
      },
      draw(P, x) {
        if (P.byBeat) P.set(x);
        const p = clamp(along(P.ps, x));
        prop(P.stage, '--mv-v', p);
        const big = (v, ref = P.big) => (ref >= 10 ? whole(v) : (Math.round(v * 10) / 10).toLocaleString(lang));
        for (const el of P.out('count')) write(el, whole(P.fig * p));
        // the big units climb with the count; their end (and the rate's) is the number the markup rests on, data-final
        // (by the beats, the end is the last beat's rate)
        const endBig = P.byBeat ? P.fig / (Math.max(1e-6, P.rates[P.n - 1]) * P.per) : P.big;
        for (const el of P.out('years')) { write(el, big(P.big * p)); el.setAttribute('data-final', big(endBig, endBig)); }
        units(P, +big(P.big * p).replace(/[^\d.]/g, ''));
        for (const el of P.out('rate')) { write(el, whole(P.rate)); el.setAttribute('data-final', whole(P.byBeat ? P.rates[P.n - 1] : P.rate)); }
        (P.blocks || []).forEach((b, i) => prop(b, '--f', clamp(p * P.big - i)));
      },
    },
    // race: two lanes ([data-mv-lane], each data-mv-from "9:00" and data-mv-mins, its length) run on one clock: each beat
    // names the minutes gone (data-mv-t). A lane's bar fills to its own end (--f; --len its length against the longest)
    // and its clock reads its time ([data-mv-out="clock"]); .is-done when it has arrived; the difference
    // ([data-mv-out="diff"], "3 h 05") is the label, shown (.is-diff on the view) once the first lane is in
    race: {
      init(P) {
        P.view = P.el.querySelector('.mv-race') || P.stage;
        P.lanes = [...P.el.querySelectorAll('[data-mv-lane]')].map((l) => ({ el: l, from: mins(l.getAttribute('data-mv-from')), m: num(l, 'data-mv-mins', 60), clock: l.querySelector('[data-mv-out="clock"]') }));
        P.max = Math.max(1, ...P.lanes.map((l) => l.m)); P.min = Math.min(...P.lanes.map((l) => l.m));
        for (const l of P.lanes) prop(l.el, '--len', l.m / P.max);
        P.ts = P.beats.map((b, i) => num(b, 'data-mv-t', P.ps[i] * P.max));
        for (const el of P.out('diff')) write(el, span(P.max - P.min));
      },
      draw(P, x) {
        const t = along(P.ts, x);
        prop(P.stage, '--mv-v', clamp(t / P.max));
        for (const l of P.lanes) {
          const gone = Math.min(t, l.m);
          prop(l.el, '--f', clamp(gone / l.m));
          if (l.clock) write(l.clock, clock(l.from + gone));
          mark(l.el, 'is-done', t >= l.m - 0.5);
        }
        mark(P.view, 'is-diff', P.lanes.length > 1 && t >= P.min - 0.5);
      },
    },
    // years: an axis of years (data-mv-from, data-mv-to on .mv-years) and the dated marks on it ([data-mv-year], a prize,
    // a vintage, an opening); each beat names the year the axis has reached (data-mv-y); the count's unit is one or many. The chart is built here: a slot
    // a year, each mark a dot at its year and its rank (--x, --h), the step line and its area; the scroll reveals them to
    // the year (--mv-v), a mark lands (.is-in) when its year is reached, the year and the count climb
    years: {
      init(P) {
        const v = P.view = P.el.querySelector('.mv-years') || P.stage;
        P.y0 = num(v, 'data-mv-from', 2000); P.y1 = Math.max(P.y0, num(v, 'data-mv-to', P.y0 + 10));
        const N = P.y1 - P.y0 + 1;
        P.marks = [...v.querySelectorAll('[data-mv-year]')].map((el) => ({ el, y: num(el, 'data-mv-year', P.y0) })).sort((a, b) => a.y - b.y);
        // a mark's words stay for a screen reader once the chart draws it (without script the list shows them)
        for (const m of P.marks) for (const w of m.el.children) w.classList.add('sr-only');
        const total = Math.max(1, P.marks.length);
        P.marks.forEach((m, k) => { prop(m.el, '--x', (m.y - P.y0 + 0.5) / N); prop(m.el, '--h', (k + 1) / total); });
        P.ys = P.beats.map((b, i) => num(b, 'data-mv-y', P.y0 + P.ps[i] * (P.y1 - P.y0)));
        const svg = v.querySelector('.mv-years__plot');
        if (svg) {
          let lvl = 0, d = 'M0 1';
          for (let s = 0; s < N; s++) { const c = P.marks.filter((m) => m.y === P.y0 + s).length; if (c) { lvl += c; d += ` H${s} V${+(1 - lvl / total).toFixed(4)}`; } }
          d += ` H${N}`;
          svg.setAttribute('viewBox', `0 0 ${N} 1`);
          const area = svg.querySelector('.mv-years__area'), line = svg.querySelector('.mv-years__line');
          if (area) area.setAttribute('d', d + ' V1 H0 Z');
          if (line) line.setAttribute('d', d);
        }
        const axis = v.querySelector('.mv-years__axis');
        if (axis && !axis.children.length) {
          const every = N <= 8 ? 1 : N <= 16 ? 2 : N <= 40 ? 5 : 10;
          for (let s = 0; s < N; s++) {
            const y = P.y0 + s, t = document.createElement('span');
            t.style.setProperty('--x', String((s + 0.5) / N));
            if (s === 0 || s === N - 1 || (y % every === 0 && s > 1 && s < N - 2)) t.textContent = String(y); else t.className = 'is-tick';
            axis.append(t);
          }
        }
      },
      draw(P, x) {
        const y = along(P.ys, x), Y = Math.floor(y + 1e-6);
        prop(P.stage, '--mv-v', clamp((y - P.y0 + 1) / (P.y1 - P.y0 + 1)));
        let n = 0, at = null;
        for (const m of P.marks) { const inn = m.y <= Y; if (inn) { n++; at = m; } mark(m.el, 'is-in', inn); }
        // the type form's line of words: the mark just reached ([data-mv-out="mark"])
        for (const el of P.out('mark')) write(el, at ? at.el.textContent.replace(/\s+/g, ' ').trim() : '');
        for (const el of P.out('year')) write(el, String(Y));
        for (const el of P.out('count')) write(el, whole(n));
        units(P, n);
      },
    },
    // before-after (and sketch-to-building): the old picture and the new one in one frame; each beat names how far the
    // new has wiped over the old (data-mv-p, 0 to 1), --mv-v
    'before-after': {
      init(P) { P.view = P.el.querySelector('.mv-ba') || P.stage; },
      draw(P, x) { const p = clamp(along(P.ps, x)); prop(P.stage, '--mv-v', p); mark(P.view, 'is-new', p >= 0.5); },
    },
    // trail: the suspects of one view ([data-mv-suspect="<k>"] rows, data-mv-name and data-mv-number on the first of each,
    // its bar's --at and --len on the time axis); each beat lights one (its data-mv-suspect). A suspect lit at an earlier
    // beat is cleared (.is-cleared); the last beat's suspect is the cause: lit at its beat, found (.is-cause, .is-found
    // on the view) at the last, where the culprit line shows. The band behind the rows (.mv-trail__band, its --at and
    // --len) walks the axis to the lit suspect's time; --mv-v is its middle
    trail: {
      init(P) {
        P.view = P.el.querySelector('.mv-trail') || P.stage;
        P.rows = [...P.view.querySelectorAll('[data-mv-suspect]')];
        P.sus = P.beats.map((b) => b.getAttribute('data-mv-suspect') || '');
        P.cause = P.sus[P.n - 1];
        const mid = {};
        for (const r of P.rows) {
          const k = r.getAttribute('data-mv-suspect'), bar = r.querySelector('[style*="--at"]');
          if (!bar) continue;
          const a = parseFloat(bar.style.getPropertyValue('--at')) || 0, l = parseFloat(bar.style.getPropertyValue('--len')) || 0;
          mid[k] = mid[k] ? [Math.min(mid[k][0], a), Math.max(mid[k][1], a + l)] : [a, a + l];
        }
        P.ext = P.sus.map((k) => mid[k] || [0, 0]);
        P.band = P.view.querySelector('.mv-trail__band');
        P.head = (k) => P.rows.find((r) => r.getAttribute('data-mv-suspect') === k);
      },
      draw(P, x) {
        const at = Math.round(x), lit = P.sus[at], found = at === P.n - 1, before = new Set(P.sus.slice(0, at));
        for (const r of P.rows) {
          const k = r.getAttribute('data-mv-suspect');
          mark(r, 'is-lit', k === lit);
          mark(r, 'is-cleared', k !== lit && k !== P.cause && before.has(k));
          mark(r, 'is-cause', found && k === P.cause);
        }
        mark(P.view, 'is-found', found);
        const a = along(P.ext.map((e) => e[0]), x), b = along(P.ext.map((e) => e[1]), x);
        prop(P.stage, '--mv-v', clamp((a + b) / 2));
        if (P.band) { prop(P.band, '--at', clamp(a)); prop(P.band, '--len', clamp(b - a)); }
        const h = P.head(lit);
        for (const el of P.out('name')) write(el, (h && h.getAttribute('data-mv-name')) || '');
        for (const el of P.out('number')) write(el, (h && h.getAttribute('data-mv-number')) || '');
      },
    },
    // route: a line ([data-mv-route], pathLength="1") drawn over a small map, through its stops ([data-mv-stop="<k>"],
    // a <g> with its circle and name, data-mv-name); each beat names the stop the line has reached (data-mv-stop) and,
    // optionally, the distance there (data-mv-km). The line draws to it (--mv-v), its head rides the line
    // ([data-mv-head]), a stop lights (.is-on) once the line is there
    route: {
      init(P) {
        P.path = P.el.querySelector('[data-mv-route]'); P.head = P.el.querySelector('[data-mv-head]');
        const L = P.path && P.path.getTotalLength ? P.path.getTotalLength() : 0;
        P.L = L;
        P.kms = P.beats.map((b) => num(b, 'data-mv-km', NaN));
        P.stops = [...P.el.querySelectorAll('[data-mv-stop]:not([data-ar-step])')].map((g) => {
          const c = g.querySelector('circle'), cx = num(c, 'cx', 0), cy = num(c, 'cy', 0);
          let best = 0, bd = Infinity;
          for (let i = 0; L && i <= 400; i++) { const q = P.path.getPointAtLength((L * i) / 400), dd = (q.x - cx) ** 2 + (q.y - cy) ** 2; if (dd < bd) { bd = dd; best = i / 400; } }
          return { el: g, k: g.getAttribute('data-mv-stop'), f: best, name: g.getAttribute('data-mv-name') || g.textContent.trim() };
        });
        // the type form has no map: its stops are the beats' (data-mv-stop, data-mv-name), placed by their distance
        // (data-mv-km against the last), else in turn
        if (!P.stops.length) {
          const far = Math.max(0, ...P.kms.filter(Number.isFinite));
          P.stops = P.beats.map((b, i) => ({ el: null, k: b.getAttribute('data-mv-stop') || String(i), name: b.getAttribute('data-mv-name') || '',
            f: far > 0 && Number.isFinite(P.kms[i]) ? P.kms[i] / far : P.ps[i] }));
        }
        P.fs = P.beats.map((b, i) => { const s = P.stops.find((q) => q.k === b.getAttribute('data-mv-stop')); return s ? s.f : P.ps[i]; });
      },
      draw(P, x) {
        const f = clamp(along(P.fs, x));
        prop(P.stage, '--mv-v', f);
        let last = null;
        for (const s of P.stops) { const on = s.f <= f + 0.004; if (s.el) mark(s.el, 'is-on', on); if (on && (!last || s.f >= last.f)) last = s; }
        if (P.head && P.L) { const q = P.path.getPointAtLength(P.L * f); P.head.setAttribute('cx', q.x.toFixed(1)); P.head.setAttribute('cy', q.y.toFixed(1)); }
        if (P.kms.every(Number.isFinite)) for (const el of P.out('km')) write(el, whole(along(P.kms, x)));
        for (const el of P.out('stop')) write(el, last ? last.name : '');
      },
    },
  };
  KIND['sketch-to-building'] = KIND['before-after'];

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
