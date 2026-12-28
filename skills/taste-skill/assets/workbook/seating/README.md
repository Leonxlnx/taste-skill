# Seating

Show the shape of a small auditorium while people compare prices and choose seats. A moving cone links each position to the stage. It shows orientation only. It cannot predict obstructions or replace surveyed venue geometry.

Link `seating.css` and provide `<div id="hall"></div><output id="quote"></output>`.

```js
import { mount } from './seating.mjs'

const quote = document.querySelector('#quote')
const formatPrice = pence => '£' + (pence / 100).toFixed(2)
const dispose = mount(document.querySelector('#hall'), {
  rows: [
    { label: 'A', seats: '.#..', price: 3600 },
    { label: 'B', seats: 'W. .. .W', price: 2400 }
  ],
  formatPrice,
  initial: ['A3'],
  onChange({ seats, total }) {
    quote.textContent = seats.length + ' selected · ' + formatPrice(total)
  }
})
```

Rows run from front to back. Use a unique letter per row. A dot marks an available seat, `#` a taken seat, `W` a wheelchair space and a space an aisle. Numbering skips aisles. Keep rows to ten positions including aisles and use short price labels.

The callback receives a fresh array of `{ id, price, wheelchair }` and a numeric sum on mount and after changes. Keep prices in integer units. Use `stage` and `label` to name the stage and seat group. Set `--wb-seating-paper` to your background and `--wb-seating-selected` to a contrasting accent.

Arrow keys move between available seats. Space toggles a choice. Call `dispose.clear()` to empty the selection and publish the new total. Return `dispose` from a React effect or call it on unmount. Selection stays local. A separate service must confirm inventory.
