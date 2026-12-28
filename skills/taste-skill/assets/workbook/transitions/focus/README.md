# Open a cropped image into its own story

Use this when the rest of the picture answers a question about the crop. Chéret’s portraits open out across the wall, then draw back into complete posters. The surrounding type, umbrella and lamp give each face a different context.

## Add to an existing page

Keep `carry-detail.mjs`, `geometry.mjs` and `carry-detail.css` together. TypeScript users can add `carry-detail.d.mts`. Each card has one real image, an ordinary trigger and a hidden disclosure. Put the cards directly inside the host, with optional index content marked `data-carry-index`. Use a unique ID per disclosure.

```html
<link rel="stylesheet" href="./carry-detail.css">
<section data-carry-detail class="works">
  <h2 data-carry-index>Prints</h2>
  <article data-carry-item>
    <button type="button" data-carry-open aria-label="Saxoléine"
            aria-controls="lamp" aria-expanded="false">
      <span data-carry-frame>
        <img src="./saxoleine.jpg" alt="A woman reaching for a lamp"
             width="1280" height="1744" style="object-position:26% 18%">
      </span>
      <span data-carry-caption>Saxoléine, 1895</span>
    </button>
    <div data-carry-body id="lamp" hidden>
      <button type="button" data-carry-back data-carry-reveal>All prints</button>
      <h3 data-carry-reveal>Saxoléine</h3>
      <p data-carry-reveal>Find the lamp behind her sleeve.</p>
    </div>
  </article>
</section>
<style>
  .works [data-carry-open] { display: block; width: 100%; padding: 0; border: 0 }
  .works [data-carry-item]:not([data-carry-current]) [data-carry-frame] { height: 15rem }
  .works [data-carry-current] { display: grid; gap: 2rem }
  .works [data-carry-current] [data-carry-open] { max-width: 24rem }
  @media (min-width: 48rem) {
    .works [data-carry-current] { grid-template-columns: 24rem 1fr; align-items: center }
  }
</style>
<script type="module">
  import { mount } from './carry-detail.mjs'
  const dispose = mount(document.querySelector('.works'))
  // Call dispose() before replacing the cards or removing the host.
</script>
```

In React, import `carry-detail.css`. Call `useLayoutEffect(() => mount(ref.current!), [])` on a stable host. Supply your own picture and intrinsic dimensions.

## Integration notes

- Style the open arrangement with `[data-carry-active]` on the host and `[data-carry-current]` on the chosen card. Reserve a height or aspect ratio on the collapsed frame. Let the expanded image take its natural height.
- The source supports `object-fit: cover`, two percentage values for `object-position`, and uniform zoom that fills the frame. Place borders, masks and effects outside the measured image. Keep the host, cards and open button free of transforms and clipping. Rotated art, nested scrollers and route changes need a different approach.
- Use `data-carry-reveal` on separate blocks to give them individual entrances. With none marked, the body enters as one block. Leave host layout and document scrolling in normal flow.
- The default trip takes 960 ms. Use `mount(root, { duration: 720 })` to shorten it. Zero duration, reduced motion, unavailable geometry or an unloaded image give an immediate layout change. Resize settles a running move. A second press or Escape can reverse it in place.
- The helper owns the disclosure attributes while mounted. It never creates or reparents images, locks page scrolling or intercepts unrelated keys. Keep the cards mounted and use one instance per host.

## Checks

Press Enter on a print, then Escape before it lands. Reopen, resize and use All prints. Check that the trigger regains focus and the original crop returns. Repeat by touch and with reduced motion. The picture should keep its proportions at every step.
