# Evidence

Link a summary to a short source that fits in the same reading area. The two articles share the height of the taller one. Load `evidence.css` and keep both as direct children of the root.

```html
<section data-wb-evidence>
  <article data-summary id="brief">
    <a href="#count"><span data-phrase>six seats</span><sup>1</sup></a>
  </article>
  <article data-source>
    <mark id="count" tabindex="-1">We counted <span data-phrase>six seats</span>.</mark>
    <a data-return href="#brief">Back to summary</a>
  </article>
</section>
```

Use unique IDs and identical short phrases in the same type style. Wrapped phrases open immediately. The fragment links work without JavaScript.

```js
import { mount } from './evidence.mjs'
const dispose = mount(document.querySelector('[data-wb-evidence]'), { duration: 540 })
```

Duration defaults to 540 ms. Zero skips motion. Use `--evidence-ink` and `--evidence-wash` for the text and highlight.

Opening `#count` shows the passage immediately. The return link or Escape restores focus to the citation. On a top-level page, navigation updates the fragment so Back and Forward revisit each view. In an iframe, clicks stay local. Keep IDs stable across translations to restore the passage on remount without taking focus from a language control outside the reader.

Call `dispose()` before replacing content. It ends any transition and re-enables both articles.
