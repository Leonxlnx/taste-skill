---
name: an-anomaly-isolated-on-a-quiet-sparkline
description: "Build an independent data using an anomaly isolated on a quiet sparkline. Use timestamped readings with one or more intervals of interest."
---

# An anomaly isolated on a quiet sparkline

## Use the working template

A thin trace isolates just the part of the signal between two times. The area closes against a fixed reference reading. The highlighted change is calculated from the actual samples.

Select a marked interval to view its largest deviation. Supply named intervals or switch to a threshold to find every continuous excursion and its crossing times.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start and end are absolute times in the same unit as the step. The first reading occurs at start. The end of an event may fall between samples.
- Use Events for known incidents. Threshold mode interpolates crossing times. It reports no event when every sample stays on the ordinary side.

## What to preserve

One thin line follows a nearly constant baseline and then rises sharply in red. A translucent patch runs from the colored segment toward the baseline. A small heading identifies the event and its change.

## Implementation

Use timestamped readings with one or more intervals of interest. Interpolate boundary samples so no part of the ordinary series is recolored. Stroke the entire trace in a neutral ink, overpaint only the selected interval, and fill its signed area to the reference line. Position the small event summary in an open corner and leave the time scale intact. Allow a user to focus a different event.

## Brand and content controls

Support explicit date ranges or a threshold, raw values, units, labels, baseline, fills, line weights and label format.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Mark the distinct section of a hall temperature trace where a loading door remained open during installation.

## Acceptance check

Test an event spanning the start or end of the range, gaps in measurements and multiple excursions. Never interpret a missing sample as a return to normal.

## Reference

[Vercel Observability](https://vercel.com/products/observability)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
