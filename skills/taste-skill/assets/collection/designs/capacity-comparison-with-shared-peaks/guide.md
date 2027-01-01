---
name: capacity-comparison-with-shared-peaks
description: "Build an independent data using capacity comparison with shared peaks. Create a single load series and project it into two clipped windows at one vertical scale."
---

# Capacity comparison with shared peaks

## Use the working template

The same queue of example jobs plays out against two resource policies. Hatch and dot patterns share a fixed baseline. The alternate view shows the amount paid under each policy with the difference calculated from samples.

Select capacity or cost, change the input series, billing increment, price per unit-hour, minutes per sample and fixed limit. Tap the graphic to alternate views.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Cost uses provisioned units for the period, without attributing a price to missed demand. The series is illustrative.

## What to preserve

Two identical jagged demand profiles appear side by side. A red peak exceeds a fixed ceiling on the left. A stepped green capacity line covers the matching peak on the right. Selecting the cost view replaces the pair with one wide plot and a savings readout.

## Implementation

Create a single load series and project it into two clipped windows at one vertical scale. Hatch the fixed allocation in vertical lines. Fill the load with small dots and intersect it with the area above the limit for the warning color. Derive variable capacity by rounding each time bucket’s maximum up to an allocation increment. Put a short status note beside each peak. For the second view, extend the time domain and show the actual utilization and savings arithmetic.

## Brand and content controls

Parameterize samples, bucket duration, resource quantum, fixed limit, unit rates and both view labels. Use an explicit scenario when working with illustrative values.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

A mobile café could compare a fixed crew and flexible shifts against the same hourly order counts.

## Acceptance check

Keep corresponding peaks aligned when stacking panels. Verify threshold equality, announce the selected view and expose the underlying table.

## Reference

[Neon](https://neon.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
