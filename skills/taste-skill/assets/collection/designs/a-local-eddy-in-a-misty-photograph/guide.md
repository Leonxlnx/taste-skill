---
name: a-local-eddy-in-a-misty-photograph
description: "Build an independent background using a local eddy in a misty photograph. Use a single overscanned image as a texture."
---

# A local eddy in a misty photograph

## Use the working template

A small disturbance curls into the treetops. Only a disk around the gesture is resampled, so the surrounding photograph and sky stay still. The selected photograph is credited with the export.

Move across the image to disturb the foreground. Adjust the depth falloff, strength and lens size or provide a grayscale depth map.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- White areas of the optional map receive the greatest displacement. The original photograph and map should have the same aspect ratio.
- Set drift to false to let the landscape stay still between gestures. The pivot values position the automatic loop.

## What to preserve

A forest recedes into gray mist. A small curl bends the treetops near the bottom right and then dissipates. The rest of the landscape stays almost still.

## Implementation

Use a single overscanned image as a texture. Track a low-resolution displacement field in image space. Apply a short tangential impulse along each pointer segment, carry the field forward by its previous velocity and damp it toward zero. Attenuate the disturbance with a soft depth mask so foreground detail twists more than the sky. Composite sharp text above the field.

## Brand and content controls

Offer still image, optional grayscale depth, strength, radius, decay, crop focus and maximum offset. Scale the gesture in CSS pixels and cap velocity after idle time.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Refract a foggy harbor behind a ferry schedule, confining the strongest movement to reflections in the lower half.

## Acceptance check

Ensure there are no repeated edges on a fast diagonal stroke. Clear the field on resize and leave the photo undistorted for reduced motion.

## Reference

[IZANAMI](https://izanami-official.com/) · [Awwwards](https://www.awwwards.com/sites/izanami) · [Recording](https://www.awwwards.com/inspiration/fluid-izanami) · Site of the Day · Jul 18, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
