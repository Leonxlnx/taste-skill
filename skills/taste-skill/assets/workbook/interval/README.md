# Interval

Compare a range of evenly spaced observations on a fixed vertical scale. Supply at least two points with short, nonempty labels and finite, nonnegative values. The chart gives each point the same width, so it suits weekly totals or monthly counts. Use a different plot for irregular dates, negative values or very dense signals.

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

Indices are inclusive and zero-based. Keep `start < end` and the marker inside the range. The defaults select the full series and its midpoint rounded down.

Use nonnegative `ticks` for the vertical axis. The highest tick or observation sets the ceiling, with a fallback of 1 for an all-zero scale. `format(value)` controls exact values and `scale(value)` formats short numbers. Use `tick(point, step)` for horizontal labels and ascending positive integers for `strides`. The `labels` object accepts `start`, `end`, `marker`, `low`, `high`, `expand` and `back`.

Drag across bars to select, or move either grip. Tap a bar to mark it. Tapping outside extends the range. Low and High jump to the earliest matching observation. Sliders accept arrows, Page Up, Page Down, Home and End.

Call `dispose()` on teardown or return it from a React effect. Repeated cleanup is safe.
