---
name: a-media-wall-with-nested-demonstrations
description: "Build an independent gallery using a media wall with nested demonstrations. Choose aspect ratios from a small family of interlocking row spans."
---

# A media wall with nested demonstrations

## Use the working template

An editorial wall of materials and processes. Each small foreground photograph is paired with an environment, with room for an adjustable close-up and a subject name when opened.

Choose independent scene and inset images, redistribute column heights and resize the inset, corners and expansion.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Open a tile to magnify both the wider photograph and its inset. Press Escape or tap again to return.
- Edit the nested detail's crop position and width. A detail size of zero leaves the context photograph unobstructed. Heights are relative to the other entries in a column.

## What to preserve

Staggered tall and short tiles use photographs, maps and interface previews. Several place a small live-looking view over a photo of its real setting. A matching round affordance sits near the far corner of each tile.

## Implementation

Choose aspect ratios from a small family of interlocking row spans. Pack items in reading order with a shared gutter. For each, allow a context image plus an independent overlay showing the result in that setting. Fit the overlay to a safe rectangle that avoids the main subject, with its own crop anchor. Expand the selected pair together, preserving their alignment in the detail view.

## Brand and content controls

Provide context media, overlay assets, anchor rectangles, spans, optional descriptions, column count, radius, overlay scale, controls and order.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Display cycling routes, each paired with a miniature elevation view over a photograph of the road.

## Acceptance check

Check focus and keyboard order against the visual packing order. Collapse to one layer if there is no overlay, and avoid hiding the important detail behind the control.

## Reference

[Google Maps Platform](https://mapsplatform.google.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
