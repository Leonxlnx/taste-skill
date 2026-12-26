# Passage

Use Passage for an essay or research reader with short, numbered excerpts. Each saved quote follows the line breaks of the reading list. Returning from the list focuses the original citation. Long selections, rich text and arbitrary user selections need a different approach.

Load `passage.css`. Follow the structure in `demo.html` inside a `[data-wb-passage]` root with a defined height. Each `[data-citation]` contains one plain text `mark` and a `[data-save]` button with a unique `[data-number]` and a `[data-action]` label. Set `aria-pressed` for the initial selection. Keep the list, count, disclosure, empty state and `template[data-note]` inside the root.

Call `const dispose = mount(root, { onChange })`. The optional callback receives an array of saved number strings in article order after each change. The demo keeps the selection in memory. Use the callback to store it elsewhere. Translate the toggle labels with the `save` and `saved` options. Match the flight colors to your page with `--passage-ink` and `--passage-paper`.

Call `dispose()` before replacing the markup. It removes generated notes and listeners and stops active motion. In React, return the cleanup function from your effect.
