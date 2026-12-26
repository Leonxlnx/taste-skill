# Sorting a cost sheet

Use this for one day of itemised costs. A pinned row stays easy to follow as you sort. Filtering it out keeps the pin but removes its amount and row from the export. Reset brings back the original selection, filter and order. The bars use the largest cost in the full sheet as their scale.

Choose another approach for virtualised tables, multiple currencies or records that stream in during use.

## Markup

Copy the `[data-wb-sorting]` structure from `demo.html` and link `sorting.css`. Keep the hooks on the controls, outputs, empty preview list and read-only CSV field. Give the table at least one row. Each needs a nonnegative integer `data-cents`, a `data-status` matching a filter, a 24-hour `time[datetime]`, a `[data-item]` name and a `[data-pin]` button. Use `aria-pressed` for the initial pin and filter. Keep the starting order consistent with `aria-sort`.

## Mount

```js
import { mount } from './sorting.mjs'
const dispose = mount(root, { locale: 'en-GB', currency: 'GBP', duration: 500 })
```

These defaults assume two decimal places. Duration is in milliseconds. Reduced motion takes effect immediately. Copy CSV uses the visible order and marks the pinned record. If clipboard access fails, the selected text is available for manual copying.

Call `dispose()` before replacing rows or return it from a React effect. Repeated cleanup is safe.
