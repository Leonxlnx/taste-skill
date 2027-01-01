---
name: color-steps
description: "Construct a precise stepped color field from brand stops for a divider, image bed or reveal."
---

# Stepped color bands

Pick the edge the effect grows from and the tonal direction of the composition. Let the background color of the neighboring layout be an actual ramp endpoint. Make the field wide enough to read as a continuous plane.

## Construction

For each of n intervals calculate the two bounds from the unrounded cumulative proportion. Round both independently at render resolution. This covers the full strip even when its height does not divide evenly. Interpolate the RGB channels between stops and hold a constant color throughout each interval. Keep the number of source stops separate from the number of rendered bands. Align the last boundary with the neighboring image or content edge.

## Adapt to the project

Expose steps, colors, reverse, bandHeight, align, offset and speed. Begin with paper, a middle tint, the primary color and a deep version of the primary. Replace the darkest end with a true ink color for constrained print palettes.

For a wraparound print, turn on corner. The same run now folds at a right angle, referenced to the shorter side. Flip X or Y to move the angle. A shorter bandHeight leaves the last ink as a larger field. If the photo already has a strong diagonal, put the joint on that diagonal. The turn in Formtag is based on the printed credential and the nested corner transition of [Chande Bootcamp](https://www.awwwards.com/sites/chande-bootcamp-2026).

## Example

A six-color coastal report can run three shallow mist tints into two sea tones and one deep marine band. Align it with the lower edge of panoramic photographs and reverse the order for the end of the sequence.

## Check

Check fractional heights, three steps and many steps. Remove one-pixel seams. A still frame must form a coherent ramp. Do not let the lightest band disappear over an equally light full-bleed photograph.

## Reference

A small set of horizontal bands progresses from pale to dense color.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/4969acfc-92cb-4028-aa8e-daff8c5fe7e6)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Voxtral · Jour

After the download links the orange stage light steps back to the tone of the morning sky.

Choose the first tone beside the preceding surface and the last near the colour of the next section. Use a small even number of intermediate hues for a hard step.

For a scroll transition, keep the pattern static and expose one band after another with an inset clip. End with the last tint touching the paper.

### Formtag · Falzwinkel

Mirror the stepped ink bands around a diagonal. The right angle on the printed pass grows past the edge as you leave the cover.

Set corner to turn the same color steps through 90 degrees. Match the reach of the bend with bandHeight and position it with flipX and flipY. Reverse the palette on a narrow cover so the fabric crosses a contrasting ink.

Extend a shape already present on the badge into the photograph.
