/*
  taste-skill heroes-d.js - the hero motion of the group d heroes (heroes-d.css). Plain script, no imports; each
  part runs only where its hero is on the page, and each hero shows its finished state without it.

  list-hero: hover or focus on a row moves the picture beside that row (columns 7-10, 700ms ease-out) and shows that
  row's picture (a 400ms cross-fade); the row's name takes the accent and steps in. The last row in use stays marked
  when the pointer leaves. Under 1024 the picture stands above the list and only changes.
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
      pics.forEach((p, k) => p.classList.toggle('is-on', k === (i % pics.length)));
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
