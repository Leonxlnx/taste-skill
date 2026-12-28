# Retry

Save independent records together and retry only outstanding rows. Use a transaction for changes that must succeed together. The built-in status and submit labels are in German and refer to pages.

Load `retry.css`. Repeat the entry for each record with a unique `data-entry` value and error span ID. Keep the inner wrapper in `data-fix`. Its suggestion button is optional.

```html
<form data-wb-retry lang="de">
  <div data-entry="cover">
    <label>Seite <input type="text" value="1"></label>
    <span data-copy>Titel</span>
    <span data-status></span>
    <div data-fix inert>
      <div>
        <span id="cover-error"></span>
        <button type="button" hidden></button>
      </div>
    </div>
  </div>
  <div data-controls>
    <div>
      <span data-count role="status"></span>
      <div data-meter aria-hidden="true"></div>
    </div>
    <button type="submit" data-save>Speichern</button>
  </div>
</form>
```

Import `mount` from `./retry.mjs` and call `const dispose = mount(form, { save })`. The module calls `save({ id, value, signal })` concurrently for outstanding rows. Return a result or a promise for one.

- Return `{ ok: true }` after a confirmed write. Saved fields stay read-only.
- Return `{ invalid: true, message, suggestion: { value, label } }` for a conflict. The suggestion is optional. Correct invalid fields before resubmitting.
- Throw or return `{ message }` for a retryable failure. Make remote writes idempotent in case a response goes missing.

Focus moves to a conflict if it stayed on the submitting control. Pass `signal` to the request and call `dispose()` on unmount to abort pending work and remove listeners. Remounting starts a fresh batch.
