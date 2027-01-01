---
name: split-halftone-and-false-color
description: "Build an independent effect using split halftone and false color. Prepare two crops of related macro footage."
---

# Split halftone and false color

## Use the working template

A movable boundary changes a dahlia from an engraved two-ink screen to a five-color gradient map. The two sides stay registered through the exposure change.

Move across the print to compare the screens. Move vertically to change the ink coverage. Edit the ramp, print pitch, exposure curve and amount of native color.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an image with strong luminance range. Set the first color for marks, then five more from shadows to highlights.
- Use the same focus for both sides. A lower dot count emphasizes the geometry of each cross.

## What to preserve

One side of a panoramic flower study is built from white crosses, dashes and dense crosshatching on black. Its neighbor is a soft photographic image with coral petals, violet highlights and sage shadows. The split remains sharp across changing blooms.

## Implementation

Prepare two crops of related macro footage. Sample the first into square cells and compute average luminance after stretching the subject’s tonal range. Replace each cell with a mark from an atlas ordered by measured ink coverage. In the other crop, map luminance through a three- or four-stop gradient and mix back some native hue. Blur only the color layer. Clip both treatments to a common baseline with a hard vertical boundary.

## Brand and content controls

Expose focal points, split position, print pattern, screen pitch and color stops. Increase the cell size until individual symbols remain identifiable.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Show close-ups of mineral crystals in black ink alongside a copper, lemon and indigo spectral treatment.

## Acceptance check

Verify clean cells at fractional zoom. Keep the two crops legible at phone width and provide a still fallback.

## Reference

[Ai in Design Report 2026](https://stateofaidesign.com/) · [Awwwards](https://www.awwwards.com/sites/ai-in-design-report-2026) · [Recording](https://www.awwwards.com/inspiration/chapters-header-animation-ai-in-design-report-2026-1) · Site of the Day · Aug 26, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
