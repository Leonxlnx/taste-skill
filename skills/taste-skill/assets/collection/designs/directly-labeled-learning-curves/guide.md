---
name: directly-labeled-learning-curves
description: "Build an independent data using directly labeled learning curves. Map each series onto a common pair of axes with its own start and end."
---

# Directly labeled learning curves

## Use the working template

Production times are compared along the batch number. The time series begin at independent offsets, and every measured point is preserved through a monotone curve.

Supply up to six labeled sequences. Use each anchor to attach a direct label to a measured point. Choose the outcome to emphasize, the tick density and the shape of the connections.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start offsets count from zero relative to the first batch. An anchor is a zero-based sample index within its own line. Focus selects a one-based sample within the highlighted series.
- Use a shared unit across every sequence. Values are synthetic durations for an example workflow.

## What to preserve

Three fine descending curves start at different dates and approach similar lower levels. Little labels connect to individual curves by vertical rules. A larger callout identifies a point far along the lightest curve.

## Implementation

Map each series onto a common pair of axes with its own start and end. Use monotone interpolation on recorded samples to avoid spurious extrema. For each curve find a legible point where separation from its neighbors is large. Assign the short label there, extending a light vertical leader toward the clearer edge. Reserve the longest free interval for an explanatory note attached to a chosen sample.

## Brand and content controls

Expose ordered series, start offsets, explicit annotation coordinates, compact series names, units, tick density, accent color and line styles.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare setup time for three generations of a press across the first hundred jobs, identifying when a tooling change occurred.

## Acceptance check

Test crossing series and very close values. Move conflicting labels to an ordered legend and keep projected segments visually distinct.

## Reference

[Stripe Climate](https://stripe.com/de/climate)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
