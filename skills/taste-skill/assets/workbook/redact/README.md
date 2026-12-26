# Redact

Use this for short, authored notes where an editor knows which details might need replacing. It cannot detect sensitive information, remove repeated mentions automatically or sanitize images, attachments or an existing file. The editor still holds the original in memory. Share only the downloaded text after reviewing it.

Load `redact.css` and give a dedicated container the `data-wb-redact` attribute. Put one article inside. Add `data-copy` to each separate, non-nested heading, date or paragraph to export. Use only text and direct marks in editable paragraphs.

```html
<main data-wb-redact>
  <article>
    <p data-copy>Notes from <mark data-public="the ridge">Kite Ridge</mark>.</p>
  </article>
</main>
```

Import `mount` from `./redact.mjs`. Call `const dispose = mount(container)`. Set `{ motion: false }` as the second argument to skip the sequence. System reduced motion also works. Call `dispose()` on unmount. It cancels motion, revokes the Blob URL and restores the original children. Repeated cleanup is safe.

Marked phrases start selected unless given `data-keep`. Press a phrase to toggle it. Redacting replaces each selection with its public wording. Unselected text stays verbatim. Each exported block is separated by a blank line. The fictional journal illustration is decorative and excluded. No tracking or network requests are built in.
