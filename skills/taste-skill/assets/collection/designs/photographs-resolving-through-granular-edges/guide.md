---
name: photographs-resolving-through-granular-edges
description: "Build an independent effect using photographs resolving through granular edges. Use two complete image buffers with identical framing."
---

# Photographs resolving through granular edges

## Use the working template

A second interior resolves in place from the center. A continuous distance field anchors coarse islands of emulsion and a much finer layer of individual grains, without boiling between frames.

Move across the frame to scrub and up to reposition the clearing. Select both pictures, crops, sand tones, grain size and the width of the changing surface.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an exterior and interior from the same material family. Reduce the sand amount to make the pictures meet at a raw grain edge.
- A browser without WebGL uses a lower-resolution noise buffer and the same two independent crops.

## What to preserve

A light center and dense grain along the edges give way to a full architectural image. Between photos a veil of dark and pale speckles obscures the details at different rates.

## Implementation

Use two complete image buffers with identical framing. Subtract an elliptical distance field from a stationary fine noise texture, then animate a threshold across the result. Add a short interval of sand-colored particles within a narrow band around the threshold. Give the middle a slightly earlier reveal and settle the last few percent to a clear photograph.

## Brand and content controls

Accept media with focal points, grain pitch in CSS pixels, seed, radial bias, paper color and transition duration. Queue only the latest target if a visitor changes direction quickly.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Move between three macro views of a glazed tile with dark cobalt grain that recedes from the center.

## Acceptance check

Check solid start and finish frames for stray pixels. Decode the next image first and switch immediately for reduced motion.

## Reference

[The Obsidian Assembly](https://obsidianassembly.com/) · [Awwwards](https://www.awwwards.com/sites/the-obsidian-assembly) · [Recording](https://www.awwwards.com/inspiration/particle-gallery-the-obsidian-assembly) · Site of the Day · Apr 14, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### nachbild · Hufspuren

The spray dissolves into a trail of hoofprints. The lighter grains tie the two photographs together.

Choose a close shot with visible spray or dust and a second still of the same texture at rest.

Keep the scatter narrow enough to show the change in subject. The terminal image should stand on its own with reduced motion.

### Ofen Drei · Three scores

Carry the marks on the raw dough through to the baked crust.

Use two crops with the cuts at a similar angle. The granular boundary briefly recalls flour on the bench.

Change the grain and the width of the moving seam to suit the photographs. The bakery follows the scroll and leaves the original raw dough in place for reduced motion.

## In a page

When `follow` is false and `speed` is zero, a host can dispatch `new CustomEvent("image:seek", { detail: { x: 0.5, y: 0.5 } })` to the mount node. Use progress from 0 to 1. Leave a stable frame when motion is reduced.
