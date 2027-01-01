---
name: perforated-picture-overlay
description: "Build an independent effect using perforated picture overlay. Stack a full-size manuscript scan, an opaque paper mat with an evenly spaced dot repeat and a slightly inset landscape."
---

# Perforated picture overlay

## Use the working template

A mountain print and its dotted mat are pierced together. Each opening shows another piece of a continuous museum textile beneath them.

Move the aperture field with the pointer or arrow keys. The front photograph and backing pattern can be replaced independently. Adjust the border, punched diameter, density and print tint.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose a backing with large, recognizable details. Holes share a common registration rather than repeating a miniature copy in each opening.
- A one-row border gives the clear perforations around the picture the same scale as the marks on the mat.

## What to preserve

A panoramic mountain scene covers a border of green dots. A scattering of round holes reveals sepia handwriting across both the picture and its surrounding mat. Several holes cut exactly through an image edge.

## Implementation

Stack a full-size manuscript scan, an opaque paper mat with an evenly spaced dot repeat and a slightly inset landscape. Make a shared subtractive mask for the top two layers. Sample equal-radius holes on a loose lattice, thinning interior positions with a stable seed. Align a few perimeter holes with the printed dots so the substrate takes over their silhouettes. Keep handwriting in a single, continuous coordinate system behind all apertures.

## Brand and content controls

Accept two licensed images, border ink, inset, hole diameter, sparsity and protected focal regions. Let subjects exclude dots near faces.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

For a railway archive, punch a panoramic station photograph to expose a single handwritten ticket ledger underneath. Match the margin dots to old red validation ink.

## Acceptance check

Check that holes crossing the mat reveal identical paper on both sides and that the main subject survives a square crop.

## Reference

[Anthropic](https://www.anthropic.com/research)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
