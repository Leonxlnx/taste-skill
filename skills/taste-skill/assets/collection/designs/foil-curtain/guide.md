---
name: foil-curtain
description: "Build a curtain reveal for an image, mark or independent layer. Let the visitor control the opening and keep the subject steady while the foil moves."
---

# Foil curtain

## Use the working template

Two banks of foil strands part around a photograph or live content. The opening, gathering point and crop can move independently. Each strip twists in the same reflected light.

Drag horizontally to part the foil. Tap or use Space to switch between covered and open. Use the arrow keys to adjust, Home to cover, End to uncover and Escape to reset.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose Transparent to place the foil over a live element. Switch Interactive off to allow clicks through the overlay.
- Make the first three colors the metal’s deep shade, midtone and white point. The final three tint brief flecks of light.
- Use zero speed for a static surface. Dragging and the keyboard still work.

## What to preserve

The Spotify reference puts a solid mark in front of many narrow hanging strips. Each strip reflects the same lights, but turns on a different axis. Tiny bursts of color happen only at the folds. Keep the material legible in grayscale before introducing color.

## Adaptation

This version places two sides of the foil in front of a photograph. Their inner edges leave a quiet area around the subject. Drag to draw the material aside. Replace the picture and adjust the opening independently. A solid color or a transparent background also works. The image is a local example with its own credit. Use a photo supplied by the brand or an appropriately licensed file.

## Placing the subject

1. Set opening to 1 to compose the subject on both a phone and a wide screen. Start with cover for a photograph or contain for a transparent object. Move focusX and focusY toward the point that must survive the crop.
2. Place the split over the subject. Set the gathering height close to its widest part. Raise drape until the strips form two curved edges. Lower it toward zero if the curtain must open straight.
3. For an overlay above live HTML set backdrop to transparent. Turn interactive off for links or controls below the surface. Keep their labels and focus rings clear at all widths.
4. Choose related tones for shade, middle gray and reflected light. The next three colors are fleeting highlights. Reduce spectrum before muting the whole palette. Shorten a few strips with length. Increase density to limit gaps.
5. For a print frame set speed to zero. For an animated treatment, use very little breeze. Keep the subject in focus throughout.

## Interaction

Arrow keys adjust the amount revealed. Home covers and End opens it fully. Space toggles the two positions and Escape restores the original setting. The bubbling curtainchange event exposes detail.opening from zero to one. Store it if the surrounding page needs persistence. Never make essential content depend on this effect.

## Acceptance check

Compare the extreme positions and middle setting with a keyboard and a finger. Keep vertical page scrolling available. Check with reduced motion and disabled WebGL. Inspect the monochrome result at half size. Transparent areas must stay transparent when exported as a PNG.

## Reference

[Spotify](https://newsroom.spotify.com/2026-04-23/spotify-20-data-listening-trends/)
