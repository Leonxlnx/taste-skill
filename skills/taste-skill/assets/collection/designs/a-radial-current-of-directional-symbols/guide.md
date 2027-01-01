---
name: a-radial-current-of-directional-symbols
description: "Build an independent background using a radial current of directional symbols. Lay out concentric arcs and choose the count on each by dividing its actual arc length by a target spacing."
---

# A radial current of directional symbols

## Use the working template

A fan of small printed compass dials changes from warm orange to iris blue. Its strongest band curves to one side of the frame. The symbols rotate independently of the circular cutouts.

Choose a mark or use your own glyph, change the sweep, density, pivot and radial taper, and rotate the printed directions without moving the band.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- `centerY` above one puts the pivot below the visible rectangle. Increase `bands` for a denser print.
- Use a short glyph in `symbol` and choose `letter` to replace the directional stamp.

## What to preserve

An arc of circular stamps grows from small, widely spaced marks at the center into a dense band and tapers again at the outside. Arrowheads face different directions around the arc. Colors travel continuously across the overall shape.

## Implementation

Lay out concentric arcs and choose the count on each by dividing its actual arc length by a target spacing. Offset the phase of alternating rings. Size each mark from a smooth radial envelope with editable inner and outer tails, capping it against nearest-neighbor distance. Orient arrows along a mix of the radial and tangential vectors. Sample the palette in global coordinates. Keep the inner mark cut out at small sizes by simplifying its detail.

## Brand and content controls

Expose image or path stamps, inner emblem, arc extent, center, radial step, pitch, peak radius, orientation bias, density, palette, reveal progress and seed.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Use a half-wheel of compact compass needles behind a map legend, with the largest symbols tracing a preferred bearing interval.

## Acceptance check

Inspect far edges and the hub at phone size. Confirm that neighboring marks never collide and that the gradient stays continuous across rings.

## Reference

[Apple Wallet](https://www.apple.com/wallet/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
