---
name: stepped-duotone-overprint
description: "Build an independent effect using stepped duotone overprint. Convert a scene to a luminance map and raise contrast toward paper white."
---

# Stepped duotone overprint

## Use the working template

An editorial workspace is registered to two spot plates. A third, deeper ink develops where the sequence of stepped overprints crosses the subjects.

Slide the boundary across the photograph and adjust the staircase vertically. Set the number of impressions, offset, overprint, ink and stock.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use colors with distinct value as well as hue. Keep enough unprinted paper in the highlights to read the stepped overlaps.

## What to preserve

A continuous event photograph passes through broad amber and blue fields. A staircase of overlapping blue rectangles deepens the central portrait while bright areas of the building fall away to the white paper.

## Implementation

Convert a scene to a luminance map and raise contrast toward paper white. Register three ink separations to that map. Clip the outside separations with vertical edges and build the middle one from adjacent equal-width columns of different heights. Set the middle column above the subject and shorten its neighbors in whole steps. Multiply the patches through the darker tones, scattering pigment with independent fine noise per ink. Keep a few bright areas completely unprinted.

## Brand and content controls

Accept an image, anchor points for faces or objects, a paper swatch, three inks, step width and grain density. Recalculate the masks after each responsive crop.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A cycling club can print a race start in violet, sea green and warm yellow, with a staircase around the leading rider.

## Acceptance check

Inspect facial details at small sizes. Ensure mask edges change density without shifting features across the seam. Use a single image description.

## Reference

[Webflow](https://webflow.com/webflowconf)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Landing Office · The white column

A two-ink study and the final poster stay together. The strip of white continues the upright in Declan Sun’s photograph.

Use one source image for both impressions. Match the first pigment to the title blocks. Keep a second, deeper ink for the interior shadow and a warm unprinted ground.

Reserve room for the enlarged proof at the left of the poster. At small sizes put the text underneath and show the entire red title. A quiet view still includes both impressions.
