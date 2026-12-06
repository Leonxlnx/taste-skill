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
