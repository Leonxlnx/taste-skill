# Interval

Use this for a short series of evenly spaced, nonnegative totals. The demo uses all 144 monthly observations in the AirPassengers series, originally reported in thousands. The vertical scale stays fixed so the peaks remain comparable when the selected months spread out. Irregular dates, negative observations and very dense signals need a different plot.

Link `interval.css` and provide an element with enough height for the plot.

```html
<div id="weekly"></div>
<script type="module">
  import { mount } from './interval.mjs'
  const points = [18, 12, 24, 9].map((value, i) => ({
    label: 'Week ' + (i + 1), value
  }))
  const dispose = mount(document.querySelector('#weekly'), {
    points, start: 1, end: 3, marker: 2, ticks: [0, 12, 24]
  })
</script>
```

Indices are inclusive and zero-based. Select at least two observations. Omit the indices to start with the whole series and its midpoint. Optional `format(value)`, `scale(value)`, `tick(point, step)` and ascending `strides` control exact values, short numbers and horizontal labels. Keep labels short. Supply `labels` for start, end, marker, low, high, expand and back.

Drag across bars to select, or move either grip. Tap a bar to mark it. Tapping outside extends the range. Low and High jump to the earliest matching observation. Sliders accept arrows, Page Up, Page Down, Home and End.

Call `dispose()` on teardown or return it from a React effect. Repeated cleanup is safe.
