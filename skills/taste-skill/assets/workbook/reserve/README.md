# Reserve

Use this calendar for one room with a fixed season and known nightly rates. Hovering over a checkout or reaching it with the arrow keys previews the price of the highlighted nights. A closed night can still be a checkout morning. A new selection starts with another arrival.

Prices are calculated locally. Use a booking service for live inventory, checkout taxes or confirmed reservations.

Load `reserve.css` and provide an empty container.

```html
<div id="dates"></div>
<output id="quote"></output>
<script type="module">
  import { mount } from './reserve.mjs'
  const quote = document.querySelector('#quote')
  const dispose = mount(document.querySelector('#dates'), {
    first: '2027-06-01',
    rates: [148, 148, 176, null, 148, 148],
    minimum: 2,
    value: ['2027-06-01', '2027-06-03'],
    onChange({ checkIn, checkOut, preview, nights, total }) {
      quote.textContent = checkOut && !preview ? nights + ' nights · €' + total : ''
    }
  })
</script>
```

Supply consecutive whole currency amounts starting on `first`. Use `null` for closed nights. The default currency is EUR. Set `minimum` to a positive integer or one integer per arrival. All dates use YYYY-MM-DD. Omit `value` to start empty. The callback also runs on mount and during previews. Without a checkout it reports `nights: 0` and `total: null`. Use a completed range only when `checkOut` is set and `preview` is false. Labels are in English.

Set `--reserve-fill`, `--reserve-edge` and `--reserve-paper` on the parent. Call `dispose()` before remounting or return it from a React effect.
