---
name: extruded-lettering-built-from-fine-contours
description: "Build an independent artwork using extruded lettering built from fine contours. Measure a short text run after loading a licensed display face."
---

# Extruded lettering built from fine contours

## Use the working template

An open sans serif word casts a bank of fine blue outlines. The projected copies share one vanishing point, with more air between the contours near the foot of the print.

Move horizontally to lean the contours, or vertically to lower and raise the back plane. The word, stock, outline weight, depth and convergence are editable.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose a short word with at least one open counter, such as a capital O, P or R. Start with a moderate weight to leave enough interior space for the smaller arcs.
- Set the depth before increasing the contour count. The renderer removes copies when their first interval would drop below two device pixels.
- A small positive crop takes the fine lines to the edge of a banner. Use zero crop for a freestanding mark with the last outlines visible.

## What to preserve

Pale capital letters span a full width. Many closely spaced outline copies drop almost vertically behind the faces. In counters and curves the edges gather into precise nested arcs.

## Implementation

Measure a short text run after loading a licensed display face. Place repeated outline-only copies behind a paper-colored foreground in one clipped stage. For each successive copy use a small translation plus a scale around a shared vanishing point. Fill the intervening faces with the paper color so hidden contours are removed. Establish a minimum spacing at device resolution to control moiré.

## Brand and content controls

Offer text, font, tracking, vanishing point, depth, density, stroke color, paper and vertical crop. Allow normalized progress to control depth. Keep one live accessible title.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Set the name of a recording house above a shallow bank of pale blue contours on charcoal, receding diagonally toward one edge.

## Acceptance check

Verify open counters in small type and retest after a font swap. Reduce copies gradually with available height.

## Reference

[Stripe Dot Dev](https://stripe.dev/) · [Mobbin](https://mobbin.com/sites/sections/c5340f88-6ade-4e0d-8f58-39bce602cee0)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
