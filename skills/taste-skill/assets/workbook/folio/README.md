# Folio

Expand a project from a scrolling portfolio index and return to the same entry. Load `folio.css` and repeat the slot for each project.

```html
<section data-wb-folio>
  <div data-index>
    <div data-slot>
      <article data-scene>
        <img data-art src="cover.jpg" alt="Cover with three concentric rings">
        <h2 data-heading>Orbit</h2>
        <button type="button" data-open aria-label="Open Orbit"></button>
        <button type="button" data-close hidden>Back to projects</button>
        <div data-copy hidden><p>Cover design for the spring issue.</p></div>
      </article>
    </div>
  </div>
</section>
```

Give each slot a stable height and exactly one opaque scene. Opening moves that scene to the root. Style the expanded layout with `[data-wb-folio] > [data-scene]`. Position the art and controls so they leave room for the heading and text. Keep both buttons out of flow and reserve transforms on the art and heading for Folio.

```js
import { mount } from './folio.mjs'
const dispose = mount(document.querySelector('[data-wb-folio]'), { duration: 760 })
```

Duration defaults to 760 ms. Zero or reduced motion skips animation. Escape and the close button return to the index with its scroll position and keyboard focus preserved. The module leaves the URL unchanged.

Call `dispose()` before replacing children. It cancels motion, restores the scene to its slot and removes listeners.
