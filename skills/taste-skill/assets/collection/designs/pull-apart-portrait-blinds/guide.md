---
name: pull-apart-portrait-blinds
description: "Build an independent effect using pull-apart portrait blinds. Cover one fixed image with a continuous slatted distortion layer."
---

# Pull-apart portrait blinds

## Use the working template

A winter portrait sits behind a stack of fluted glass. Moving the aperture clears both the distortion and the cool tint, restoring the original color around the focal detail.

Move vertically or use Up and Down to guide the opening. Left and Right control where the ribs bend. Adjust the glass count, bow, refraction and size of the clear area.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the zoom and focal position to align the first aperture with a detail such as the eyes. Set speed to zero to hold this starting point.
- The software version uses moving refracted scanlines instead of a WebGL texture.

## What to preserve

Horizontal ribs cover a large grayscale animal portrait. The ribs bend and bunch as the pointer travels vertically. A clear opening moves across the face and brings a glowing visor and fine whiskers into focus.

## Implementation

Cover one fixed image with a continuous slatted distortion layer. Compute a rest position for each horizontal edge, then repel edges above and below the pointer by a distance that decays away from the contact band. Modulate that displacement across x to bow the slats. Draw a crisp upper glint and a broad dark falloff per strip. Sample the source with a slight vertical offset within each rib and leave the opened band optically clear.

## Brand and content controls

Set rib pitch, drag resistance, aperture width and accent illumination separately. Match the rest opening to an image focal point.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Reveal the enamel center of a red racing helmet beneath twenty cool gray ribs.

## Acceptance check

Constrain adjacent edges to stay ordered. Include a keyboard-operated reveal slider and a still image option.

## Reference

[TRIONN](https://trionn.com/) · [Awwwards](https://www.awwwards.com/sites/trionn-2) · [Recording](https://www.awwwards.com/inspiration/interactive-lion-drag-the-strips-with-sound-trionn-1) · Site of the Day · Jul 27, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
