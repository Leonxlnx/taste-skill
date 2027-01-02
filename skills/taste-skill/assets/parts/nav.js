/* taste-skill assets/parts/nav.js - the behaviour of the kit's nav parts (assets/parts/nav-*.html), for every header
   that carries data-part="nav-<id>". The starter loads it beside system.js (assets/starter.html) and every part's demo
   loads it, so a nav part copied with its markup and its <style data-part> runs as delivered: nothing to copy, no menu
   left without its script (clean-6c item 1; r23 Osteria: nav-two-rows' menu button did nothing until the builder found
   the part's own script). A plain script (no imports, no exports), read as a classic script or a module alike.

   The menu button ([data-menu-button]) opens its panel ([data-menu-panel]): aria-expanded, the focus kept inside, Escape
   and a tap on a link close it, the page behind does not scroll. The scroll states are attributes on the header:
   data-scrolled once the page has moved (data-scrolled-at="<px>", or with data-solid-after="#id" once that section has
   passed under the bar), data-hidden while scrolling down on a header that carries data-hide-on-scroll (back on the way
   up, near the top, at the page's end, with the menu open or the focus in it). A part's own extra (the corners' ink,
   the dock's current link, the collapsing words, the booking fields, the Menu word) runs from EXTRA by its id.
   A page that still carries a part's own <script data-part> (built before this file) keeps it: that part is left to it. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.4,0,.2,1)';
  // the word on a Menu button follows its state (nav-corners, nav-corner-stack): Close while open, its own word again
  // after; a page in another language names its close word with data-close-word="Schließen"
  const menuWord = root => {
    const b = root.querySelector('[data-menu-button]');
    if (!b || b.children.length) return;
    const word = b.textContent.trim(), close = b.dataset.closeWord || (/^menu$/i.test(word) ? 'Close' : '');
    if (!close) return;
    new MutationObserver(() => { b.textContent = b.getAttribute('aria-expanded') === 'true' ? close : word; }).observe(b, { attributes: true, attributeFilter: ['aria-expanded'] });
  };
  const EXTRA = {
    // the corners take the tone of the section under them
    'nav-corners': root => {
      const bar = root.querySelector('.cn') || root;
      const read = () => { const y = bar.offsetHeight * .75; const s = [...document.querySelectorAll('main > section, body > footer')].find(el => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; }); if (s) root.dataset.over = s.matches('.ground-inverse, [data-tone="dark"]') ? 'dark' : 'light'; };
      addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
      menuWord(root);
    },
    'nav-corner-stack': menuWord,
    // the dock marks the link of the section on view
    'nav-dock-bottom': root => {
      const links = [...root.querySelectorAll('.dock__links a[href^="#"]')];
      const byId = new Map(links.map(a => [a.hash.slice(1), a]));
      const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) for (const a of links) a.toggleAttribute('aria-current', a === byId.get(e.target.id)); else byId.get(e.target.id)?.removeAttribute('aria-current'); }, { rootMargin: '-45% 0px -45% 0px' });
      for (const id of byId.keys()) { const s = document.getElementById(id); if (s) seen.observe(s); }
    },
    // --k: 0 at the top of the page, 1 after 96px of scroll
    'nav-words-collapse': root => {
      const set = () => { const k = Math.min(1, Math.max(0, scrollY / 96)); root.style.setProperty('--k', k.toFixed(3)); root.toggleAttribute('data-collapsed', k >= .4); };
      addEventListener('scroll', set, { passive: true }); set();
    },
    // the form: tomorrow and two nights by default; the leave date must be after the arrive date; the answer is said in
    // the line under the group. On a phone the Book button in the bar opens the sheet at the first field.
    'nav-booking-bar': root => {
      const form = root.querySelector('form');
      const a = form?.elements.arrive, b = form?.elements.leave, msg = root.querySelector('.bb__msg');
      if (!a || !b || !msg) return;
      const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
      a.min = iso(day(0)); a.value = iso(day(1)); b.min = iso(day(1)); b.value = iso(day(3));
      const say = (text, kind) => { msg.textContent = text; msg.dataset.kind = kind || ''; };
      const check = () => {
        const bad = !a.value || !b.value ? 'Choose both dates.' : b.value <= a.value ? 'Leave has to be after arrive.' : '';
        for (const f of [a, b]) f.toggleAttribute('aria-invalid', false);
        if (bad) { (b.value && a.value ? b : a.value ? b : a).setAttribute('aria-invalid', 'true'); say(bad, 'error'); }
        return !bad;
      };
      for (const f of [a, b]) f.addEventListener('change', () => { if (msg.dataset.kind === 'error') { if (check()) say(''); } });
      form.addEventListener('submit', e => {
        e.preventDefault();
        if (!check()) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }
        const fmt = v => new Date(v + 'T12:00').toLocaleDateString(document.documentElement.lang || 'en-GB', { day: 'numeric', month: 'long' });
        say(`Checking ${fmt(a.value)} to ${fmt(b.value)} for ${form.elements.guests?.value || ''}.`.replace(/ for \.$/, '.'), 'sent');
      });
      root.querySelector('[data-open-booking]')?.addEventListener('click', e => { e.preventDefault(); const m = root.querySelector('[data-menu-button]'); if (m && m.getAttribute('aria-expanded') !== 'true') m.click(); a.focus(); });
    },
  };

  function mount(root) {
    const btn = root.querySelector('[data-menu-button]'), panel = root.querySelector('[data-menu-panel]');
    let open = false;
    const setOpen = (on, focusBack = true) => {
      if (!btn || !panel || on === open) return;
      open = on;
      btn.setAttribute('aria-expanded', String(on));
      btn.setAttribute('aria-label', on ? btn.dataset.closeLabel || 'Close menu' : btn.dataset.openLabel || 'Menu');
      root.toggleAttribute('data-menu-open', on);
      document.documentElement.style.overflow = on ? 'hidden' : '';
      const frames = [{ opacity: 0, transform: `translateY(${root.dataset.menuFrom === 'below' ? 12 : -12}px)` }, { opacity: 1, transform: 'none' }];
      if (on) {
        panel.setAttribute('data-open', '');
        if (!still.matches) panel.animate(frames, { duration: 180, easing: EASE });
        panel.querySelector('a[href], button, input')?.focus({ preventScroll: true });
      } else {
        const done = () => { if (!open) panel.removeAttribute('data-open'); };
        if (still.matches) done(); else panel.animate(frames, { duration: 150, easing: EASE, direction: 'reverse' }).finished.then(done, done);
        if (focusBack) btn.focus({ preventScroll: true });
      }
    };
    if (btn && panel) {
      btn.dataset.openLabel = btn.getAttribute('aria-label') || 'Menu';
      btn.addEventListener('click', () => setOpen(!open));
      root.addEventListener('click', e => {
        const link = open && !e.defaultPrevented && e.target.closest('a[href]');
        if (!link) return;
        setOpen(false, false);
        if (document.activeElement === link && !link.matches(':focus-visible')) link.blur();
      });
      document.addEventListener('keydown', e => {
        if (!open) return;
        if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
        if (e.key !== 'Tab') return;
        const stops = [...root.querySelectorAll('[data-menu-button], a.btn[href], button.btn:not([disabled]), [data-menu-panel] :is(a[href], button:not([disabled]), input, select)')]
          .filter(el => el.offsetWidth && !el.inert && !el.closest('[inert]') && getComputedStyle(el).visibility !== 'hidden');
        const first = stops[0], last = stops.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
      const wide = root.dataset.menuUntil ? matchMedia(`(min-width: ${root.dataset.menuUntil}px)`) : null;
      wide?.addEventListener('change', e => { if (e.matches) setOpen(false, false); });
    }
    const after = root.dataset.solidAfter ? document.querySelector(root.dataset.solidAfter) : null;
    let last = scrollY, queued = false;
    const read = () => {
      queued = false;
      const y = scrollY;
      root.toggleAttribute('data-scrolled', after ? after.getBoundingClientRect().bottom <= root.offsetHeight : y > (Number(root.dataset.scrolledAt) || 8));
      if (root.hasAttribute('data-hide-on-scroll')) {
        const end = y + innerHeight >= document.documentElement.scrollHeight - 8;
        if (y < 160 || y < last - 4 || end || open || root.contains(document.activeElement)) root.removeAttribute('data-hidden');
        else if (y > last + 4) root.setAttribute('data-hidden', '');
      }
      last = y;
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(read); } }, { passive: true });
    addEventListener('resize', read);
    read();
    EXTRA[root.dataset.part]?.(root);
  }

  // a part whose own script the page still carries (a <script data-part> naming it) keeps that script alone
  const ownScript = id => [...document.querySelectorAll('script[data-part]')].some(s => s.textContent.includes('data-part="' + id + '"'));
  const run = () => {
    for (const root of document.querySelectorAll('header[data-part^="nav-"]')) {
      if (root.hasAttribute('data-nav-ready') || ownScript(root.dataset.part)) continue;
      root.setAttribute('data-nav-ready', '');
      mount(root);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true }); else run();
})();
