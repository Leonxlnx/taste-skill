---
name: tilted-portrait-behind-a-hinged-headline
description: "Build an independent effect using tilted portrait behind a hinged headline. Set the portrait in a perspective container at a depth of one card width from the camera."
---

# Tilted portrait behind a hinged headline

## Use the working template

The image and the word sit on different projected planes with independent pivots. A clipped second print changes ink only at the actual intersection, even as the caption and photo tip in opposite directions.

Move in two dimensions to tip the paper. Edit the headline, ink pair, type weight, image crop, hinge depth and angle.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose a single short word or an intentional two-part lockup. Use a tall image with clear detail above and below the fold.

## What to preserve

A vertical card rocks around its center. The image and a much wider headline appear hinged to different depths. The slim overlap at the middle also changes ink as the card turns.

## Implementation

Set the portrait in a perspective container at a depth of one card width from the camera. Turn it up to 18 degrees around both axes with a damped pointer. Give the title a separate pivot near its lower edge, a smaller range and a longer settling time. Project the four media corners into the heading's local coordinates with an inverse transform to clip a lighter copy of the glyphs.

## Brand and content controls

Choose text, typeface, image, two ink colors, card shape, relative plane depths and tilt range. Size the headline from its longest line and center the image on its optical mass.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Run a heavy navy exhibition name through a portrait of a copper vessel, switching to pale peach over the photograph.

## Acceptance check

Verify alignment during resize and while a font loads. Hide the clipped twin from assistive technology and freeze the composition on touch.

## Reference

[MetaMask](https://metamask.io/) · [Awwwards](https://www.awwwards.com/sites/metamask) · [Recording](https://www.awwwards.com/inspiration/3d-parallax-interaction-metamask) · Site of the Day · Aug 13, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
