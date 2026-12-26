# Programme

A native disclosure grid for a short lineup. Each choice keeps its place while the title and artwork move into the full programme area. Escape or the same summary brings the lineup back. Use an ordinary list for a long timetable or side-by-side comparison.

Link `programme.css`. Repeat the wrapper inside the grid for each show.

```html
<div data-wb-programme>
  <div>
    <details>
      <summary><span data-wb-travel>Tilt</span></summary>
      <div data-wb-facts>
        <p>18:00 at The Baths</p>
        <button type="button" data-wb-back>All shows</button>
      </div>
    </details>
  </div>
</div>
```

```js
import { mount } from './programme.mjs'
const cleanup = mount(root, { duration: 480, onChange: show => {} })
```

Pass the grid element as `root`. The duration in milliseconds controls shared elements. The optional callback receives the open details element or `null`. Return `cleanup` from a React effect or call it before replacing the lineup. It restores native disclosure states.

Set `--wb-columns` and `--wb-cell` for column count and minimum row height. Keep wrappers unpositioned. Mark separate, untransformed inline-block or block elements with `data-wb-travel`. Tall details scroll inside the grid.

The fictional Bristol festival, illustrations, two-slot pricing and downloadable plan belong to the demo. Choices last until reload. No data leaves the page.
