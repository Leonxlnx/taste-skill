/*
  taste-skill heroes-d.js - the hero motion of the group d heroes (heroes-d.css). Plain script, no imports; each
  part runs only where its hero is on the page, and each hero shows its finished state without it.

  list-hero: hover or focus on a row moves the picture beside that row (columns 7-10, 700ms ease-out) and shows that
  row's picture (a 400ms cross-fade); the row's name takes the accent and steps in. The last row in use stays marked
  when the pointer leaves. Under 1024 the picture stands above the list and only changes.
  Further parts below: slider-stage, picture-wall, live-demo (a working whiteboard), horizontal-reel.
*/
(() => {
  for (const hero of document.querySelectorAll('.hero--list-hero')) {
    const list = hero.querySelector('.lh-list'), fig = hero.querySelector('.lh-pic');
    const rows = [...hero.querySelectorAll('.lh-row')], pics = fig ? [...fig.querySelectorAll('img')] : [];
    if (!list || !fig || !rows.length) continue;
    let on = Math.max(0, rows.findIndex(r => r.hasAttribute('data-on')));
    const place = () => {
      if (getComputedStyle(fig).position !== 'absolute') { fig.style.removeProperty('--lh-y'); return; }
      const lr = list.getBoundingClientRect(), rr = rows[on].getBoundingClientRect(), h = fig.offsetHeight;
      const y = Math.max(0, Math.min(rr.top - lr.top + rr.height / 2 - h / 2, lr.height - h));
      fig.style.setProperty('--lh-y', Math.round(y) + 'px');
    };
    const set = i => {
      if (i === on) return;
      on = i;
      rows.forEach((r, k) => r.toggleAttribute('data-on', k === i));
      // the waiting pictures wait hidden from the reader too (aria-hidden, as the markup starts them)
      pics.forEach((p, k) => { const shown = k === i % pics.length; p.classList.toggle('is-on', shown); if (shown) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
      place();
    };
    rows.forEach((r, i) => { r.addEventListener('pointerenter', () => set(i)); r.addEventListener('focus', () => set(i)); });
    addEventListener('resize', place);
    place();
  }
})();

/*
  slider-stage: the switcher's buttons (and the arrow keys on them, and a swipe on the stage) slide the pictures one
  screen width (the translate property, so each picture's own transform stays) and fade the words across, and mark
  the chosen button (aria-current; not role=tab, which system.js would treat as a tab set and hide the other slides).
  Only the slide in view, and the one leaving while it leaves, is displayed. data-sl-auto="7000" on the
  section advances by itself, paused while pointed at or focused; never under reduced motion.
*/
(() => {
  for (const hero of document.querySelectorAll('.hero--slider-stage')) {
    const sl = hero.querySelector('.sl'), pics = [...hero.querySelectorAll(':scope > .sl-pic')];
    const says = [...hero.querySelectorAll('.sl-words')], tabs = [...hero.querySelectorAll('.sl-pick')];
    if (!sl || pics.length < 2 || pics.length !== says.length) continue;
    let on = Math.max(0, pics.findIndex(p => p.classList.contains('is-on')));
    const ease = getComputedStyle(hero).getPropertyValue('--ease').trim() || 'cubic-bezier(.2, .7, .2, 1)';
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const swap = (list, from, to, run) => {
      list[to].classList.add('is-on');
      list[from].classList.remove('is-on');
      if (still()) return;
      list[from].classList.add('is-out');
      const a = run(list[from], list[to]);
      a.oncancel = () => list[from].classList.remove('is-out');
      a.onfinish = () => { list[from].classList.remove('is-out'); a.cancel(); };
    };
    const go = (i, focus) => {
      const n = (i + pics.length) % pics.length;
      if (n === on) { if (focus) tabs[on]?.focus(); return; }
      const dir = n > on ? 1 : -1;
      swap(pics, on, n, (out, inn) => {
        inn.animate([{ translate: `${dir * 100}% 0` }, { translate: '0 0' }], { duration: 700, easing: ease });
        return out.animate([{ translate: '0 0' }, { translate: `${-dir * 100}% 0` }], { duration: 700, easing: ease, fill: 'forwards' });
      });
      swap(says, on, n, (out, inn) => {
        inn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 300, easing: ease, fill: 'backwards' });
        return out.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: ease, fill: 'forwards' });
      });
      says.forEach((w, k) => { w.inert = k !== n; });
      tabs.forEach((t, k) => { if (k === n) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      on = n;
      if (focus) tabs[on]?.focus();
    };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => go(k));
      t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(on + (e.key === 'ArrowRight' ? 1 : -1), true); } });
    });
    let x0 = null;
    hero.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !e.target.closest('a, button')) x0 = e.clientX; });
    hero.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(on + (dx < 0 ? 1 : -1)); });
    if (hero.dataset.slAuto && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const ms = Math.max(6000, +hero.dataset.slAuto || 0);
      let held = false;
      hero.addEventListener('pointerenter', () => { held = true; }); hero.addEventListener('pointerleave', () => { held = false; });
      hero.addEventListener('focusin', () => { held = true; }); hero.addEventListener('focusout', () => { held = false; });
      setInterval(() => { if (!held && !document.hidden) go(on + 1); }, ms);
    }
  }
})();

