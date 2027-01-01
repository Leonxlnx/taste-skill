---
name: rough-ink-contours
description: "Build an independent effect using rough ink contours. Flatten a custom SVG into regularly spaced samples."
---

# Rough ink contours

## Use the working template

A type specimen is traced in broken berry ink. A loosely registered second impression lands along short portions of the outline and flecks accumulate at the curves.

Run the cursor across the mark to add pressure. Adjust the shape, weight, second impression, gaps and speckle. Use the same seed to keep a printed texture stable.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- An enlarged lowercase character or a compact logogram works well. Leave enough room to see the gaps in the second layer.
- Choose Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Set the threshold to keep counters open.

## What to preserve

A large yellow form is bounded by an uneven green line on a matching yellow ground. Oval shapes touch the edges, a second loose stroke peeks out near the corners and dense flecks fill a few narrow gaps.

## Implementation

Flatten a custom SVG into regularly spaced samples. Apply a slow displacement along the normal plus a fine grain pass through the stroke alpha. Stamp overlapping ovals along the path with slight radius drift. Repeat only selected runs with a wider, slower deviation to suggest a second pass. At narrow wedges between neighboring shapes, scatter short ink marks whose density falls off with distance from the contour.

## Brand and content controls

Take paths, ink and stock colors, brush width, duplicate stroke intervals and a fixed seed. Scale grain independently from the overall drawing to preserve a printed edge.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A fruit stand outlines oversize pears in dark plum on a butter-yellow banner, with densely inked leaf junctions.

## Acceptance check

Inspect long curves and tight corners at two resolutions. Keep the line solid through bends and the interiors mostly unprinted.

## Reference

[Figma](https://www.figma.com/de-de/blog/the-visual-identity-behind-config-2026/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
