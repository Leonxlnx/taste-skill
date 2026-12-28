# Programme

Expand one event across a short lineup while keeping its original cell in place. Load `programme.css` and repeat the inner wrapper once per event. Leave these wrappers unpositioned so the open event fills the grid.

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
const root = document.querySelector('[data-wb-programme]')
const dispose = mount(root, { duration: 480, onChange(show) {} })
```

Set `--wb-columns` for the column count and `--wb-cell` for the minimum row height. Defaults are 2 columns and 10rem. Mark individual headings or images with `data-wb-travel`. Use untransformed block or inline-block elements that have measurable sizes in both states. The default travel duration is 480 ms.

The grid starts closed. Open details scroll inside it. Escape, the same summary or the back button returns focus to the summary and restores the lineup. The optional callback receives the open `details` element or `null` after a toggle.

Call `dispose()` before replacing the lineup. It cancels motion and restores each element’s original open and inert states.