/*
  picture-wall: hovering or focusing a tile writes its name (data-name) in the line under the h1; the line's own
  words come back when the pointer or the focus leaves the wall.
*/
(() => {
  for (const hero of document.querySelectorAll('.hero--picture-wall')) {
    const line = hero.querySelector('.pw-line'), tiles = [...hero.querySelectorAll('.pw-tile[data-name]')];
    if (!line || !tiles.length) continue;
    const rest = line.dataset.rest || line.textContent;
    const say = t => { line.textContent = t; };
    for (const t of tiles) {
      t.addEventListener('pointerenter', () => say(t.dataset.name));
      t.addEventListener('focus', () => say(t.dataset.name));
      t.addEventListener('pointerleave', () => say(rest));
      t.addEventListener('blur', () => say(rest));
    }
  }
})();

/*
  live-demo: the whiteboard works. The SVG's viewBox follows its pixel size, and the drawn plan is fitted into the
  board's free part (right of the note on a desktop, under it on a tablet; on a phone at 0.66 from the left line, so
  the plan runs off the right edge as on a canvas). Tools: select drags a drawn thing (.ld-obj or a stroke of the
  visitor), pen draws a smoothed line, rectangle, ellipse and arrow draw from the press to the release, the eraser
  removes what it passes over; two colours; undo (the button or Ctrl+Z) takes back the last add, move or erase. Keys
  V P R O A E pick the tools while the board is on screen and the focus is not in a field. Nothing moves by itself.
*/
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  for (const hero of document.querySelectorAll('.hero--live-demo')) {
    const svg = hero.querySelector('.ld-board'), plan = svg && svg.querySelector('.ld-plan'), user = svg && svg.querySelector('.ld-user');
    const note = hero.querySelector('.ld-note'), bar = hero.querySelector('.ld-tools'), ui = hero.querySelector('.ld-ui');
    if (!svg || !plan || !user || !bar || !ui) continue;
    let tool = 'select', colour = 'accent', scale = 1, act = null;
    const undo = [];
    const fit = () => {
      const b = svg.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height);
      if (!W || !H) return;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const wr = ui.getBoundingClientRect(), cs = getComputedStyle(ui);
      const L = wr.left - b.left + parseFloat(cs.paddingLeft), R = wr.right - b.left - parseFloat(cs.paddingRight);
      const n = note ? note.getBoundingClientRect() : null, t = bar.getBoundingClientRect();
      const bb = plan.getBBox(), phone = W < 640, side = W >= 1024;
      let x0 = L, x1 = R, y0 = 40, y1 = t.top - b.top - 32;
      if (n && side) { x0 = n.right - b.left + 72; y0 = 32; if (W < 1280) x1 = W - 16; } else if (n) y0 = n.bottom - b.top + 40;
      let s = Math.min(1.12, (x1 - x0) / bb.width, (y1 - y0) / bb.height);
      if (phone) s = Math.min(0.66, (y1 - y0) / bb.height);
      const tx = phone ? x0 - bb.x * s : x0 + ((x1 - x0) - bb.width * s) / 2 - bb.x * s;
      const ty = y0 + Math.max(0, ((y1 - y0) - bb.height * s) / 2) - bb.y * s;
      scale = s;
      plan.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(3)})`);
    };
    const setTool = (name) => {
      tool = name;
      for (const btn of bar.querySelectorAll('[data-tool]')) btn.setAttribute('aria-pressed', String(btn.dataset.tool === name));
      svg.setAttribute('class', `layer ld-board is-${name}`);
    };
    const setColour = (c) => {
      colour = c;
      for (const btn of bar.querySelectorAll('[data-colour]')) btn.setAttribute('aria-pressed', String(btn.dataset.colour === c));
    };
    const pt = (e) => { const b = svg.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const make = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); return el; };
    const thing = (el) => (el && el.closest ? el.closest('.ld-obj, .ld-u') : null);
    const moved = (el) => (el.dataset.at || '0 0').split(' ').map(Number);
    const moveTo = (el, x, y) => { el.dataset.at = `${x} ${y}`; el.setAttribute('transform', `translate(${x} ${y})`); };
    const smooth = (p) => {
      const f = (v) => v.toFixed(1);
      if (p.length < 3) { const a = p[0], z = p[p.length - 1]; return `M${f(a[0])} ${f(a[1])}L${f(z[0] + 0.1)} ${f(z[1])}`; }
      let d = `M${f(p[0][0])} ${f(p[0][1])}`;
      for (let i = 1; i < p.length - 1; i++) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + p[i + 1][0]) / 2)} ${f((p[i][1] + p[i + 1][1]) / 2)}`;
      const z = p[p.length - 1];
      return d + `L${f(z[0])} ${f(z[1])}`;
    };
    const erase = (el) => {
      const t = thing(el);
      if (!t || !svg.contains(t)) return;
      undo.push({ type: 'erase', el: t, parent: t.parentNode, next: t.nextSibling });
      t.remove();
    };
    svg.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      const p = pt(e);
      if (tool === 'select') {
        const t = thing(e.target);
        if (!t) return;
        act = { kind: 'move', el: t, from: moved(t), p0: p, k: t.classList.contains('ld-u') ? 1 : scale };
      } else if (tool === 'erase') {
        act = { kind: 'erase' };
        erase(e.target);
      } else {
        const cls = `ld-u is-${colour}`;
        let el;
        if (tool === 'pen') el = make('path', { class: cls, d: smooth([p]) });
        else if (tool === 'rect') el = make('rect', { class: cls, x: p[0], y: p[1], width: 0, height: 0, rx: 4 });
        else if (tool === 'ellipse') el = make('ellipse', { class: cls, cx: p[0], cy: p[1], rx: 0, ry: 0 });
        else el = make('line', { class: cls, x1: p[0], y1: p[1], x2: p[0], y2: p[1], 'marker-end': `url(#ld-head-${colour})` });
        user.appendChild(el);
        act = { kind: 'draw', el, p0: p, pts: [p] };
      }
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* a synthetic pointer */ }
      e.preventDefault();
    });
    svg.addEventListener('pointermove', (e) => {
      if (!act) return;
      const p = pt(e);
      if (act.kind === 'move') {
        moveTo(act.el, act.from[0] + (p[0] - act.p0[0]) / act.k, act.from[1] + (p[1] - act.p0[1]) / act.k);
      } else if (act.kind === 'erase') {
        erase(document.elementFromPoint(e.clientX, e.clientY));
      } else {
        const el = act.el, x0 = act.p0[0], y0 = act.p0[1];
        if (tool === 'pen') {
          const q = act.pts[act.pts.length - 1];
          if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2) { act.pts.push(p); el.setAttribute('d', smooth(act.pts)); }
        } else if (tool === 'rect') {
          el.setAttribute('x', Math.min(x0, p[0])); el.setAttribute('y', Math.min(y0, p[1]));
          el.setAttribute('width', Math.abs(p[0] - x0)); el.setAttribute('height', Math.abs(p[1] - y0));
        } else if (tool === 'ellipse') {
          el.setAttribute('cx', (x0 + p[0]) / 2); el.setAttribute('cy', (y0 + p[1]) / 2);
          el.setAttribute('rx', Math.abs(p[0] - x0) / 2); el.setAttribute('ry', Math.abs(p[1] - y0) / 2);
        } else { el.setAttribute('x2', p[0]); el.setAttribute('y2', p[1]); }
      }
    });
    svg.addEventListener('pointerup', () => {
      if (!act) return;
      if (act.kind === 'move') { const to = moved(act.el); if (to[0] !== act.from[0] || to[1] !== act.from[1]) undo.push({ type: 'move', el: act.el, from: act.from }); }
      else if (act.kind === 'draw') undo.push({ type: 'add', el: act.el });
      act = null;
    });
    svg.addEventListener('pointercancel', () => {
      if (act && act.kind === 'draw') act.el.remove();
      else if (act && act.kind === 'move') moveTo(act.el, act.from[0], act.from[1]);
      act = null;
    });
    const back = () => {
      const u = undo.pop();
      if (!u) return;
      if (u.type === 'add') u.el.remove();
      else if (u.type === 'erase') u.parent.insertBefore(u.el, u.next && u.next.parentNode === u.parent ? u.next : null);
      else if (u.type === 'move') moveTo(u.el, u.from[0], u.from[1]);
    };
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.tool) setTool(b.dataset.tool);
      else if (b.dataset.colour) setColour(b.dataset.colour);
      else if (b.dataset.act === 'undo') back();
    });
    const KEYS = { v: 'select', p: 'pen', r: 'rect', o: 'ellipse', a: 'arrow', e: 'erase' };
    const inView = () => { const r = hero.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    addEventListener('keydown', (e) => {
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      const k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') { if (inView()) { e.preventDefault(); back(); } return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (KEYS[k] && inView()) setTool(KEYS[k]);
    });
    setTool('select'); setColour(colour);
    fit();
    addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
  }
})();

