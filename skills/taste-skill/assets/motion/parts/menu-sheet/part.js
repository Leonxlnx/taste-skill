for (const root of document.querySelectorAll('[data-part="menu-sheet"]')) {
  if (root.matches('header.nav')) continue; // system.js mounts the starter variant.
  // Optionally share the visible navigation's links. The original remains
  // available at narrow widths without JS. No second list to keep in sync.
  const button = root.querySelector('button'), dialog = document.createElement('dialog');
  const close = document.createElement('button');
  let nav = root.querySelector('nav'), source;
  if (!nav && root.dataset.menuFrom) {
    source = document.getElementById(root.dataset.menuFrom);
    if (!source?.querySelector('a[href]')) continue;
    nav = document.createElement('nav');
    nav.setAttribute('aria-label', source.getAttribute('aria-label') || 'Menu');
    for (const item of source.querySelectorAll('a[href]')) {
      if (item.closest('[hidden]')) continue;
      const link = item.cloneNode(false);
      link.removeAttribute('id');
      link.textContent = item.getAttribute('aria-label') || item.textContent.trim();
      if (link.textContent) nav.append(link);
    }
  }
  if (!button || !nav?.querySelector('a[href]') || !dialog.showModal) continue;
  button.hidden = false;
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');
  close.textContent = 'Close menu';
  dialog.className = 'edition-sheet';
  // its name from the markup (the nav's label, else the button's words), never a sample text here (r8)
  dialog.setAttribute('aria-label', nav.getAttribute('aria-label') || button.textContent.trim() || 'Menu');
  dialog.append(close, nav);
  root.append(dialog);
  let busy = false, change = 0, flight;
  function animate(closing) {
    return dialog.animate(
      [
        { transform: 'translateY(16px)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      {
        duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : closing ? 150 : 180,
        direction: closing ? 'reverse' : 'normal',
        easing: 'cubic-bezier(.4,0,.2,1)',
      },
    );
  }
  button.onclick = () => {
    dialog.showModal();
    button.setAttribute('aria-expanded', 'true');
    flight = animate(false);
    close.focus();
  };
  function release() {
    change++;
    flight?.cancel();
    dialog.close();
    busy = false;
    button.setAttribute('aria-expanded', 'false');
  }
  // A responsive header can hide the entire sheet on rotation. An open
  // dialog still makes the document inert, even if none of it paints.
  function checkLayout() {
    if (!dialog.open || button.getClientRects().length) return;
    release();
    source?.querySelector('a[href]')?.focus({ preventScroll: true });
  }
  if ('ResizeObserver' in window) new ResizeObserver(checkLayout).observe(button);
  else addEventListener('resize', checkLayout);
  async function dismiss(destination) {
    if (busy || !dialog.open) return;
    busy = true;
    const id = ++change;
    if (flight?.playState === 'running') flight.reverse();
    else flight = animate(true);
    await flight.finished.catch(() => {});
    if (id !== change) return;
    release();
    if (destination instanceof HTMLElement) {
      if (!destination.hasAttribute('tabindex')) destination.tabIndex = -1;
      destination.focus();
      destination.scrollIntoView();
    } else button.focus();
  }
  close.onclick = dismiss;
  dialog.oncancel = (e) => {
    e.preventDefault();
    dismiss();
  };
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button:not([disabled]),a[href]')];
    const first = controls[0],
      last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  nav.onclick = (e) => {
    const link = e.target.closest('a');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    let destination;
    if (link.getAttribute('href')?.startsWith('#')) {
      try { destination = document.getElementById(decodeURIComponent(link.hash.slice(1))); }
      catch { /* Leave unusual fragments to the browser. */ }
    }
    dismiss(destination);
  };
}
