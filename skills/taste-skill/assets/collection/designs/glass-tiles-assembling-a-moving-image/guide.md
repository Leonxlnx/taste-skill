---
name: glass-tiles-assembling-a-moving-image
description: "Build an independent effect using glass tiles assembling a moving image. Divide one media texture into a rectangular UV grid."
---

# Glass tiles assembling a moving image

## Use the working template

A school of glass tiles bends along a moving double curve. Each beveled tile carries a registered part of a single luminous jellyfish photograph. Sweeping left releases pieces from the nearest edge.

Sweep across the mosaic or use the arrow keys to loosen and reassemble it. Change the crop, curvature, panel size, grid, separation and edge light.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose a dark image with one luminous subject. The tiles inherit the same exposure and crop. Set fill near one for nearly continuous glass.
- The seed changes each tile’s departure path without changing its final cell.

## What to preserve

A loose stream of small reflective panes gathers into a bowed rectangular sheet. One image spans the panes, with a thin dark gap between them. The top rows tip open as the lower edge curves forward.

## Implementation

Divide one media texture into a rectangular UV grid. Make each cell a thin beveled instance with its own subrectangle of that texture. Derive target positions and tangents from a shallow curved surface. Offset assembly progress by row and column, moving each piece from a scattered arc toward its target while it turns face-on. Keep the final bevel highlights narrow so the picture reads through the seams.

## Brand and content controls

Expose cell count, gap, curvature, assembly order and incoming direction. Match the grid proportions to the source aspect ratio.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Resolve a silver mosaic into an underwater photograph for an aquarium exhibition.

## Acceptance check

Check straight features across adjacent tiles for reversed UVs. Reuse a single decoder and show the assembled image under reduced motion.

## Reference

[Mesh](https://mesh3d.gallery/the-state-of-the-gallery) · [Awwwards](https://www.awwwards.com/sites/the-state-of-the-gallery) · [Recording](https://www.awwwards.com/inspiration/glass-video-tiles-assemble-on-scroll-the-state-of-the-gallery) · Site of the Day · Aug 22, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
