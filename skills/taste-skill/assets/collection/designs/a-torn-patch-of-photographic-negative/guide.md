---
name: a-torn-patch-of-photographic-negative
description: "Build an independent effect using a torn patch of photographic negative. Make a soft oval in local image space."
---

# A torn patch of photographic negative

## Use the working template

On a snow portrait, strips of a displaced blue and apricot negative follow the face. The paper has a fixed torn outline that travels as one object.

Move the rip across your image. Change the two inks, outline irregularity, cut count, tilt, size, source color and displacement.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set shift to zero to keep both exposures registered. Reduce the opacity to combine the positive and negative.

## What to preserve

A patch with serrated edges travels from the top of a portrait toward the shoulder. Inside the patch the tones flip, with some image strips pushed sideways. The area behind the patch returns to the original photo.

## Implementation

Make a soft oval in local image space. Split its height into uneven strips and displace each end independently with seeded values to create a torn edge. Inside, sample a slightly displaced version of the same photograph and map its luminance to an inverted two-color ramp. Lock the distortion to the patch and damp changes in its orientation. Preserve one complete, unaltered layer below.

## Brand and content controls

Accept original and optional alternate photo, radius, strip scale, roughness, ink pair, displacement range, speed sensitivity, touch location and seed. Allow a static art-directed position.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Use an electric-blue proofing patch to uncover screen-print registration on an otherwise monochrome portrait of a dancer.

## Acceptance check

Move over transparent areas, crop edges and high-frequency fabric. Avoid plate-sized flashes, keep all color changes local and restore the intact photograph on exit.

## Reference

[Chris Kalafatis - Portfolio](https://chriskalafatis.com/) · [Awwwards](https://www.awwwards.com/sites/chris-kalafatis-portfolio) · [Recording](https://www.awwwards.com/inspiration/image-hover-chris-kalafatis-portfolio) · Site of the Day · Oct 4, 2023

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
