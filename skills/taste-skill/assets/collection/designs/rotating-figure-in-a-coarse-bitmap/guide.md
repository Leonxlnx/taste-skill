---
name: rotating-figure-in-a-coarse-bitmap
description: "Build an independent artwork using rotating figure in a coarse bitmap. Render a subject under a grazing light into a luminance buffer with a neutral surface material."
---

# Rotating figure in a coarse bitmap

## Use the working template

A modeled kingfisher turns on a double-tier plinth. The camera, rim light and type grid stay fixed while the bill, talons, engraved wings and stepped edge rotate through them. Each cell samples four depth-tested points.

Move horizontally or use the arrow keys to rotate the cast. Tip the camera vertically. Adjust the light, change the mark alphabet, or replace the sculpture with aligned transparent turntable frames.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a transparent turntable sequence with the subject centered on one fixed axis. Keep the same crop and exposure across all frames. The first frame corresponds to zero degrees.
- Use a pitch near six pixels for type, and try a smaller pitch with dashes for fine contours. A speed of zero holds the resting angle.

## What to preserve

A seated sculpture rotates in place on a small plinth. Sparse horizontal dots pick out the lit parts while the shaded body almost disappears into black.

## Implementation

Render a subject under a grazing light into a luminance buffer with a neutral surface material. With a fixed camera, rotate around the center of the base. Average brightness in a screen-aligned grid. Apply a stable ordered threshold and draw short horizontal marks with a length tied to light intensity. Preserve a little rim illumination to separate overlapping limbs or parts.

## Brand and content controls

Accept an original model or a turntable sequence, pitch, cell aspect, ink, illumination angle, rotation limits and a still frame. Bound the subject over the entire turn before fitting.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Rotate a fluted ceramic lamp in pale mint dashes against bottle green for a lighting collection.

## Acceptance check

Inspect thin supports at the darkest angle and check for flicker during motion. Provide a sharp still when animation is disabled.

## Reference

[twks](https://twks.ch/en) · [Awwwards](https://www.awwwards.com/sites/twks-1) · [Recording](https://www.awwwards.com/inspiration/bitmap-twks-1) · Site of the Day · Oct 7, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
