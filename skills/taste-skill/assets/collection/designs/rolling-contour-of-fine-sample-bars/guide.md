---
name: rolling-contour-of-fine-sample-bars
description: "Build an independent data using rolling contour of fine sample bars. Build a strip of fixed-width sample slots and an independent inspection point."
---

# Rolling contour of fine sample bars

## Use the working template

The most recent tide observations travel under a fixed needle. One bar changes color while slightly tinted neighboring columns follow the same vertical scale.

Set the sampling interval and viewing window. Tap to pause the display, drag the chart to scrub, or step with the arrow keys.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start at the one-based sample number. Supply nonnegative measurements, separated by commas. The clock uses a fixed local 24-hour day.

## What to preserve

Fine, widely separated strokes stand on a common baseline. Peaks travel across the plot under a short vertical readout, which stays close to the horizontal center.

## Implementation

Build a strip of fixed-width sample slots and an independent inspection point. Use a stable value scale across the visible window. Render neighboring samples just outside the bounds so the strip scrolls smoothly by fractions of a column. Align the readout to the closest actual sample. Give its tip a distinct mark and enough space above the tallest possible bar.

## Brand and content controls

Accept time and value pairs, window size, line weight, column pitch, units, formatter, highlighted time and playback rate. Provide pause and step actions for a live feed.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Inspect a field recording session with the current microphone level over a moving trace of earlier peaks.

## Acceptance check

Handle silence, missing samples, long units and a single spike. Enable arrow-key inspection and a stationary view for reduced motion.

## Reference

[Sunday](https://www.sunday.ai/) · [Awwwards](https://www.awwwards.com/sites/sunday) · [Recording](https://www.awwwards.com/inspiration/data-visualization-sunday) · Site of the Day · Dec 31, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
