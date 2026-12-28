# Spread

Fill a small box with repeated products of the same shape. Each press fills the first open slot. Removing an item leaves its slot open and Undo restores that exact slot. Review becomes available when the box is full.

Load `spread.css`. Give each product button a unique name, an integer price in cents and noninteractive artwork without IDs. The module clones `data-wrap` into the box. Set `--spread-ratio` on the root to match the artwork.

```html
<div data-wb-spread style="--spread-ratio: 2 / 3">
  <div data-building>
    <button type="button" data-item="Mint" data-cents="350">
      <span data-wrap aria-hidden="true">◆</span>
      Mint <span data-price></span>
    </button>
    <button type="button" data-undo>Undo</button>
    <button type="button" data-review>Review</button>
  </div>
  <ol data-box></ol>
  <output data-count></output> <output data-total></output>
  <div data-receipt>
    <ul data-lines></ul>
    <button type="button" data-edit>Edit</button>
  </div>
  <span data-status role="status"></span>
</div>
```

Keep the box outside the editing and receipt groups so it stays visible. Import `mount` from `./spread.mjs` and call `const dispose = mount(root, options)`. The defaults are `capacity: 3`, `locale: 'en-US'` and `currency: 'USD'`. Use a positive integer capacity and a two-decimal currency.

The optional `onReview(names, totalCents)` receives product names in slot order, including duplicates. Handle storage, submission and stock checks in the app. Call `dispose()` before replacing the markup or on unmount.
