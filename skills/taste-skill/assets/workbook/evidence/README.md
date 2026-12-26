# Evidence

Use this reader when someone needs to check a number or a phrase against a short, available source. The chosen words stay in view as their surrounding paragraph changes. A highlight opens across the supporting passage. Return or Escape takes focus back to the original citation.

For a long report with separate pages, link directly to the passage in its native reader. Here the summary and source share the height of the taller article. The quay proposal and its field notes are an original fictional example.

Load `evidence.css`. Use a `data-wb-evidence` container with two direct children.

```html
<article data-summary id="brief">
  <a href="#count"><span data-phrase>six seats</span><sup>1</sup></a>
</article>
<article data-source>
  <mark id="count" tabindex="-1">We counted <span data-phrase>six seats</span>.</mark>
  <a data-return href="#brief">Back to proposal</a>
</article>
```

Use unique anchor IDs. Keep paired phrases identical, short and in the same type style. Wrapped phrases open immediately. The links also work without JavaScript.

Opening a URL ending in `#count` reveals that passage immediately. On a standalone page, following a citation or returning to the summary updates the URL so Back and Forward revisit each view. In an embedded preview the reader keeps clicks local and leaves the host’s history alone. A language switch can reuse the same IDs to reopen the current URL without moving focus away from the language control.

Import `mount` from `./evidence.mjs`. Call `const cleanup = mount(root, { duration: 540 })` with milliseconds, or omit the options. Set `--evidence-ink` and `--evidence-wash` on the container to match your palette.

Call `cleanup()` before replacing content. In React, return it from the effect. Cleanup is safe to repeat and restores both articles.
