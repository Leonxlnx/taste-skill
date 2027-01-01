---
name: a-reel-alternating-real-device-silhouettes
description: "Build an independent gallery using a reel alternating real device silhouettes. For each object accept its cutout, a screen mask or four screen corner coordinates and media."
---

# A reel alternating real device silhouettes

## Use the working template

Architecture photographs appear on a row of foldable and conventional phones. A measured aperture controls each shot. The screens have the same optical height despite their different proportions.

Replace the screen media and measurements together or separately. Adjust reflection strength, light falloff, spacing and the center device.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Case files use a transparent opening. For a different frame, enter its width divided by height as aspect and measure x, y, width and height in fractions of the outer image. Radius uses the full height.
- Rotate a device in ninety-degree increments. The photograph remains upright. Edit Focus for the horizontal crop of each scene.

## What to preserve

A compact horizontal group alternates a square scene, tall phone, wide desktop setting, second phone and a camera back. Each screen contains its own example. All five silhouettes share one visual height.

## Implementation

For each object accept its cutout, a screen mask or four screen corner coordinates and media. Scale by the visual height of the object, determining the width from its unaltered proportions. Map media into its screen rectangle before compositing the hardware rim and reflections. For photographed angled screens use a projective transform derived from the four corners. Arrange the group on one optical centerline and allow scrolling to the remaining objects.

## Brand and content controls

Support device assets, screen polygons, URLs or local stills, per-screen fit, focal point, rhythm, total height, corners and action callbacks.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Show one photography workflow across a viewfinder, a tablet, a desktop monitor and a small proofing display.

## Acceptance check

Inspect bezels and corners at high zoom. Keep media clipped during resizing and load animation only for a visible, selected item.

## Reference

[ProtoPie](https://www.protopie.io/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
