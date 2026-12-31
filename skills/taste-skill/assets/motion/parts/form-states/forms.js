export function forms() {
  document.querySelectorAll('form.form').forEach(form => {
    form.noValidate = true;
    const status = form.querySelector('[data-form-status]');
    if (status && !status.hasAttribute('role') && !status.hasAttribute('aria-live')) status.setAttribute('role', 'status');
    const say = text => { if (status) status.textContent = text || ''; };
    const controls = [...form.elements].filter(el => el.matches('input, select, textarea') && !/^(hidden|submit|button|reset|image)$/.test(el.type));
    // the radios of one name are one field: one reason, one in the count, and any of them clears it
    const groupOf = el => el.type === 'radio' && el.name ? controls.filter(r => r.type === 'radio' && r.name === el.name) : [el];
    const fields = controls.filter(el => groupOf(el)[0] === el);
    const invalid = el => el.getAttribute('aria-invalid') === 'true';
    const errOf = el => {
      const group = groupOf(el);
      const idsOf = r => (r.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      let err = group.flatMap(idsOf).map(id => document.getElementById(id)).find(e => e && e.classList.contains('field__error'));
      if (!err) {
        err = document.createElement('p');
        err.className = 'field__error'; err.hidden = true;
        err.id = `${el.id || el.name || 'field'}-err-${Math.random().toString(36).slice(2, 7)}`;
        // a fieldset that holds only this group takes its reason; else it stands beside the control
        const set = group.length > 1 && el.closest('fieldset');
        const own = set && [...set.elements].every(r => group.includes(r)) ? set : el.parentElement;
        (el.closest('.field') || own).append(err);
      }
      for (const r of group) if (!idsOf(r).includes(err.id)) r.setAttribute('aria-describedby', [...idsOf(r), err.id].join(' '));
      // the written reason is kept once, the first time; an empty one stays empty, so a later failure shows the
      // browser's message of that moment, never the one an earlier failure left in the line
      if (!('text' in err.dataset)) err.dataset.text = err.textContent.trim();
      return err;
    };
    const check = el => {
      const group = groupOf(el), bad = group.filter(r => !r.checkValidity());
      const err = errOf(el);
      for (const r of group) if (bad.includes(r)) r.setAttribute('aria-invalid', 'true'); else r.removeAttribute('aria-invalid');
      if (!bad.length) { err.hidden = true; return true; }
      err.textContent = err.dataset.text || group.map(r => r.dataset.error).find(Boolean) || bad[0].validationMessage;
      err.hidden = false;
      return false;
    };
    controls.forEach(el => el.addEventListener(el.matches('select') ? 'change' : 'input', () => { if (groupOf(el).some(invalid)) check(el); }));
    form.addEventListener('submit', async e => {
      if (form.getAttribute('aria-busy') === 'true') { e.preventDefault(); return; }
      const bad = fields.filter(el => !check(el));
      if (bad.length) {
        e.preventDefault();
        say(form.dataset.fix ? form.dataset.fix.replace('{n}', bad.length) : bad.length === 1 ? '1 field to fix.' : `${bad.length} fields to fix.`);
        groupOf(bad[0]).find(invalid).focus();
        return;
      }
      say('');
      const endpoint = (form.dataset.endpoint || '').trim();
      if (!/^https?:\/\//.test(endpoint) && !endpoint.startsWith('/')) return;
      e.preventDefault();
      const button = form.querySelector('[type="submit"]');
      form.setAttribute('aria-busy','true');
      const wait = setTimeout(() => say(form.dataset.sending || 'Sending'), 300);
      if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        clearTimeout(wait); form.reset(); say(form.dataset.sent || 'Sent.');
      } catch {
        clearTimeout(wait); say(form.dataset.failed || 'Not sent: the connection failed. Your words are still here; try again.');
      } finally {
        form.removeAttribute('aria-busy');
        if (button) { button.disabled = false; button.removeAttribute('aria-busy'); }
      }
    });
  });
}
