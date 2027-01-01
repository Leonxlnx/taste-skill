---
name: historical-series-splitting-into-forecasts
description: "Build an independent data using historical series splitting into forecasts. Keep the measured history immutable."
---

# Historical series splitting into forecasts

## Use the working template

A microgrid’s recorded draw branches into competing outlooks. The portion of the selected outlook below the threshold is shaded at the curve itself. Changing views keeps a shared scale.

Select a forecast by its name. Enter historical and forecast readings on a common time interval, change the baseline, and control the bold curve and comparison area.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start each forecast with the first new value after the recorded series. The last observed sample is added as the join point.
- The provided power curves are examples. Replace the values, time unit and threshold together.

## What to preserve

One solid line reaches a marked date, then two dotted trajectories diverge. One falls below the baseline into a separately tinted region. A pinned annotation points into that lower region. Three choices sit over the plot.

## Implementation

Keep the measured history immutable. Bind the available forecast series to labeled choices and start each at its recorded origin. Compute the axis domain from the union of all series, including zero. Split positive and negative areas at interpolated zero crossings. Use a stronger dashed line for the chosen projection and low contrast for its reference. Place annotation leaders at data coordinates and flip the note inward at the right edge.

## Brand and content controls

Accept historical samples, forecast arrays, selected key, units, dates, range, thresholds, reference series, notes and palette.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare library heating demand before and after each of three retrofit plans, with surplus shown below zero.

## Acceptance check

Check equal forecasts, uneven intervals and dates without readings. Distinguish estimated values in the accessible table. Keep the y axis stable when switching.

## Reference

[Stripe Climate](https://stripe.com/de/climate)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
