---
name: symbol-brush-over-a-photograph
description: "Build an independent effect using symbol brush over a photograph. Lay a transparent canvas over the media."
---

# Symbol brush over a photograph

## Use the working template

A short run of printed squares follows the pointer across a fabric photograph. Each tile has a stable symbol and a discrete drying time. Use individual image files or typographic marks.

Draw over the image or use the arrow keys to leave a trail. Edit the cell size, symbols, density, drying time, auto-drawn path and palette.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a branded icon set on solid fields. Keep some tiles unprinted to maintain the silhouette of the brush.
- Square cells are measured against the longer side, so the apparent density stays consistent between orientations.

## What to preserve

A cluster of contiguous black squares travels over a warmly lit portrait. Some squares are solid while others carry white rings, crosses, chevrons or small starbursts. Gaps and detached squares break up the edges of the cluster.

## Implementation

Lay a transparent canvas over the media. Quantize pointer positions to a regular grid and interpolate skipped cells along each segment. Stamp a dense center with a sparse outer radius using a seeded mask. Assign each activated square an expiry time and either a blank or a centered monochrome symbol from a small atlas. Decay the oldest marks first in discrete steps so the contour stays square.

## Brand and content controls

Expose cell pitch, persistence, density, ink, glyph library and maximum covered area. Normalize glyphs by stroke mass as well as bounding box.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Brush white weather symbols over a storm photograph using midnight-blue cells and a three-cell radius.

## Acceptance check

Cap active cells during fast strokes and clear them on exit. Allow touch scrolling and omit decorative tracking for reduced motion.

## Reference

[Fiddle.Digital Design Agency](https://fiddle.digital/) · [Awwwards](https://www.awwwards.com/sites/fiddle-digital-design-agency) · [Recording](https://www.awwwards.com/inspiration/canvas-grid-fiddle-digital-design-agency) · Site of the Day · Mar 3, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
