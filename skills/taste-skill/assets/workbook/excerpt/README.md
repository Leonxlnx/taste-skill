# Excerpt

Use Excerpt when several claims depend on different passages in one long source. A reader can inspect the evidence without losing their place. Use ordinary links for separate documents. This component expects selectable HTML text in a vertical scrolling region. It cannot locate words in scans or virtualized pages.

The demo illustrates a fictional printmaker’s journal. The linocut, figures and first-person account were written for this example.

Load `excerpt.css`. Put `data-wb-excerpt` on a wrapper containing these elements.

- Give each native button `type="button"`, `data-excerpt-cite` and an `aria-controls` value matching an inline passage’s unique ID.
- Give the reading pane `data-excerpt-reader`, an accessible name, a bounded height and `tabindex="0"`. Put the article inside.
- Optionally add an empty `data-excerpt-status` element with `role="status"` for spoken quotations.

Import `mount` from `excerpt.mjs`. Call `mount(root, { align: 0.38 })` after rendering. Alignment ranges from 0 at the top to 1 at the bottom. Set `--excerpt-stroke` to a light, contrasting ink.

Select the same citation again or press Escape to return. Switching citations keeps the original bookmark. Scrolling by hand starts a new reading position. Reduced motion skips the animated travel and sweep.

Call the returned cleanup before replacing the content. Repeated cleanup is safe. Nothing is collected or sent.
