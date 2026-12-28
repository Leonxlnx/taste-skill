# Timetable

Compare boat departures to see which cogwheel train you can catch. The three widths between station marks represent sailing time, transfer time and the climb. With the times below, the 09:12 boat cuts 35 minutes off the wait at the pier compared with the 08:37 boat. Both reach Rigi Kulm at 10:47. The times are illustrative.

Use this for two scheduled legs with one transfer and a short list of departures. Overnight trips, live delays, multiple transfer stations and open-ended searches need a different planner.

Load `timetable.css` and provide an empty `<div id="trips"></div>`.

```js
import { mount } from './timetable.mjs'
const dispose = mount(document.querySelector('#trips'), {
  stops: ['Luzern', 'Vitznau', 'Rigi Kulm'],
  inbound: [['08:37', '09:31'], ['09:12', '10:06']],
  outbound: [['10:15', '10:47']],
  minimum: 5,
  initial: 0,
  note: 'Musterfahrplan'
})
```

Pass local departure and arrival pairs in 24-hour `HH:MM` format. Each boat matches the first train allowing at least `minimum` whole minutes for the transfer. The default is five. Boats without connections drop out. Supply two to eight matched trips. `initial` indexes the sorted results from zero.

The controls use German. Keep station names short. Optional `ship` and `train` elements are cloned for illustration. Set `--tt-water`, `--tt-wait`, `--tt-rail`, `--tt-paper` and `--tt-selection` on an ancestor for your palette. Check text contrast and label spacing when changing routes.

Return `dispose` from a React effect or call it yourself to remove the board and handlers. Repeated cleanup is safe.
