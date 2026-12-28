# Imprint

Use one button to show a wordmark, preview a menu action on hover or focus, and close a short navigation panel. Keep a separate home link when visitors expect the brand to lead home.

Link `imprint.css`. Place the panel immediately after its button and match `aria-controls` to a unique panel ID. The links remain visible without JavaScript.

```html
<header data-wb-imprint>
  <button type="button" data-imprint-trigger aria-label="Motif index"
    aria-expanded="false" aria-controls="tiles" data-imprint-close="Close Motif index">
    <span class="imprint-words" aria-hidden="true">
      <span>MOTIF</span><span>INDEX</span><span>CLOSE</span>
    </span>
    <span class="imprint-mark" aria-hidden="true"><i></i><i></i><i></i></span>
  </button>
  <nav id="tiles" data-imprint-panel aria-label="Tiles">
    <a href="#arco">Arco</a>
  </nav>
</header>
```

Keep the three words similar in width. Plain text splits into graphemes where supported. For custom lettering, supply one inline SVG per glyph. Set the type, spacing, panel position and background in the application. A closed panel still occupies space. Use absolute positioning for an overlay.

Import `mount` from `./imprint.mjs`. Call `const dispose = mount(header, { onChange(open) {} })` after rendering. The initial state follows `aria-expanded`. The optional callback runs when that state changes.

Escape and ordinary link activation close the panel and return focus to the button. Clicking or moving focus outside also closes it. Call `dispose()` to restore the original lettering, panel state and labels.
