---
name: radar-chart-with-paired-fader-banks
description: "Build an independent data using radar chart with paired fader banks. Bind each fader to an axis ID."
---

# Radar chart with paired fader banks

## Use the working template

A dark audio console uses a shared polar response and numbered gain stages. Two banks sit beside the plot on a wide screen. Smaller frames switch to one row of controls below it.

Drag or use the arrow keys on each fader. Set a total allocation limit, edit axis names and starting values, and change divisions or colors.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- An available budget of zero means unbounded. With a fixed budget, lower a level to free up headroom.
- Listen for the bubbling levelschange event to get the current array of values.

## What to preserve

Six vertical faders flank a square six-axis chart. The red polygon expands from a small hexagon as the handles change position. Numeric readouts above each track echo the line color. One counter falls as another rises.

## Implementation

Bind each fader to an axis ID. Normalize the current value between the declared minimum and maximum, then multiply by the plot radius. Plot clockwise from twelve o’clock in 60° steps. Connect vertices with a thin luminous stroke over a translucent wash. Add faint concentric hexagons, tiny square endpoints and an outlined handle aligned to each scale. For a finite budget, bound each change by the remaining amount.

## Brand and content controls

Expose axis order, allocation ceiling, increments, units and ink colors. Reserve the longest caption width before sizing the plot.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Give a custom bicycle six ride priorities and let riders divide 60 points between comfort, grip, speed, load, range and agility.

## Acceptance check

Verify keyboard increments, reset and maximum values. Keep all six labeled inputs below the chart on narrow screens.

## Reference

[Utopia Tokyo](https://www.utopiatokyo.com/) · [Awwwards](https://www.awwwards.com/sites/utopia-tokyo) · [Recording](https://www.awwwards.com/inspiration/mask-generator-utopia-tokyo) · Site of the Day · Mar 29, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
