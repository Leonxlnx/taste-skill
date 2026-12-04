for (const root of document.querySelectorAll('[data-part="copy-button"]')) {
  const button = root.querySelector('button'),
    value = root.querySelector('code'),
    status = root.querySelector('[role=status]');
  if (!navigator.clipboard) continue;
  let timer;
  // the words come from the markup: the button's own label, data-copied and data-failed on the part (r8: no sample text in a script)
  const label = button.textContent.trim(), copied = root.dataset.copied || 'Copied.', failed = root.dataset.failed || 'Select the text and copy it.';
  button.hidden = false;
  button.onclick = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(value.textContent);
      button.textContent = '✓ Copied';
      status.textContent = copied;
    } catch {
      status.textContent = failed;
      return;
    }
    timer = setTimeout(() => {
      button.textContent = label;
      status.textContent = '';
    }, 1200);
  };
}
