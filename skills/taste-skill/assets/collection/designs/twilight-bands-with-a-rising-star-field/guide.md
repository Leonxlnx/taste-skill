---
name: twilight-bands-with-a-rising-star-field
description: "Build an independent background using twilight bands with a rising star field. Map progress to a series of sky palettes in perceptual color space."
---

# Twilight bands with a rising star field

## Use the working template

A high warm atmosphere drifts into a deeper green-blue twilight. The star field is stable. Small lights appear as the sky below them darkens.

Scrub through the changing sky with the progress slider. Adjust the star count, cloud angle, veil and independent dawn and night colors.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose three stops for the first sky and three for the second. Progress blends the corresponding pairs.
- Set speed to zero to use progress as a scroll value. Seed changes the star pattern.

## What to preserve

Three positions on the page move from a pale warm sky to an oblique veil of violet clouds and then to a dark green field. Fine lights appear high in the frame and leave the warm edge almost clear.

## Implementation

Map progress to a series of sky palettes in perceptual color space. Warp the intermediate stops with a wide, stretched noise field rotated towards a vanishing point. Sample a higher frequency at low opacity inside the midtones to break up the veil. Give each light a stable position, a size in physical pixels and a luminance threshold. Reveal lights by comparing that threshold with the sky directly beneath them. Cache the grain and constellation across frames.

## Brand and content controls

Set any number of palette stages, direction, atmospheric thickness, contrast, light density, exclusion zones, seed and progress source.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Use chalk, marine blue and a faint copper haze to carry visitors from the morning to the night program at a coastal festival.

## Acceptance check

Scrub forward and backward to the same point and compare. Check for color banding and maintain label contrast at every stage.

## Reference

[Adaline](https://www.adaline.ai/) · [Awwwards](https://www.awwwards.com/sites/adaline) · Site of the Day · Jul 31, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Zisch · Mittag

The light sky takes its colour from the tiny ice crystals and the blue stripes on the juicer.

Keep the two colour ramps within daylight and set stars to zero. Place the hand on a separate transparent layer.

A soft shift in the light keeps the red fruit and the cream wordmark legible.

### Wolken · Streulicht

Moving shade behind three cloud layers in temperate latitudes.

Take a pale horizon and two darker colours from the same sky. The example uses no stars. Lower the opacity of the two crossfading photographs above the gradient to let daylight pass through the gap.

The sky remains continuous across high cirrus, a bank of altocumulus and a low valley. It carries the palette while the height remains legible in HTML.
