---
name: composition-chart-with-a-subdivided-base
description: "Build an independent data using composition chart with a subdivided base. Use a fixed rectangle for the total, then split an equally wide band into proportional parts."
---

# Composition chart with a subdivided base

## Use the working template

The print run is typeset edge to edge, with the three categories sharing the full width below it. A ruled scale emerges at the foot of the print. Small parts move into the clear space below the total.

Enter raw quantities and an optional unassigned amount. Change precision, type, colors, split point, subdivisions and reveal timing.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Total and shares are calculated from the same raw amounts. Negative quantities are clamped to zero.

## What to preserve

A dominant colored rectangle holds the total. The lower area divides into adjacent contrasting blocks while a fine vertical scale remains visible at its base. The smaller rectangles grow into their share of the available space.

## Implementation

Use a fixed rectangle for the total, then split an equally wide band into proportional parts. Position edges by rounding cumulative fractions. Fit the largest label into each segment before adding smaller numbers. Move text for narrow segments to an aligned legend. Reveal the lower cells from their common baseline and keep the total visible.

## Brand and content controls

Accept category names, raw values, display precision, color sequence, total area ratio and tick count. Derive percentages from raw values and handle incomplete breakdowns explicitly.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Show how a print run divides between subscribers, bookshops and an artist reserve with sage, cobalt and gray blocks.

## Acceptance check

Verify zero values, a single dominant value and fractional totals. Provide the original values and units in a text table.

## Reference

[Sonder](https://www.sonder-mr.com/) · [Awwwards](https://www.awwwards.com/sites/sonder) · [Recording](https://www.awwwards.com/inspiration/infographic-sonder) · Site of the Day · Oct 26, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
