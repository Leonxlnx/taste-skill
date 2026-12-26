for (const root of document.querySelectorAll('[data-part="copy-button"]')) {
  const button = root.querySelector('button'), status = root.querySelector('[role=status]');
  if (!navigator.clipboard?.writeText) continue;
  const read = () => root.querySelector('code')?.textContent;
  let timer, pending, revision = 0;
  function reset() {
    revision++;
    clearTimeout(timer);
    pending = undefined;
    status.textContent = '';
  }
  // An option can replace the whole code element, including after a success.
  new MutationObserver(() => {
    if (pending !== undefined && read() !== pending) reset();
  }).observe(root, { subtree: true, childList: true, characterData: true });

  button.hidden = false;
  button.onclick = async () => {
    reset();
    pending = read();
    if (!pending) return;
    const turn = revision;
    let copied = false;
    try {
      await navigator.clipboard.writeText(pending);
      copied = true;
    } catch { /* leave the original text selectable */ }
    if (turn !== revision || read() !== pending || !root.isConnected) return;
    status.textContent = copied ? root.dataset.copied || 'Copied.' : root.dataset.failed || 'Select the text and copy it.';
    if (copied) timer = setTimeout(reset, 1200);
  };
}
