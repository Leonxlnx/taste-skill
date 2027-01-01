---
name: masked-portrait-reveal
description: "Build an independent gallery using masked portrait reveal. Shoot paired portraits with locked lighting, lens, crop and background."
---

# Masked portrait reveal

## Use the working template

Photographs hang from fine radial threads. A chosen contact print moves forward and the coarse mosaic over it resolves to reveal the portrait.

Click a portrait, drag through the collection or use the keyboard. Supply a second photograph for the concealed state, control mosaic density and change the spacing between side clusters.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use backImage for the concealed pose. When empty the component downsamples the revealed image into a coarse color study. It never writes to the original file.
- The seed only affects the small prints. The large print remains centered and switches immediately under reduced motion.

## What to preserve

Portraits in matching animal masks cluster on either side of an empty frame, connected by fine threads. A chosen portrait moves to the center, enlarges and shows the person holding the mask away from their face.

## Implementation

Shoot paired portraits with locked lighting, lens, crop and background. Keep body position stable and change only the prop pose. Place thumbnails in two loose bounded groups with slight overlap. Draw thin SVG lines from their centers beneath the photographs to the central target. When a visitor drops or selects one, interpolate its measured rectangle into the frame, then play the reveal clip or crossfade between matched poses. Set the name below.

## Brand and content controls

Accept two images or a short clip per person, focal coordinates, caption, prop theme and cluster seed. Use fewer visible thumbnails when space is tight.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Introduce a pottery collective by lowering oversized clay vessels to reveal each maker.

## Acceptance check

Support tap and keyboard selection. Cancelled drags restore the original positions. Announce the selected person once.

## Reference

[TRIONN](https://trionn.com/) · [Awwwards](https://www.awwwards.com/sites/trionn-2) · [Recording](https://www.awwwards.com/inspiration/draggable-team-drag-a-member-to-identify-trionn-1) · Site of the Day · Jul 27, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
