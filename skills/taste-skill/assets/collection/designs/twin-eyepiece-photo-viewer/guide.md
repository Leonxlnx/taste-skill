---
name: twin-eyepiece-photo-viewer
description: "Build an independent gallery using twin eyepiece photo viewer. Cut two vertical rounded rectangles from a shared faceplate."
---

# Twin eyepiece photo viewer

## Use the working template

A dark green stereo slide viewer with a partially exposed circular reel. Two apertures advance in sync, with a small adjustable horizontal offset.

Press either window to move forward or back, swipe or use the keyboard. Change lens spacing, crop, case material, parallax and slide labels.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each channel uses the same photograph with a slightly different crop. This provides a subtle shift without claiming actual binocular depth.
- Use one horizon line per slide to make the shift clear. The working selector is the numeral between the two wells.

## What to preserve

Two inset windows display the same photograph side by side within a red housing. The bottom arc of a picture reel peeks out at the top. A small circular counter accompanies changes from an accessory to a portrait.

## Implementation

Cut two vertical rounded rectangles from a shared faceplate. Give each a lightly bowed edge and a soft inner shadow. Feed both apertures from one decoded image, duplicating its object position exactly. Position a thumbnail disc behind the plate so only its bottom edge is visible. Advance both views, counter and disc angle from the same slide index.

## Brand and content controls

Provide slide order, per-photo focal point, housing finish and window separation. Determine the disc step from the number of pictures.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Use amber goggles and six microscope images for a science museum field kit.

## Acceptance check

Make one image accessible and hide its duplicate. Keep both windows in sync during loading and switch to one complete aperture at very small widths.

## Reference

[Miu Miu](https://immersivebags.miumiu.com/) · [Awwwards](https://www.awwwards.com/sites/miu-miu-a-house-that-we-shaped) · [Recording](https://www.awwwards.com/inspiration/viewmaster-interaction-miu-miu-a-house-that-we-shaped) · Site of the Day · Aug 25, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
