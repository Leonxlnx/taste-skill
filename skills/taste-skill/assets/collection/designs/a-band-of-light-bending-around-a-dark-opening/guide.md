---
name: a-band-of-light-bending-around-a-dark-opening
description: "Place a transparent product cutout on the horizon of an adjustable light field."
---

# A band of light bending around a dark opening

## Use the working template

Warm and cool streaks arc around an open center, bend into a horizontal line and reflect in a dark plane. The transition is controlled by one continuous field.

Set the clear opening, receiving plane and number of light streaks. Change the split colors and reflection strength. Drop an image over the horizon.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Upload a transparent product shot. The visible object rests on the plane, ignoring clear margins. Image scale sets its extent within the available height. Trim any baked shadow if the object should touch the line directly.
- The fourth and fifth colors define the white rim. Keep the second and third distinct for the offset reflections.

## What to preserve

Bright circular streaks open around a black center. Near the horizontal base of the product they bend sideways into a thin, nearly level band. Fine blue and amber edges separate from the brighter white strokes.

## Implementation

Shape the streaks around the central opening and bend them toward the horizontal plane. Use separate colors for the rim and the reflected edges. The template checks the image alpha channel once, crops clear margins for placement and draws the original pixels at the fitted size. The lower visible edge rests on the plane. Very tall products scale down to leave space above them.

## Brand and content controls

Edit the product image, image scale, opening, plane, bend, field scale, streak count, colors, flare and reflection. Measure transparent margins once when the image loads. Align the lower visible edge to the plane and keep the original proportions.

Clear margins work best. A baked shadow or stray opaque pixel becomes part of the measured outline. Crop these out when the object itself should touch the plane.

## Example adaptation

Create an indigo halo compressed against the desk beneath a compact silver audio interface, with a single amber streak aligned to its level meter.

## Acceptance check

Try the same product with and without extra clear space below it. The product should meet the plane in both versions. Move the plane upward and check that the product still fits. Inspect fine streaks on a phone.

## Reference

[NuPhy](https://nuphy.com/products/air75-v2)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
