for (const root of document.querySelectorAll('[data-part="lightbox"]')) {
  const link = root.querySelector('figure a');
  const photo = link?.querySelector('img');
  const dialog = document.createElement('dialog');
  if (!photo || !dialog.showModal) continue;
  const large = new Image(), close = document.createElement('button');
  dialog.className = 'plate-dialog';
  dialog.setAttribute('aria-label', photo.alt || link.getAttribute('aria-label') || 'Photograph');
  large.alt = photo.alt;
  close.type = 'button';
  close.textContent = 'Close photograph';
  dialog.append(close);
  root.append(dialog);
  let flight, request = 0;

  // Map the *visible crop* onto the full image. One uniform scale keeps
  // circles round while the edges are revealed, even from a square detail.
  function crop() {
    const from = photo.getBoundingClientRect(), to = large.getBoundingClientRect();
    const css = getComputedStyle(photo), pos = css.objectPosition.split(' ');
    if (from.bottom < 0 || from.top > innerHeight || !from.width || !from.height ||
        !to.width || !to.height || pos.length !== 2 || !pos.every(v => v.endsWith('%'))) return null;
    const sx = from.width / to.width, sy = from.height / to.height;
    if (css.objectFit !== 'cover' && Math.abs(sx - sy) > .005) return null;
    const s = Math.max(sx, sy);
    const w = s * to.width - from.width, h = s * to.height - from.height;
    const left = w * parseFloat(pos[0]) / 100, top = h * parseFloat(pos[1]) / 100;
    const x = from.left - left + (s - 1) * to.width / 2 - to.left;
    const y = from.top - top + (s - 1) * to.height / 2 - to.top;
    const inset = [top, w - left, h - top, left].map(n => n / s + 'px').join(' ');
    return { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')', clipPath: 'inset(' + inset + ')' };
  }

  function motion(back) {
    if (!large.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const thumb = crop();
    return large.animate(thumb ? [thumb, { transform: 'none', clipPath: 'inset(0px)' }] :
      [{ opacity: 0 }, { opacity: 1 }], {
        duration: 280, easing: 'cubic-bezier(.4,0,.2,1)', direction: back ? 'reverse' : 'normal',
      });
  }
  function display(image) {
    large.style.setProperty('--ratio', image.naturalWidth / image.naturalHeight);
    large.src = image.currentSrc || image.src;
  }
  link.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !photo.naturalWidth || dialog.open) return;
    e.preventDefault();
    const id = ++request;
    display(photo);
    dialog.prepend(large);
    dialog.showModal();
    flight = motion(false);
    // Keep the decoded thumbnail until the linked original is available.
    // A slow request must never change a closed or subsequently reopened view.
    if (large.src !== link.href) {
      const full = new Image();
      full.onload = () => {
        if (id === request && dialog.open) display(full);
      };
      full.src = link.href;
    }
  };
  async function dismiss() {
    if (!dialog.open || dialog.hasAttribute('data-leaving')) return;
    ++request;
    dialog.setAttribute('data-leaving', '');
    if (flight && (flight.playState === 'running' || flight.playState === 'paused')) flight.reverse();
    else flight = motion(true);
    if (flight) await flight.finished.catch(() => {});
    dialog.close();
    large.remove();
    dialog.removeAttribute('data-leaving');
    link.focus({ preventScroll: true });
  }
  close.onclick = dismiss;
  dialog.oncancel = (e) => {
    e.preventDefault();
    dismiss();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog) dismiss();
  };
}
