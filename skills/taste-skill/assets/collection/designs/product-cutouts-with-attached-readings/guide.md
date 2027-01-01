---
name: product-cutouts-with-attached-readings
description: "Build an independent data using product cutouts with attached readings. Position a focal item and two or more transparent product images using focal anchors."
---

# Product cutouts with attached readings

## Use the working template

A weekly series occupies a small freestanding receipt. Two pieces of pottery appear outside the chart, with a stock note attached to each one. The total and legend follow the product sequences.

Change up to four items, set the points for each tag and place the pieces using normalized coordinates. The chart accepts quantities separated by commas or spaces. Attach your own transparent images.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The profile field identifies a built-in crop of a specific museum photo. For custom transparent images set profile to an empty string. The component preserves the aspect ratio.
- The chart adds the same observation across items, starting at sample one. Supply equally spaced observations in the same unit, use zero for a missing reading and update the period label.
- The demo orders and availability are illustrative. The photographs show historical pieces from the Metropolitan Museum of Art.

## What to preserve

Two isolated products float on opposite sides of a central panel. Each has a small status label overlapping its outline. Secondary numbers and charts sit at different depths around the same panel.

## Implementation

Position a focal item and two or more transparent product images using focal anchors. Give each cutout a local attachment point in normalized coordinates. Measure the live readings and try four directions around that point, penalizing overlap with faces, the central data and the bounds. Bind each tag to an actual item record. Reserve peripheral space for small charts only if they explain the same quantity.

## Brand and content controls

Allow arbitrary product images, statuses, metrics, plot data, unit formatting, anchor coordinates, shadows, crop, font and depth.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Show the filling levels of a set of plant pots beside a central irrigation trend.

## Acceptance check

Test long labels and missing readings. Bring tags below their objects in a compact view, preserving explicit item names and values.

## Reference

[Shopify Editions](https://www.shopify.com/editions/winter2026)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
