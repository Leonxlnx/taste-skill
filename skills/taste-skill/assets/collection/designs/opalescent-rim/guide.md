---
name: opalescent-rim
description: "Build an independent effect using opalescent rim. Rasterize a custom vector silhouette into a distance field at twice display resolution."
---

# Opalescent rim

## Use the working template

A ringed planet becomes a translucent contour defined by its distance from the edge. A directional pair of colors follows the moving light independently of the soft outer halo.

Move the highlight with the pointer or arrow keys. Replace the planet with your mark or choose text. Adjust the optical separation, halo, line width and light intensity.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the first hue to deepen the background and the next two for soft pigment and warm dispersion. Use a cool fourth color to separate the opposite edge.
- Choose Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Set the threshold to keep counters open.

## What to preserve

A sky-blue field shows through the center of the mark. Its thin luminous contour splits into pink and cyan edges. A pinpoint of white sits in the middle of a much broader circular glow.

## Implementation

Rasterize a custom vector silhouette into a distance field at twice display resolution. Light the absolute distance below 1% of the symbol width with white. Shift two weaker colored bands to either side, weighting each by the direction of the local contour. Blur another copy to 10% of width. Add a narrow star and a broad transparent radial falloff around the optical center. Composite in linear light over a vertical wash.

## Brand and content controls

Accept a single compound path, two fringe colors, light position, flare strength and background stops. Cap spread against the narrowest counter.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Frame a tidal observatory’s shell motif in ice and pale gold over deep petrol, with the flare tucked into the shell spiral.

## Acceptance check

Check interior holes and detached strokes at 120 and 480 pixels. Supply a flat high-contrast mark for forced colors.

## Reference

[Apple](https://www.apple.com/) · [Mobbin](https://mobbin.com/sites/sections/a422ddf7-b4db-410a-8778-1fbbf965f0a4)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
