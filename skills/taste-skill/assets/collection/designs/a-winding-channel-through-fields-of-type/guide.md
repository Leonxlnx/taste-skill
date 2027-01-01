---
name: a-winding-channel-through-fields-of-type
description: "Build an independent background using a winding channel through fields of type. Measure a fixed character cell after the chosen font loads."
---

# A winding channel through fields of type

## Use the working template

Two narrow channels cut through a letterpress field of tide-table figures. Indigo guide lines run through clear strips of warm paper, with short marks left behind near the water’s edge.

Set a custom alphabet and typeface, set the number and width of channels, then adjust the current or hold the print still.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the `characters` field for brand initials or short sequences. Set `nearMarks` to punctuation or short horizontal strokes.
- Set `horizontal` to move from left to right. The letters stay upright.

## What to preserve

Rows of tiny, irregular characters meet a pale winding channel. A fine continuous line runs down its middle. The writing gives way in a much wider strip than the width of the line, with intermittent marks still visible inside it.

## Implementation

Measure a fixed character cell after the chosen font loads. Sample a smooth spline once per baseline, with an extra sample between rows at tight bends. Compute the distance to the nearest curve segment for each cell. Leave the innermost lane clear, substitute small punctuation in a second band and use a stable seeded index into the brand alphabet outside it. Stroke the spline as a separate path. A change of shape only requires recalculating the affected columns.

## Brand and content controls

Offer the letter bank, density, font, row spacing, curve anchors, margin widths, weight, tint, seed, orientation and optional pointer offset.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

On a music publisher’s site, cut a broad rising pitch line through a grid of note names and octave numbers.

## Acceptance check

Check narrow containers, complex glyphs and fallback fonts. Keep text alternatives separate and avoid random flicker on resize.

## Reference

[Adaline](https://www.adaline.ai/) · [Awwwards](https://www.awwwards.com/sites/adaline) · Site of the Day · Jul 31, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
