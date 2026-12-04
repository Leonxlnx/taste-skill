for (const root of document.querySelectorAll('[data-part="form-states"]')) {
  if (root.matches('form.form')) continue; // system.js mounts the starter variant.
  const form = root.querySelector('form'),
    field = form.elements.email,
    button = form.querySelector('button'),
    msg = form.querySelector('.message'),
    toast = form.querySelector('output');
  // every word the states show comes from the markup (r8: sample text in a part's script ends up on every page):
  // the button's own label, and data-saving, data-saved, data-retry, data-invalid, data-sent, data-failed on the form
  const words = { label: button.textContent.trim(), saving: form.dataset.saving || 'Saving…', saved: form.dataset.saved || 'Saved',
    retry: form.dataset.retry || 'Try again', invalid: form.dataset.invalid || 'Enter a complete email address.',
    sent: form.dataset.sent || '', failed: form.dataset.failed || 'This device could not save it.' };
  const key = 'taste-part.' + (form.id || form.getAttribute('name') || 'form-states');
  button.hidden = false;
  field.disabled = false;
  form.noValidate = true;
  try {
    field.value = localStorage.getItem(key) || '';
  } catch {
    /* Saving reports storage errors. */
  }
  field.oninput = () => {
    field.removeAttribute('aria-invalid');
    delete field.dataset.saved;
    msg.textContent = toast.textContent = '';
    button.textContent = words.label;
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    if (!field.validity.valid) {
      field.setAttribute('aria-invalid', 'true');
      msg.textContent = words.invalid;
      field.focus();
      return;
    }
    button.disabled = true;
    button.textContent = words.saving;
    const email = field.value;
    field.readOnly = true;
    await new Promise(requestAnimationFrame);
    try {
      localStorage.setItem(key, email);
      field.dataset.saved = '';
      button.textContent = words.saved;
      toast.textContent = words.sent;
    } catch {
      button.textContent = words.retry;
      msg.textContent = words.failed;
    }
    button.disabled = false;
    field.readOnly = false;
  };
}
