---
name: a-refractive-sphere-around-a-cutout
description: "Build an independent effect using a refractive sphere around a cutout. Arrange the scene in three planes."
---

# A refractive sphere around a cutout

## Use the working template

A faceted glass lens refracts a wide type treatment and the cutout on a second plane at different strengths. As the glass withdraws, the product comes forward in focus.

Move across the type with a pointer or keyboard. Supply a transparent product shot, set its size and location, replace the wordmark, and change the number and strength of the facets.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a transparent cutout so the glyphs show around the object. If a separate heading is already present in the page, keep the short name here decorative.
- The software version uses clipped slices and the same cutout to preserve the two depth levels.

## What to preserve

A large transparent sphere breaks the black letters behind a purple subject into bands. In later frames more of the subject is exposed and the wordmark reads cleanly again.

## Implementation

Arrange the scene in three planes. Render the back plane once to an offscreen surface. For points inside the sphere calculate the normal from normalized radius, bend the lookup toward the normal and limit the rim using a soft coverage mask. Divide the distortion into narrow facets with a shared surface normal. Scale the radius and bend toward zero as the foreground comes forward. Keep an unwarped copy of real text in the accessibility tree.

## Brand and content controls

Accept background art or live text, foreground cutout, focal center, facet count, optical strength, reveal progress, tint and rim softness.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Bring a translucent ceramic vase into focus above a workshop's stencil lettering as the fired finish appears.

## Acceptance check

Inspect the boundary against a test grid, compare the last frame to the original and provide a still fallback when texture access is unavailable.

## Reference

[Noomo Labs](https://labs.noomoagency.com/) · [Awwwards](https://www.awwwards.com/sites/noomo-labs) · [Recording](https://www.awwwards.com/inspiration/3d-sphere-interaction-noomo-labs) · Site of the Day · Jun 19, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