/*
  horizontal-reel: the reel (columns 7-12 out to the right edge; under the words below 1024) scrolls by touch and the
  trackpad with snap on its own; this adds the two arrows, the arrow keys on the focused reel, the counter, the
  progress line and the caption (the card in view's name and line, from its data-name and data-meta, swapped in a
  200ms fade), and the wheel: while the page sits at its top, a
  vertical wheel over the reel steps it one card (smooth, or at once under reduced motion), and at either end the page
  scrolls as usual. The arrows show only once this runs.
*/
(() => {
  for (const hero of document.querySelectorAll('.hero--horizontal-reel')) {
    const track = hero.querySelector('.rl-track'), cards = track ? [...track.querySelectorAll('.rl-card')] : [];
    const now = hero.querySelector('.rl-now'), gos = [...hero.querySelectorAll('.rl-go')];
    const cap = hero.querySelector('.rl-cap'), capName = cap && cap.querySelector('.rl-cap__name'), capMeta = cap && cap.querySelector('.rl-cap__meta');
    let shown = 0, swap = 0;
    if (!track || cards.length < 2) continue;
    const n = cards.length, calm = matchMedia('(prefers-reduced-motion: reduce)');
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const at = () => Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / step())));
    const show = () => {
      const i = at();
      if (now) now.textContent = String(i + 1);
      if (cap && i !== shown) {
        shown = i;
        clearTimeout(swap);
        cap.classList.add('is-out');
        swap = setTimeout(() => { capName.textContent = cards[i].dataset.name || ''; capMeta.textContent = cards[i].dataset.meta || ''; cap.classList.remove('is-out'); }, calm.matches ? 0 : 200);
      }
      hero.style.setProperty('--rl-p', String((i + 1) / n));
      for (const g of gos) g.setAttribute('aria-disabled', String((+g.dataset.go < 0 && i === 0) || (+g.dataset.go > 0 && i === n - 1)));
    };
    const go = (d) => {
      const i = Math.max(0, Math.min(n - 1, at() + d));
      track.scrollTo({ left: i * step(), behavior: calm.matches ? 'auto' : 'smooth' });
    };
    let frame = 0;
    track.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; show(); }); }, { passive: true });
    for (const g of gos) g.addEventListener('click', () => go(+g.dataset.go));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); }
    });
    let held = 0;
    track.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || e.ctrlKey) return;
      if (Math.abs(hero.getBoundingClientRect().top) > 4) return;
      const d = Math.sign(e.deltaY), i = at();
      if ((d > 0 && i >= n - 1) || (d < 0 && i <= 0)) return;
      e.preventDefault();
      const t = performance.now();
      if (t < held) return;
      held = t + 650;
      go(d);
    }, { passive: false });
    hero.setAttribute('data-rl-on', '');
    track.scrollLeft = 0;
    show();
  }
})();
