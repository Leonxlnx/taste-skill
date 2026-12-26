# Retry

Use this form when each record can commit independently. A page editor can keep two confirmed assignments and repair a single conflict. Use a transaction for changes that must succeed together, such as exchanging two occupied pages.

Load `retry.css` and import `mount` from `retry.mjs`. Copy the form in `demo.html`. Each unique `data-entry` needs one labeled text input, a status span and a `data-fix` region containing the error text and optional suggestion button. Keep the shared counter, meter and submit button. The interface text is German.

Call `const dispose = mount(form, { save })`. The async adapter receives `{ id, value, signal }` for each outstanding row. Return `{ ok: true }` only after a confirmed write. For a conflict return `{ invalid: true, message, suggestion: { value, label } }`. Omit the suggestion if needed. Throw or return `{ message }` for a retryable failure. Make remote writes idempotent in case a response goes missing.

Confirmed fields stay read-only. Focus moves to the conflict only if the editor stayed at the submitting control. Call `dispose()` on unmount to abort outstanding work and remove listeners. Repeated cleanup is safe. Remounting starts a fresh batch.

The demo assigns pages locally in memory. Reloading clears both assignments and history.
