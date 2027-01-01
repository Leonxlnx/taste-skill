---
name: staggered-strip-boundary
description: "Build an independent effect using staggered strip boundary. Split a single mask into equal vertical strips with shared integer boundaries."
---

# Staggered strip boundary

## Use the working template

Two architectural photographs meet along a stepped cut. A fine trail of exposed paper follows the leading edge. A solid mode allows the same transition to connect colored surfaces.

Scrub the join horizontally. Change the number of steps, delay spread, softness between neighbors, paper gap, seed and reveal direction. Switch on Cutout to reveal registered transparent images with the page visible behind them. The host emits wipe:ready after both plates are decoded and drawn.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set edge to zero for a direct image-to-image wipe. Use reverse to make the new surface enter from above.
- Switch off showMedia when your host supplies flat-color sections.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.
- With Show media on, choose Cutout to keep the transparency of your own images and set Edge to zero for a direct cut. Use two views from a locked camera and place the cast shadow behind the stage. Mount your fallback image first, then switch to the canvas on wipe:ready.

## What to preserve

A light background gives way to a dark one along a stepped edge. The steps have unequal heights and travel from the bottom together. A second edge gradually exposes the next light field.

## Implementation

Split a single mask into equal vertical strips with shared integer boundaries. Start each strip after a seeded delay and let it accelerate through the same distance. Limit displacement between adjacent strips with one smoothing pass. Hold the leading edge for a brief interval at the center, then complete every strip and clear the mask.

## Brand and content controls

Supply the two content layers, number of strips, maximum height difference, delay seed and direction. Keep the two layers aligned to the same viewport and remove inert controls when their layer is covered.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Transition a light contact sheet into a dark photo viewer with 17 cuts rising over 580 milliseconds.

## Acceptance check

Check progress at zero, halfway and one for one-pixel seams. The active layer gets keyboard focus only after the reveal, immediately with reduced motion.

## Reference

[Maria Vasilyeva Portfolio](https://www.mariavasilyeva.com/) · [Awwwards](https://www.awwwards.com/sites/maria-vasilyeva-portfolio) · [Recording](https://www.awwwards.com/inspiration/about-scroll-animation-maria-vasilyeva-portfolio) · Site of the Day · Oct 9, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Landing Office · Up and Over

The moving edge between Koen Sweers’ stair and Juan Pablo’s shadow turns the red handrail into a slice of daylight.

Start with two photographs that share a strong direction. Use a short band of the project colour to separate them, keep the speed at zero and send the scroll position to image:seek.

The projection supplies the progress, so a change of window or text size cannot shift the cut away from the work. Link to the finished wall text and offer the original beside it in the reader.

### Takt · Gehäusefarben

Two identical views of the keyboard trade the bright silver and deep blue frames in sixteen steps.

Shoot two finishes from the identical lens and camera pose. Supply matched alpha cutouts, choose a vertical step count and drive image:seek on selection.

An in-place change makes the key caps and case easy to compare.

### Klickzoo · Vom Plan zum Tier

Stepped columns change a three-model drawing into the studio group shot. The left, center and right subjects are kept in register as the camera passes the scene.

Generate an outline from the original three-model scene, then match the crop on both sides. Adjust the centre with pointerX, the spacing with count and the progression with stagger. For a chapter drive the opening through its host.

The same figures acquire colour and depth as the drawing clears. The transition turns a parts list into the three completed models.

### Pavé · Die Attacke

A photograph of the bunch gives way to the lone rider in Bersée through a staggered edge of orange.

Supply image and backImage with separate focusY, rearX and rearY. Set count, phase, stagger, edge and colors for the join. Keep speed at zero and follow off. Use image:seek with x as the page passes Orchies. Keep the full-view link in sync with the dominant photograph.

Show the transition from a packed road to one rider where the winning move took place.

### Dorothea Lange · Auf den Feldern

The narrow line of oil derricks gives way to the rows of people working in a carrot field.

Register image and backImage independently with focusY and rearY. Set count, phase, stagger, edge and seed to follow the direction of the furrows. Disable speed and follow. Send image:seek as the landscape enters, and keep both original links available. Match the large image button to the dominant exposure.

Move from a distant horizon to the scale of a work crew. Retain the distinct archive date and location for each field.

### Bündel · Zwei Gletscheraufnahmen

Two actual pictures with identical source names meet at a stepped seam. Their individual output names remain in view below them.

Provide image and backImage from a real same-folder collision. Set focusX, focusY, rearX and rearY for the crop. Adjust count, stagger, edge, phase and colors to shape the join. Keep follow off and send image:seek with x and y as the pair enters. Use the plain name comparison when previews are unavailable.

Make it clear that both originals survive a name collision and only the archive names change.
