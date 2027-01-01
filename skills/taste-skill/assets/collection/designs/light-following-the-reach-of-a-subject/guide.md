---
name: light-following-the-reach-of-a-subject
description: "Build an independent effect using light following the reach of a subject. Choose a photograph with a continuous subject edge and mark three to six landmarks in intrinsic image coordinates."
---

# Light following the reach of a subject

## Use the working template

A thin core of light follows the apex of a skater’s jump. The curve belongs to the original photograph, so the trace stays just clear of the rider in a tighter crop.

Move across the frame to chase the highlight. Edit the image-relative knots, crop, glow, base exposure and the two colors of the spill.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Mark the highest point of a gesture and add guide points either side in the uncropped image. Set the first and last x outside 0–1 to run past the frame edges.

## What to preserve

A bright flowing line clears the tips of a raised hand. A broad, soft spill falls on the surrounding warm photograph while the narrow center of the line stays almost white.

## Implementation

Choose a photograph with a continuous subject edge and mark three to six landmarks in intrinsic image coordinates. Offset each by the desired clearance along its local normal. Solve a smooth curve through the new points and extend both ends beyond the crop. Apply one shared cover transform to the photo, subject mask and line. Render a wide tinted spill, a tighter bloom and a thin core separately. Soften the spill where the silhouette falls in front. Optionally run a single brighter segment along arc length.

## Brand and content controls

Set image and depth masks, landmarks, clearance, line taper, falloff, hue, hotspot length, speed, crop focus and resting point.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Trace the edge of a surfboard in a blue dusk photograph with a short warm highlight trailing its nose.

## Acceptance check

Check square and wide crops. Look for intersections with important features, glow leaking past the matte and hard cutoffs at the image edge.

## Reference

[MyHealthPrac](https://www.myhealthprac.com/) · [Awwwards](https://www.awwwards.com/sites/myhealthprac) · Site of the Day · Jul 11, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Elfer · Lichtband

Follow the thin connecting band between the two rear light housings, with a red highlight registered to a photograph of a 992.

Map points to the feature on the original image, in 0–1 fractions. Adjust focusX, focusY and zoom to frame it. Keep the line narrow and tune bloom and exposure against the photo.

Show the continuous high line between the two rear light housings, the shape that identifies the model.

### Shoal · Schirmrand

Follow a light along the actual rim of the orange bell. Select the red tentacles or the white oral arms to follow another line on this photograph.

Use the same image as the cover. Set points from the uncropped landmarks in features. In the 58% by 45% tile set zoom to 1/.58, focusX to zero and focusY to .29/.55. Keep exposure at one. Advance the light by distance along the landmarks. Use the scroll mask on the bell and the timed sweep on a new selection. Tune bloom, width, opacity and colors on the original.

Locate three body parts in context and open a closer look without losing the source animal.
