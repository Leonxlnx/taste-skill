# Route

Move between chapters while keeping a separate scroll position for each until unmount. Load `route.css`. Give the root and every article unique, URL-safe IDs.

```html
<section data-wb-route id="contents">
  <div data-route-stage>
    <header>
      <button type="button" data-route-back hidden>Contents</button>
    </header>
    <nav data-route-index aria-label="Chapters">
      <a href="#arrival"><span data-route-name>Arrival</span></a>
    </nav>
    <article data-route-page id="arrival">
      <h2 data-route-name id="arrival-title">Arrival</h2>
      <div data-route-copy role="region" aria-labelledby="arrival-title" tabindex="0">
        <p>We reached the harbor at dawn.</p>
      </div>
    </article>
  </div>
</section>
```

Add one index link and matching article per chapter. Mark the link title and heading with `data-route-name` and match their typefaces. Give each scrollable body an accessible name and keyboard focus. Optional `data-route-art` and `data-route-key` elements belong inside links. Keep accessible names when shortening links to numbers. Use `data-route-title` for an optional index title.

Import `mount` from `./route.mjs` and call `const dispose = mount(document.querySelector('#contents'))`. Pass `{ history: true }` as the second argument to support direct links and browser history when the reader owns page fragments. Escape or the back button returns to the index and focuses the chapter link.

Set `--route-height`, `--route-min`, `--route-gap` and `--route-rail` for the stage and index. Allow enough space for every chapter link. Call `dispose()` before replacing content to restore visibility and link state.
