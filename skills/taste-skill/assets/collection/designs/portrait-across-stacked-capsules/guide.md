---
name: portrait-across-stacked-capsules
description: "Build an independent gallery using portrait across stacked capsules. Make two horizontal capsules from one height unit and aligned centers."
---

# Portrait across stacked capsules

## Use the working template

Two interlocking strips act as one portrait mask. The coat is cropped to the rounded base and the hood projects beyond the upper edge. The palette and caption follow a winter editorial.

Tap, move across the portrait or use the arrow keys to shift the two layers in opposite directions. Replace the subject, align the crop, change the bands’ proportions and place the caption on either shoulder.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- For the sample, a cut line follows the visible outline of a CC0 photograph by Pete Bellis. A transparent image will use its own alpha instead. Set outline to an empty string for other images.
- Adjust centerX and centerY relative to the component. Subject width and height are determined by the image ratio and object scale. Use short captions that avoid the eyes.

## What to preserve

A cutout portrait crosses two touching rounded bands. The person’s head projects above the top edge while the torso follows the lower curve. Offset copies of the bands in blue and slate sit behind the subject. A pale message crosses the shoulder.

## Implementation

Make two horizontal capsules from one height unit and aligned centers. Use their union as the crop for the torso. Render the same image again through a small upper mask to let the head escape, keeping identical image coordinates. Offset a colored duplicate of each capsule behind the photo. Anchor a short translucent annotation to a shoulder landmark and leave the face clear.

## Brand and content controls

Accept a transparent subject, face and shoulder anchors, band ratio, layer offsets, accent palette and optional caption. Fit the subject from its visible bounds.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

A cycling club places a rider over ice and vermilion bands with a route badge beside the jersey.

## Acceptance check

Check the seam at the neck at fractional zoom. Preserve the outside curves and move the caption below the image when space runs out.

## Reference

[Intercom](https://www.intercom.com/) · [Mobbin](https://mobbin.com/sites/sections/f8366c4d-499a-493f-a830-c0905ef3833f)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
