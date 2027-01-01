---
name: grouped-duration-scatter
description: "Build an independent data using grouped duration scatter. Set a vertical time scale shared by every group."
---

# Grouped duration scatter

## Use the working template

The time spent on workshop processes is packed into months. Each point keeps its exact height. The duration card changes sides if the selected job is too near the top.

Give each month a list of hours, task names and group indices. Hover a dot, touch it or use the keyboard to read its job and elapsed time.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Group indices count from one. If the names or indices list is shorter than the readings, it cycles. The scale expands to contain outliers.

## What to preserve

Small colored dots cluster into columns below a few isolated high points. Fine vertical guides divide the groups. A floating detail label sits above an outlined orange point, with duration labels running down the right.

## Implementation

Set a vertical time scale shared by every group. Within each band, sort observations by duration and pack nearby dots into the closest free horizontal slots around the center. Keep their true vertical coordinates. Color by category and add dashed boundaries in the gaps. Place a focused record’s detail box above its point and clamp it inside the chart. Include the item name, exact duration and category.

## Brand and content controls

Support category colors, interval labels, point radius and explicit time units. Increase band width or reduce point radius for dense clusters.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

A ceramics shop compares firing times by week, coloring batches by clay type and identifying a long cooling cycle.

## Acceptance check

Preserve isolated extremes when resizing. Use keyboard navigation by group and observation, support touch selection and offer an equivalent list of measurements.

## Reference

[Linear](https://linear.app/insights)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
