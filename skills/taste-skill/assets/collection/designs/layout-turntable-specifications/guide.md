---
name: layout-turntable-specifications
description: "Build a responsive product specifications and turntable section. Drag the camera or use the arrow keys to rotate it in ten-degree increments. The lower arrows and dots turn directly to a feature. Open the detail to read individual markings and return to the same camera angle."
---

# Product specifications and turntable

A film rangefinder on a warm charcoal sweep replaces the vertical launch vehicle. Its finish, optics and controls appear in paired specification rows as the camera turns. A magnified crop exposes the markings for each view.

## Compose the example

Start with a model name and a short viewpoint title. Reserve roughly a third of the width for the facts and give the rest to a single studio render. Use one line per measurement, align values to the right and separate rows with hairline rules. Tint one accent from a material in the product. Keep the two columns on the same uninterrupted ground.

Supply registered transparent frames in rotation order. Set each view’s one-based frame number to the angle that best exposes its controls. For a subject with a large protrusion like this lens, adjust offsetX gradually across adjacent frames so that the subject stays centered at side angles. Leave it at zero for a symmetric object. Use the same naming and units as the actual product markings. For details, choose a larger render at the corresponding angle, and set the horizontal and vertical crop center and width as fractions of the source. Keep critical lettering inside the central half of the crop.

The outer arrows and five position marks select chapters of the specification table. The image slider handles fine rotation independently. The nearest feature becomes current during a drag. A direct jump follows the shorter arc when wrap is enabled. Keep automatic motion off so the facts stay readable. On a narrow surface keep the model and heading together above the camera, with the rows and controls below.

## Verify

Step over the first and last frame in both directions. Check that the selected chapter and the facts agree with the angle after quick changes. Drag on touch, use the arrow keys with focus on the product, open a close-up and return with Escape. Check labels, longer measurement values and keyboard focus at phone widths. Confirm clean frame changes with reduced motion.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[SpaceX](https://www.spacex.com/vehicles/falcon-9/) · [Official site](https://www.spacex.com/vehicles/falcon-9)

Drag the camera or use the arrow keys to rotate it in ten-degree increments. The lower arrows and dots turn directly to a feature. Open the detail to read individual markings and return to the same camera angle.

Child components used here include `turntable-with-fixed-macro-views`.
