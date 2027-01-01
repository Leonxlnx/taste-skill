---
name: a-trail-of-printed-labels
description: "Build an independent effect using a trail of printed labels. Prepare a set of transparent print pieces with genuinely different proportions."
---

# A trail of printed labels

## Use the working template

Historic crate labels and travel prints form a moving trail above a permanent wordmark. Each new print is placed by traveled distance, so a fast swipe and a slow sweep have the same rhythm.

Drag, move, or use the arrow keys to print. Set spacing, tilt, print count, scale, lifetime, and the title underneath. The idle sweep is optional.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a mix of wide, tall and square transparent scans or labels. Each picture keeps its native proportions.
- Leave the title empty for a graphic-only host. Give labels an opaque backing if they need to hide the title.

## What to preserve

Different small rectangular labels gather along the pointer path. A long narrow ticket, square stamps and illustrated decals overlap, then disappear while the large type below remains still.

## Implementation

Prepare a set of transparent print pieces with genuinely different proportions. Resample pointer travel by distance and add a new ticket when the path clears a fraction of the last ticket width. Turn it slightly toward the tangent. Alternate scales, cap the active pile and remove the oldest piece with a short lift. Keep interactive content in a separate layer.

## Brand and content controls

Accept asset bounds, frequency weights, spacing, angle limits, dwell, outline color and maximum visible count. Use a preloaded sheet for busy marks.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Pair three ferry tickets, a luggage tag and a compass stamp for a coastal travel archive. Favor the tickets over decorative seals.

## Acceptance check

Quick reversals should produce a tight stack without flicker. Keep focus rings and links clear and disable spawning on touch or reduced motion.

## Reference

[Studio Alphonse](https://www.studioalphonse.com/) · [Awwwards](https://www.awwwards.com/sites/studio-alphonse) · [Recording](https://www.awwwards.com/inspiration/footer-studio-alphonse) · Site of the Day · Jul 19, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
