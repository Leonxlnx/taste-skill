---
name: baseline-sprite
description: "Place an interchangeable sprite or product silhouette on a responsive baseline with an optional frame sequence."
---

# Sprite on a baseline

Select a source with a clear contact point. Inspect the transparent padding around the frame and identify the physical foot, wheel or support. The baseline uses that contact point rather than the bottom of the bitmap.

## Construction

Split a horizontal sprite sheet into equal source rectangles. Measure the painted foot as a ratio within one frame. Set top = baselineY − paintedFoot × renderedHeight, and compute the x position from available travel after subtracting the frame width. If a deliberately pixelated rendering fits the brand, reduce the offscreen width first and scale it with smoothing disabled. Align the two surface colors and rule to the exact same row.

## Optional jumps

Use a nonzero `hopHeight` to make the frame leave its surface once per sheet cycle. Height is measured relative to one displayed frame. Arrange the strip from rest to crouch, rise, flight, landing and rest. The first 22% and last 27% stay planted. Only the flight phase moves horizontally. `speed` is the average number of container widths travelled per second. A zero height keeps the original level motion. A stationary single frame uses `frameRate` as jumps per second. Keep an individual jump readable at narrow widths and test the frozen first frame.

## Connect movement to a user action

Set `speed` and `frameRate` to 0 for an idle strip. To follow a click, scrubber or selection, send a `sprite:step` event to the container. Each event supplies an absolute pose and location. The sprite retains its state on resize, initial image decoding and tab changes. Sending the event without detail returns to the starting position.

```js
root.dispatchEvent(new CustomEvent('sprite:step', {
  detail: { frame: 2, position: 0.6, lift: 0.35 }
}))
```

Frames start at zero. Position is a fraction of the parent width and lift is a fraction of one frame height, positive upwards. Under reduced motion, send only the final resting pose. Make time-based movement pause on a hidden page. Remove any external animation callbacks when unmounting.

## Adapt to the project

Expose image, alt, above, below, line, lineWidth, baseline, foot, position, size, pixels, frames, frameRate, speed and flip. Flip the silhouette only when the object has no readable text or directional trademark. For original brand art retain the approved aspect ratio and proportions.

## Example

Use a supplied four-frame delivery vehicle. Measure the tire contact at 90% of the frame and anchor it to a low rule. Keep the direction fixed with eight frames per second. A static product can use frames = 1 and speed = 0.

## Keeping a vehicle on a pictured track

In the Voxtral example, replace `sceneImage` and `image` separately. Choose a level surface across the full picture. Take the y-coordinate of the road in the source image and divide it by the image height. Use this as `sceneLine`. Choose where the road belongs in the viewport with `baseline` and set `sceneX` between 0 and 1 to keep a landmark in the crop. Adjust `foot` at the wheels of the sprite and set `hopHeight` to zero.

With a picture, `size` is a fraction of the full scaled landscape width and the movement wraps when the entire sprite has departed. The background keeps its aspect ratio and registration across rotations. Clear `sceneImage` to get the flat two-tone version. For a changing external backdrop like the two scenes of the example page, fix the horizon and use a transparent ground on top of it.

## Check

Check 1× and 2× density, transparent padding, a one-frame source and a stationary asset. Keep the ground contact consistent through every animation frame. Select a complete representative pose when reduced motion is requested.

## Reference

A tiny illustration rests on a sharp boundary between two horizontal colors.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/4969acfc-92cb-4028-aa8e-daff8c5fe7e6)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### sprung · Papierausgabe

An eight-frame frog jumps as the printer feeds a slip. Its toes land on the shadow directly above the caption. The live code has its own unbroken white square.

Use eight equal 64-pixel frames with the feet aligned at row 58. Match the size to the narrow side of the slip and keep the backdrop transparent.

Use sprite:step with playback stopped. Move through crouch, launch, flight, reach and landing once per printed slip. Reduced motion keeps the final pose.

### Nordkai · Die Inselfähre

A ship on a horizontal crossing. The mark on the hull is the same one visitors see on the pier.

Supply one transparent side view or a horizontal sequence with equal frame widths. Set pixels high for printed details, then fit the bow and stern inside the width of the narrowest view.

Use speed for a crossing that repeats. On a page, set speed and frameRate to zero and send sprite:step with position and lift from a scroll event. Align the baseline with the lower edge of the hull.

### Voxtral · Pont du matin

The recording opens with a train crossing a Paris bridge. The night train returns from the other side.

Choose a side view on a transparent ground. Align the foot of the train with the top edge of the rail and turn off the jump. Use a single frame when the chassis should glide.

Try sceneImage with a landscape and put sceneLine at the rail in that file, as a fraction of its height. Set baseline to the desired height in the output and sceneX to the point to keep when cropping. The train scales with the landscape. For the two-colour version, remove the landscape and choose the two fills. Negative speed reverses travel.
