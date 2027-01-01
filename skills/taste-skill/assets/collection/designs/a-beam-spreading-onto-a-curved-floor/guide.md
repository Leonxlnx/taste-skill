---
name: a-beam-spreading-onto-a-curved-floor
description: "Build an independent background using a beam spreading onto a curved floor. Define an axis from a suspended source to a projected receiving plane."
---

# A beam spreading onto a curved floor

## Use the working template

A single suspended white point feeds a silver beam that relaxes into a broad ground plane. Fine filaments split apart at the contact patch. A handful of bright points travel along them.

Set the emitter’s position and height. Adjust the curved receiver and the number of threads, circular halos and traveling pulses.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The light and the receiving plane use the same normalized x coordinate. The landing value determines where the strongest glow begins.

## What to preserve

A small luminous point sits within concentric rings above a fine vertical thread. Near the bottom the thread opens out into a pale bell-shaped pool. Lower in the illustration several bright points follow the surface away from the center.

## Implementation

Define an axis from a suspended source to a projected receiving plane. Sample the beam radius as a power of axial distance, leaving the upper stem nearly parallel. Project a series of faint insulated strands onto the receiving surface and continue them away from the contact. Composite with an elliptical light falloff, placing the brightest parts at the tip and contact ring. Track highlights by arc length.

## Brand and content controls

Expose the source point, projection, beam spread, stem length, radii, filament count, ground curvature, light colors, grain and motion.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Let light from a virtual microscope illuminate a curved specimen stage as a quiet background to an optics feature.

## Acceptance check

Check that the ground stays aligned under asymmetric crops, that the top point fits, and that the static state still shows the beam path.

## Reference

[Mercury](https://mercury.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
