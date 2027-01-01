---
name: a-spiral-printed-on-a-fixed-grid-of-luminous-marks
description: "Build an independent background using a spiral printed on a fixed grid of luminous marks. Keep the lattice fixed."
---

# A spiral printed on a fixed grid of luminous marks

## Use the working template

A wide indigo spiral resolves into copper-colored crosses, square halftones and tiny illuminated points. Each point stays locked to the grid as the light moves.

Change the arm count, pitch, opening and ink sequence. Drag across the canvas to turn the field or set its phase precisely for a still.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- `pitch` controls winding. A negative value reverses the curling direction.
- The cells stay aligned while `phase` offsets the light by turns. The aperture is measured against the short side.

## What to preserve

Two broken bright arms wind around a clear opening on black. The image is made of small aligned marks that vary from faint dots to bright crosses. Detached cells extend past the edge of each arm.

## Implementation

Keep the lattice fixed. At each cell center compute polar angle and a logarithmic radius with a protected minimum. Combine them into an arm phase. Convert distance from the nearest arm into an ink value with a broad shoulder and a narrow high-energy core. Perturb it with smooth noise and a stable cell threshold. Map intensity to a small atlas of different marks, keeping their centers aligned. Move the phase through the field slowly and leave the central aperture open.

## Brand and content controls

Configure arm count, pitch, aperture, direction, density, grid size, mark atlas, ink colors, grain seed, crop and optional phase or pointer input.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Give a radio archive a copper and ecru eddy built from tiny tuning ticks and circular dial marks.

## Acceptance check

Check origin stability, sparse highlights and tiny render sizes. Freeze on a legible phase for reduced motion and skip drawing outside the visible bounds.

## Reference

[Vercel](https://vercel.com/) · [Mobbin](https://mobbin.com/sites/sections/f86ed3b0-3d49-4d41-8693-b4305e4a66a8)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
