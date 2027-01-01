---
name: staggered-metrics-on-a-halftone-path
description: "Build an independent data using staggered metrics on a halftone path. Measure each formatted number and its short explanation separately."
---

# Staggered metrics on a halftone path

## Use the working template

Trail metrics break across a photograph in alternating steps. A single halftone screen runs through all the rows in page coordinates. Each row links a measured value to its caption.

Set a focal point, replace the photograph and edit up to six measures, offsets and labels. Choose a full-color or monochrome background and tune the dots independently of the darkening layer.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- In full width each shift is a fraction of the canvas width. Narrow screens reduce the shift to keep the figures legible.
- Use short labels. When a caption has more than two words, its halves balance against the size of the adjacent figure.

## What to preserve

Three numeric results sit on successive steps of a fine patterned strip over a monochrome photograph. Short labels trade sides at each turn, leaving each number in a clear rectangle as the strip moves right and then left.

## Implementation

Measure each formatted number and its short explanation separately. Compose alternating pairs on a shared grid, then let adjacent rows share one column edge. Derive a single stepped background shape from the union of the measured rows. Clip a fine, low-contrast print texture to that shape with one global phase. Place a darkening mask beneath the assembly based on local photo brightness. Keep entries in semantic order regardless of which side holds the label.

## Brand and content controls

Allow data, units, row offsets, pattern scale, type styles, foreground contrast target, hero image, focal point and a compact stacked variant.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Present three independently verified restoration outcomes on a panoramic wetland photograph. Follow the form of the waterline with the steps.

## Acceptance check

Check two to six entries, a long localized unit, bright photography and very narrow screens. Patterning must never run through fine text at full strength.

## Reference

[Sanity](https://www.sanity.io/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
