# Atlas

Use Atlas for overlapping star charts at a single epoch. It shows where a figure sits in a wider field. It does not predict the view from a place or date.

Link `atlas.css` and pass an empty element as `root`. Use degrees for every field, in the order `[right ascension, declination, angular radius]`. Use nearby fields within 60° of the equator and keep right ascension continuous across zero.

```js
import { mount } from './atlas.mjs'

const dispose = mount(root, {
  field: [15, 5, 25],
  plates: [{
    title: 'Pair', edition: 'Study 1', note: 'East is on the left.',
    description: 'Two stars joined by a line rising to the left.',
    field: [15, 5, 8], caption: [15, 9],
    stars: [[12, 4, 2, 'A', 24, 0], [18, 6, 3]],
    lines: [[0, 1]]
  }]
})
```

Use `[RA, Dec, visual magnitude]` for stars. Append a label and both offsets in the 936-unit square for named stars. Each line connects two or more zero-based star indices. The caption position uses sky coordinates. Supply optional `sky` stars without labels, a `source` credit and a zero-based `initial` plate index, defaulting to 0.

The canvas inherits type and color. Set `--atlas-paper` for the sky and `--atlas-gold` for rays. The rim measures position angle east of north. German controls follow `lang` on the options or nearest ancestor. Other languages use English.

Activate the chart to change scale. Left and Right cycle plates. Escape returns to detail. Call `dispose()` on removal to disconnect observers and remove the chart.
