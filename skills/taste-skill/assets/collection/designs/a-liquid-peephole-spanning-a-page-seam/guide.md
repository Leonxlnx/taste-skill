---
name: a-liquid-peephole-spanning-a-page-seam
description: "Build an independent effect using a liquid peephole spanning a page seam. Register both alternate surfaces to a shared scene."
---

# A liquid peephole spanning a page seam

## Use the working template

A continuous pool crosses the fold between two contrasting editions. Each half trades its picture for type, or type for a picture. The fold stays registered while the grain and fringe deform.

Move the pool across the spread. Choose the paired photographs, page colors, titles, issue line, split position, border noise and pool size.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a short title for each alternative. Match the color at the fold to a tone found in both photographs. The photo crops follow the width of their own page.

## What to preserve

A patch with a rough dotted fringe opens over a spread with a picture on the left and words on the right. Passing the fold reveals different imagery in each half, while the outline straddles both halves.

## Implementation

Register both alternate surfaces to a shared scene. Draw one signed distance field around the cursor in scene coordinates and perturb its boundary with two low-frequency noise bands. Use the resulting coverage for both sides, sampling through their own crop transforms. Place a fine contrasting ring on the zero contour and a few small detached holes at high curvature. Draw the fold last.

## Brand and content controls

Accept two pairs of images or content layers, seam position, edge seed, radius, border treatment, cursor lag and trigger. Allow a fixed position via focus or tap.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Expose an architectural plan underneath a facade on one side and a materials key beneath the corresponding caption on the other.

## Acceptance check

Cross the fold slowly at multiple scales. The outline should never jump and the original type must be visible after release.

## Reference

[Yuen Ye v3](https://yuenye.com/) · [Awwwards](https://www.awwwards.com/sites/yuen-ye-v3) · [Recording](https://www.awwwards.com/inspiration/ink-effect-mouse-interaction-yuen-ye-v3) · Site of the Day · Mar 10, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
