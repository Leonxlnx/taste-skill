---
name: looped-brush-texture
description: "Build an independent background using looped brush texture. Start with a smooth looping spline behind a supplied exclusion rectangle."
---

# Looped brush texture

## Use the working template

One continuous brush stroke turns back over itself in a double bend. Individual bristles darken around each tight corner. Pressure and the order of the overlaps stay independent of the pigment ramp.

Edit the coordinates, add knots, reverse the crossing order and adjust pressure or bristle drift.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The knots use normalized x and y values. Place the outermost points beyond the edge to crop the stroke.
- For a dry, streakier surface, raise the drift value and lower the bristle count. Speed animates a soft edge light.

## What to preserve

A broad blue stroke bends into two overlapping loops. Hundreds of darker and lighter bristle lines follow the turns. Deep navy appears inside the tight bends, and the foreground stroke passes under a small chart.

## Implementation

Start with a smooth looping spline behind a supplied exclusion rectangle. Sample it by arc length. Offset many fine paths along the local normal with seeded spacing and subtle coherent noise. Vary pigment across the brush width using a dark inner edge, a broad midtone and thin pale streaks. Split passes at crossings and draw the front loop last so individual bristles remain continuous. Ease pressure down near tight turns to avoid folded offsets.

## Brand and content controls

Expose the centerline, brush width, pressure curve, pigment stops and crossing order. Adjust which loop fills the exposed corners when the foreground changes.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

A bookstore wraps an indigo paint stroke around a small cream book jacket.

## Acceptance check

Inspect the tightest turn for spikes. Render at double resolution and downsample to prevent interference patterns between bristles.

## Reference

[Intercom](https://www.intercom.com/) · [Mobbin](https://mobbin.com/sites/sections/6b27bdd8-4272-46b8-a61c-1cf2d63180f4)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
