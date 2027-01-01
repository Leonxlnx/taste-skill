---
name: rippled-mirror-floor
description: "Build an independent effect using rippled mirror floor. Use one rectangular media plane and its vertically mirrored duplicate, aligning both at the same floor baseline."
---

# Rippled mirror floor

## Use the working template

A photograph of a diver stands on its own reflection. A pair of independently moving noise fields bends the surface below a sharp waterline. The image remains undisturbed above the seam.

Move across the image to steer the backlight and disturbance. Set the waterline, panel aspect, exposed width, reflectivity, ripple density and caustic brightness.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an image with clear detail along its lower edge. The panel and the reflection use the same source texture and focal point.
- A taller view caps the panel width to preserve the space above the waterline.

## What to preserve

A crisp panel of textured imagery stands over a dark water surface. The image reappears upside down below the base, its edges broken into shallow ripples. Pale caustic streaks fan across the sky behind it.

## Implementation

Use one rectangular media plane and its vertically mirrored duplicate, aligning both at the same floor baseline. For each pixel below that line, offset reflection lookups with two bands of directional noise. Increase displacement and reduce contrast with distance from the baseline. Add tight horizontal highlights at wave crests and a soft streaked light field behind the upright plane. Keep the original media sharp.

## Brand and content controls

Accept stills or clips, horizon height, reflection length, surface scale, color attenuation and a subtle contact shadow. Match sky tint to the media’s middle values.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Reflect a coastal theater’s wide cyan program print in a steel-gray harbor with fine evening ripples.

## Acceptance check

Verify the image and reflection meet at every aspect ratio. Crop the reflection first on shallow stages and provide a still fallback when motion is reduced.

## Reference

[Samsung](https://design.samsung.com/global/contents/tv-on-screen/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
