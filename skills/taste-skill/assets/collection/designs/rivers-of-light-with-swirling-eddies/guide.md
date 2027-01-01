---
name: rivers-of-light-with-swirling-eddies
description: "Build an independent background using rivers of light with swirling eddies. Seed short parallel streamlines across a narrow inlet."
---

# Rivers of light with swirling eddies

## Use the working template

A thin stream of molten light is split by two counter-rotating currents. A moving highlight passes around the bend and settles into a fainter reflection.

Move the pointer to bend the second eddy. Set the inlet angle, current, filament count and position of both vortices. Control how long each light flare stays visible.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Keep the two centers about two radii apart to preserve the hollow in the larger eddy.
- To suggest fine fibers instead of glowing water, raise strand count and shorten the flare.

## What to preserve

Thin golden strands gather into winding streams against near-black. The bright portion travels through the strands, bunching into curled eddies and leaving the rest of the river visible as faint threads.

## Implementation

Seed short parallel streamlines across a narrow inlet. Integrate along a smoothly changing vector field with a spline tangent for the current and two local vortices for the bends. Store distance along each path. Move a compact brightness envelope through neighboring paths at slightly different speeds. Add fine bright cores, a wider amber bloom and a weak reflection beneath. Let the pointer displace a vortex smoothly within a small radius.

## Brand and content controls

Expose the main curve, eddy positions, strand density, current speed, highlight length and glow temperature. Keep the brightest bend away from labels.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Trace a night train route with pearl-white streams that curl around two junctions.

## Acceptance check

Keep individual threads visible near the brightest bend. Hold one composed frame when reduced motion is enabled.

## Reference

[Château Oublié](https://symphonyofvines.com/) · [Awwwards](https://www.awwwards.com/sites/the-symphony-of-vines) · [Recording](https://www.awwwards.com/inspiration/interactive-rivers-the-symphony-of-vines) · Site of the Day · Aug 15, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
