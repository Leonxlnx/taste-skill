// Keep the sample contact local. Removing a saved contact is a real action.
const editor = document.querySelector('#port-printer');
const forget = editor.querySelector('.forget');
const statusLine = editor.querySelector('output');
const field = editor.elements.email;
const key = 'taste-part.' + editor.id;
function refreshContact() {
  try {
    forget.hidden = localStorage.getItem(key) === null;
  } catch {
    forget.hidden = true;
  }
}
refreshContact();
editor.addEventListener('submit', () => requestAnimationFrame(refreshContact));
forget.addEventListener('click', () => {
  try {
    localStorage.removeItem(key);
    field.value = '';
    field.dispatchEvent(new Event('input'));
    statusLine.textContent = 'Contact removed from this browser.';
    refreshContact();
    field.focus({ preventScroll: true });
  } catch {
    statusLine.textContent = 'Could not remove the contact. Check browser storage.';
  }
});

// An export film must stop when the reader leaves that tab.
const tabs = document.querySelector('#feature-tabs');
const exportPanel = tabs.querySelector('.proof-film');
new MutationObserver(() => {
  if (exportPanel.inert) tabs.querySelector('video').pause();
}).observe(exportPanel, { attributes: true, attributeFilter: ['inert'] });

// The entire shelf fits at desktop widths. Only offer keyboard scrolling
// and Previous/Next when an additional cover is actually out of view.
const shelf = document.querySelector('.gallery-track');
new ResizeObserver(() => {
  const scrolls = shelf.scrollWidth > shelf.clientWidth + 1;
  shelf.tabIndex = scrolls ? 0 : -1;
}).observe(shelf);

// The same transport icons follow the accessible action across all three players.
const symbols = document.querySelector('#transport').content;
for (const button of document.querySelectorAll('.part-frame > .pause')) {
  const update = () => {
    const action = button.getAttribute('aria-label') === 'Pause playback' ? 'pause' : 'play';
    button.replaceChildren(symbols.querySelector('[data-glyph="' + action + '"]').cloneNode(true));
  };
  new MutationObserver(update).observe(button, { attributes: true, attributeFilter: ['aria-label'] });
  update();
}
