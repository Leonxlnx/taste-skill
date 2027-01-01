---
name: a-metric-held-inside-a-product-opening
description: "Frame a measurement inside a product opening and move the reading below the product when space is tight."
---

# A metric held inside a product opening

## Use the working template

A rotating metal band frames an HTML reading. A rounded 3D cross-section catches studio reflections. The measured free width accounts for both the bore and the depth of the band. The type moves below the product when the opening closes.

Change the reflective finish, wall, bevel depth, light colors, pose, speed and type. For your own object, supply a straight-on cutout and register a safe inner rectangle with the four hole controls.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the pose control with speed at zero for a fixed viewpoint. The supplied dimensions illustrate content and do not infer a measurement from a photograph.
- The software fallback uses nested elliptical paths. If you replace the rendering with a custom image, register the position and safe dimensions as fractions of its complete bounds.
- Font sets the reading and unit. Caption font sets the descriptive label both inside the opening and below the product when space is tight.

## What to preserve

A dark product turns from an oblique view to a frontal one. Its inner contour becomes a frame around a short weight reading on a white field. Another angle reveals the depth of the housing.

## Implementation

Keep the value, unit and caption as HTML. Fit both font families to the available opening as the ring turns. For a replacement image, register the opening center and size as fractions of the complete image. When the opening is too small, reserve space beneath the product and keep the label on the same line as the value.

## Brand and content controls

Set the value and unit in the main font. Choose the caption font for the descriptive label. Measure both faces before fitting the text into the opening or the lower row. Adjust the safe area, angle and speed for each product.

Use the supplied product dimensions as the source for the reading. The image controls only position and fit.

## Example adaptation

Frame the measured clear aperture of a photographic lens in a front-on view of its housing.

## Acceptance check

Test localized units, large numbers, a narrow opening and reduced motion. Show the measurement outside the image whenever it cannot fit reliably.

## Reference

[Ultrahuman](https://www.ultrahuman.com/de/ring/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
