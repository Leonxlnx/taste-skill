# Sorting a cost sheet

Sort a fixed table of costs in one currency. A pin follows its row through each sort. Filtering out the row keeps the pin but excludes its cost from totals and the CSV. Preview bars use the largest cost in the full sheet.

Link `sorting.css` and render at least one row. Repeat the row and filter buttons for your records and statuses. Use `data-filter=""` for all records.

```html
<div data-wb-sorting>
  <button type="button" data-filter="" aria-pressed="true">All</button>
  <button type="button" data-filter="paid">Paid</button>
  <button type="button" data-restore>Reset</button>
  <table>
    <thead><tr>
      <th aria-sort="ascending"><button type="button" data-sort="time">Time</button></th>
      <th><button type="button" data-sort="item">Item</button></th>
      <th><button type="button" data-sort="cost">Cost</button></th>
      <th>Pin</th>
    </tr></thead>
    <tbody data-records>
      <tr data-cents="350" data-status="paid">
        <td><time datetime="09:10">09:10</time></td>
        <td data-item>Paper</td><td>£3.50</td>
        <td><button type="button" data-pin aria-pressed="true">Pin paper</button></td>
      </tr>
    </tbody>
  </table>
  <output data-count></output> <output data-total></output>
  <span data-pinned></span> <span data-position></span>
  <ol data-preview></ol>
  <button type="button" data-copy>Copy CSV</button>
  <span data-message role="status"></span>
  <textarea data-csv readonly hidden aria-label="CSV"></textarea>
</div>
```

```js
import { mount } from './sorting.mjs'
const root = document.querySelector('[data-wb-sorting]')
const dispose = mount(root, { locale: 'en-GB', currency: 'GBP', duration: 500 })
```

The options shown are defaults. Duration is in milliseconds. Use nonnegative integer cents, two decimal places and 24-hour times. Match the initial order to `aria-sort` and set `aria-pressed` on the initial pin and filter. Reset restores all three. Add `data-sort="status"` for a status column or `data-subtotal="paid"` for a filtered subtotal.

Copy CSV includes the visible rows in order and marks the pin. If clipboard access fails, the text area opens with the CSV selected. Reduced motion skips animation. Call `dispose()` before replacing rows or on unmount.
