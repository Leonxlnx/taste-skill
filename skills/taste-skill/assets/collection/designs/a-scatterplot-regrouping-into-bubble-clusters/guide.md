---
name: a-scatterplot-regrouping-into-bubble-clusters
description: "Build an independent data using a scatterplot regrouping into bubble clusters. Give every datum a durable key, a group and independent position, size and color variables."
---

# A scatterplot regrouping into bubble clusters

## Use the working template

A produce study changes between measured positions and packed groups. Each fruit keeps its color and the same area in both views. The larger bubbles carry direct labels.

Select Groups or Scatter or press the arrow keys to transition. Change the group names, quantities and measurements, then adjust the grouping grid, spacing and transition duration.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each entry refers to its group with a zero-based integer. Quantities must be positive. Empty groups stay in place to keep comparisons stable.
- Scatter coordinates use their own scales, while area always encodes the value. The included quantities illustrate the effect.

## What to preserve

The same named circles that first occupy a continuous scatterplot later form compact, separate groups with region names. The largest areas retain their color and remain easy to track between views.

## Implementation

Give every datum a durable key, a group and independent position, size and color variables. Encode quantity as area by taking the square root for radius. Precompute both its true scatter coordinates and a collision-free packing in its group. Fit all groups using a common scale. Interpolate the keyed positions as a single progress value changes. Fade the old axes before the circles diverge from their measured positions and introduce group names once the new arrangement settles.

## Brand and content controls

Allow data, units and scale definitions, sort key, palette mapping, grouping function, packing gap, grid shape, label size, progress and reduced motion.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Reorganize a set of exhibitions from opening year and attendance into clusters by venue, preserving total visitor area and selection.

## Acceptance check

Test a lone large entry, many tiny entries and an empty category. Ensure area remains comparable across the layouts, overlap is resolved at rest and the list view preserves identity.

## Reference

[Flourish](https://flourish.studio/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
