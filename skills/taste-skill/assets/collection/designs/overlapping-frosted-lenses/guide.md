---
name: overlapping-frosted-lenses
description: "Build an independent background using overlapping frosted lenses. Render three circular masks on a shared horizontal axis."
---

# Overlapping frosted lenses

## Use the working template

Three panes of frosted glass compress a single sweep of pale light into nested arcs. The panes share one moving reflection. A fine cold rim traces the nearest circle.

Position one strip light across all the lenses. Choose the focus plane, soften the outer disks and dial in the direction of the bend.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Focus counts from the left. With a single lens the light wraps around a central magnifier.
- Move the strip toward the upper edge to leave the lower third quieter.

## What to preserve

A sharply defined translucent disk intersects two softer disks on a charcoal surface. Their boundaries meet at the center. A pale band of light bends into the overlap, with a much darker crescent underneath.

## Implementation

Render three circular masks on a shared horizontal axis. Start with one radius of separation between centers. Inside each disk, remap a pale horizontal strip through a radial displacement that rises near the edge. Offset the strip vertically until the brightest band occupies the upper third. Composite the two rear lenses first, blurring them increasingly toward the outer edges. Trace the center rim with a very faint one-pixel highlight and dither the gradients.

## Brand and content controls

Supply lens count, radius, spacing, light temperature, strip angle and focus index. Keep a single continuous light source across all circles.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

A sound studio uses smoked amber lenses over tobacco brown with a cream reflection tilted six degrees.

## Acceptance check

Test square and panoramic crops. Preserve the central circle and its two interior seams without stretching the reflections.

## Reference

[Mercury](https://mercury.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
