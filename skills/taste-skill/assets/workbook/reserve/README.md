# Reserve

Use this calendar for one room with a fixed season and known nightly rates. Hovering over a checkout or reaching it with the arrow keys previews the price of the highlighted nights. A closed night can still be a checkout morning. A new selection starts with another arrival.

Use a separate booking service for live inventory, taxes calculated at checkout or a confirmed reservation. The demo only saves a tentative calendar event. All calculations run locally.

Load `reserve.css` and provide an empty container.

```html
<div id="dates"></div>
<script type="module">
  import { mount } from './reserve.mjs'
  const dispose = mount(document.querySelector('#dates'), {
    first: '2027-06-01',
    rates: [148, 148, 176, null, 148, 148],
    minimum: 2,
    value: ['2027-06-01', '2027-06-03'],
    onChange({ checkIn, checkOut, preview, nights, total }) {
      // Enable saving when checkOut is set and preview is false.
    }
  })
</script>
```

Supply consecutive whole currency amounts starting on `first`. Use `null` for closed nights. The default currency is EUR. Set `minimum` to a positive integer or one integer per arrival. All dates use YYYY-MM-DD. Omit `value` to start empty. The callback also runs on mount and during previews. Labels are in English.

Set `--reserve-fill`, `--reserve-edge` and `--reserve-paper` on the parent. Call `dispose()` before remounting or return it from a React effect.
