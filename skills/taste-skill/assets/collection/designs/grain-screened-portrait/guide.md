---
name: grain-screened-portrait
description: "Build an independent effect using grain-screened portrait. Crop a supplied portrait with space around the crown."
---

# Grain-screened portrait

## Use the working template

A seeded two-ink portrait uses measured black and white points from the source image. Coarse and fine thresholds give skin a powdery texture while holding connected shadows.

Move across the print to change exposure and move up to increase pressure. Use the controls to set grain size, clumping, inks, border and paper rotation.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Check the eyes at final output size. Lower ink pressure before increasing the grain frequency when the shadows close up.
- The threshold field stays stable while settings move, avoiding flicker.

## What to preserve

A tightly cropped monochrome portrait sits on an intense yellow surround. The background and midtones break into visible peppery dots, while hair, brows and jacket seams retain dense black shapes.

## Implementation

Crop a supplied portrait with space around the crown. Convert it to luminance, stretch the range between robust shadow and highlight percentiles and use a gentle S curve to preserve facial planes. Compare ink coverage to a seeded, evenly dispersed noise field at the intended print resolution. Increase dot clustering in middle grays while retaining connected shadow masses. Composite the two inks on a rectangular ground with a clean saturated margin.

## Brand and content controls

Expose face position, tonal curve, grain pitch, ink pair, surround color and border ratio. Adjust the grain at each output size so the eyes keep their definition.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A dance program prints rehearsal portraits in near-black violet on pale stock with a persimmon surround.

## Acceptance check

Compare the eyes and mouth with the original at 180 pixels wide. Use stable sampling on resize to prevent flicker and retain the original descriptive alt text.

## Reference

[Figma](https://www.figma.com/de-de/blog/the-visual-identity-behind-config-2026/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
