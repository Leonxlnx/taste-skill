# Specimen book

Open a volume at its last spread, then return to the same shelf position. Keep the collection small because all pages stay in the DOM.

Load `specimenbook.css`. Pair each shelf button with a reader article in the same order. Make them direct children of their containers. Each article needs at least one spread with two page elements, left first.

```html
<div data-wb-specimenbook>
  <div data-stage>
    <div data-shelf>
      <button type="button" data-face aria-label="Tides">
        <span data-cover>Tides</span>
      </button>
    </div>
    <div data-reader hidden>
      <article data-book aria-label="Tides" hidden>
        <div data-spread><div>Low water</div><div>High water</div></div>
      </article>
    </div>
  </div>
  <nav data-index aria-label="Shelf">
    <button type="button" data-open>Open <span data-name></span></button>
  </nav>
  <nav data-tools aria-label="Reader" hidden>
    <button type="button" data-back>Back to shelf</button>
    <button type="button" data-prev>Previous</button>
    <output data-count></output>
    <button type="button" data-next>Next</button>
    <button type="button" data-fit aria-pressed="false">Fit both pages</button>
  </nav>
</div>
```

Give covers and pages opaque backgrounds. Keep controls out of the cover. For a spine view, remove `data-face` and add spine artwork beside `data-cover`. Adjust `--wb-height` and the numeric width-to-height ratios `--wb-page` and `--wb-spine`. Optional buttons `data-earlier` and `data-later` browse the shelf. `data-fit` is optional on narrow screens.

Import `mount` from `./specimenbook.mjs` and call `const dispose = mount(root, { initial: 0 })`. The initial volume and the spread index in `format(index, total)` are zero-based. The optional formatter receives the spread count as `total`. Left and Right move through books or pages. Escape returns to the shelf. Call `dispose()` on unmount to clear reading positions.
