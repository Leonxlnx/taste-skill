---
name: artwork-reel-opening-into-a-flat-print
description: "Build an independent gallery using artwork reel opening into a flat print. Arrange whole image planes on tangent faces of a wheel turning around a horizontal axis."
---

# Artwork reel opening into a flat print

## Use the working template

A wheel of paintings. Each print wraps across a cylindrical surface, then lifts out of the rotation into a flat, nearly full-width view.

Select a neighboring work to turn the wheel. Select the center or press Enter to unfold it. Change curvature, size, spacing and the width of the open print.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use similarly framed works for the ribbon. The resting position shows neighboring works at the edges. Changing the fold angle moves the seams around the horizontal axis.
- Use open at start for a print-led page. Use the closed state as an object-sized detail beside text.

## What to preserve

A small upright wheel shows sections of several paintings along its curved surface. In between, one painting becomes a broad flat rectangle with glimpses of the previous and next pieces.

## Implementation

Arrange whole image planes on tangent faces of a wheel turning around a horizontal axis. At each resting step interpolate the selected plane from its wheel transform to a wide rectangle. Push the adjacent planes to the top and bottom edges to preserve sequence. Restore the selected face to its tangent before advancing again.

## Brand and content controls

Control face count, reel diameter, active scale, resting tilt, print proportions, edge exposure and focus times. Place the caption outside the wheel in a separate stable box.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Browse a series of panoramic etchings by first seeing their ink palettes edge-on and then opening a clean full impression.

## Acceptance check

Verify that one motion interval reveals exactly one image. Preserve selection after a resize and keep all captions accessible from the keyboard.

## Reference

[De Maldè - Canvas Chronicles](https://giannantoniodemalde.com/) · [Awwwards](https://www.awwwards.com/sites/de-malde-canvas-chronicles) · [Recording](https://www.awwwards.com/inspiration/ferris-wheel-slider-de-malde-canvas-chronicles) · Site of the Day · Apr 13, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
