---
name: an-embossed-watermark-made-from-bent-rules
description: "Build an independent effect using an embossed watermark made from bent rules. Rasterize the supplied mark to a shallow, smoothly blurred height field."
---

# An embossed watermark made from bent rules

## Use the working template

A brass-on-slate security engraving. Closely packed rules catch the light as they pass over the bevel of a user monogram, leaving a quiet lower edge.

Slide the light, change line density, the mark, sheet angle, fade, softness and the height of the impression.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Maintain enough space between reflected lines at the intended print width. Softer bevels are more forgiving of letterforms with closely spaced counters.
- Set Mode to Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Tune the threshold to keep counters open.

## What to preserve

Dense horizontal lines cross the upper part of a dark object. Their paths bend within a circular emblem, giving the impression of a pressed pattern under the top surface. The rest of the field remains nearly flat.

## Implementation

Rasterize the supplied mark to a shallow, smoothly blurred height field. Lay parallel lines at equal intervals and displace their samples according to local height. Adapt the displacement to line pitch so neighbors remain ordered. Offset a fine complementary highlight against the darker stroke to suggest embossing. Fade the entire engraving away from the upper edge and leave a clear zone for live type.

## Brand and content controls

Expose the mark or texture, crop, spacing, rule direction, amplitude, light vector, two ink colors, fade and typography reserve.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Press a topographic sign into a dark festival pass using parallel graphite lines and a narrow silver reflection.

## Acceptance check

Check at two pixel densities and several zoom levels. Downsample from a larger buffer or reduce the number of lines if fine diagonals shimmer.

## Reference

[Mercury](https://mercury.com/credit)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Nordkai · Wasserzeichen

The signal flag appears in an engraving of blue lines. A moving highlight brings out the edge of the N.

Choose an image with transparency and use Alpha for the mask. Vary relief and softness as a pair. The thinnest part of the mark should stay open.

Set the two line colors to the ink from the ticket and the color of the paper. Keep clear space on each side so the emblem reads along the horizon. Check at actual size for flicker.
