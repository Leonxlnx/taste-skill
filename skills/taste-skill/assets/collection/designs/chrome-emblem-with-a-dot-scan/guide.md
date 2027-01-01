---
name: chrome-emblem-with-a-dot-scan
description: "Build an independent effect using chrome emblem with a dot scan. Extrude an original mark with a small chamfer and light its edges with narrow white reflection strips."
---

# Chrome emblem with a dot scan

## Use the working template

A brushed metal ampersand can break into a field of turquoise dots. The same signed edge texture controls the lit bevel, body and scanned silhouette so uploaded marks keep their internal holes.

Scrub the scan line vertically and move the highlight with the pointer. Replace the symbol with letters or an image. Set the dot pitch, raised edge, depth, scan distance and floor glow.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use moderately heavy type with open counters. Thin strokes need a small bevel radius. For a symbol without the floor lighting, set ring to zero.
- Choose Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Set the threshold to keep counters open.

## What to preserve

A silver emblem floats above a nearly black ground. Its upper portion resolves into individual red dots while the lower hooks retain sharp metallic highlights. An irregular dotted ring lights the floor around the same axis.

## Implementation

Extrude an original mark with a small chamfer and light its edges with narrow white reflection strips. Render its silhouette and depth to a second buffer. Sample the visible surface at regular screen intervals to generate red point sprites. Drive complementary clipping masks for the metal and the point field with one scan height. On the floor, threshold a noise-modulated radial band on a perspective grid, leaving the center open.

## Brand and content controls

Expose dot pitch, scan direction, ring radius, reflection color and mark depth. Choose a pitch small enough to leave several dots across the narrowest stroke.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Resolve a chrome mountain rescue crest into amber beacon lights on a dark blue ground.

## Acceptance check

Avoid a double edge where the two materials meet. Preserve the mark’s internal spaces and provide a stable split state.

## Reference

[KVS Studio](https://www.kvs.services/) · [Awwwards](https://www.awwwards.com/sites/kvs-studio) · [Recording](https://www.awwwards.com/inspiration/3d-logo-interaction-kvs-studio) · Site of the Day · May 17, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
