# Passage

Save short, numbered quotations from a reading column. Returning from a note centers the quotation and focuses its save button. Use predetermined excerpts with a single text node in each `mark`.

Load `passage.css` and set a height on the root. Repeat the citation for each excerpt, with a unique number. Keep the note template and the empty list inside the root.

```html
<div data-wb-passage style="height: 32rem">
  <div data-reader>
    <article>
      <p data-citation>
        <mark>The fog lifted at noon.</mark>
        <button type="button" data-save aria-pressed="false">
          <span data-action>Save</span> <span data-number>1</span>
        </button>
      </p>
    </article>
    <aside>
      <h2>Notes <span data-count></span>
        <button type="button" data-toggle aria-expanded="false"
                aria-controls="saved-notes" aria-label="Toggle notes">Show or hide</button>
      </h2>
      <div id="saved-notes" data-stack>
        <p data-empty>No saved notes.</p>
        <ol data-list></ol>
      </div>
    </aside>
  </div>
  <template data-note>
    <li>
      <span data-number></span><blockquote></blockquote>
      <button type="button" data-return>Return to passage</button>
      <button type="button" data-remove>Remove note</button>
    </li>
  </template>
</div>
```

Import `mount` from `./passage.mjs` and call `const dispose = mount(root, { onChange })`. Set `aria-pressed="true"` on saved citations before mounting. After each change, `onChange(numbers)` receives the saved number strings in article order. Store them in the app to restore the list later.

Override `save` and `saved` to translate the button labels. Set `--passage-ink` and `--passage-paper` for the moving text. Call `dispose()` before replacing the markup to stop motion, remove generated notes and detach listeners.
