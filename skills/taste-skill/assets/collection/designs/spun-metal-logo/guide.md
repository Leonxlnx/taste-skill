---
name: spun-metal-logo
description: "Apply a spun metal finish to an uploaded mark or live lettering. Move the reflection with the pointer or keyboard."
---

# Spun metal logo

## Use the working template

A radial brushed finish follows the edges of a supplied mark or live lettering. Two sets of reflected colors sweep over its face and bevel while openings stay clear.

Move the pointer, drag or use the arrow keys to tilt the light. Escape returns to the starting angle. Replace the image or choose Text in Mode to set live lettering.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply an isolated PNG or WebP with transparent edges. Auto can also read a dark mark on light paper or the reverse. If it picks the wrong side, select Dark or Light and adjust the threshold.
- Choose a shadow, midtone and highlight for each of the two reflections. Match the sets for a single metal. Set speed to zero to light the mark only on interaction.
- For an overlay, enable transparent. Set follow to false if another control needs focus.

## What to preserve

The ElevenLabs samples fold broad reflected colors and a sharp highlight toward an off-center point. Carry that contrast into a single silhouette. Let the mark determine the outer contour, the openings and where the light turns at the rim.

## Implementation

Draw the source into a mask, keep the antialiased edge and trim empty margins. Fit its bounds uniformly inside the parent. Blur coverage at two radii and use the height differences across adjacent pixels to estimate surface slopes and the narrow polished lip.

Reflect two sets of colors around an offset axis. Bend the reflections at the bevel and keep the fine concentric machining marks fixed while the light turns. Clip the result with the original mask so counters and holes remain open. Retain the software rendering path for contexts without WebGL2.

## Brand and content controls

Choose Image in `mode` and supply a local or canvas-readable `image`. A transparent cutout gives the most control. For an opaque one-color logo on plain paper, specify the mark polarity with `mask` and refine `threshold`. For Text, set a short `text` string, `font`, `weight` and `tracking`. Set `label` to identify the mark and describe the light control.

Start with `scale` near 0.8 and a narrow `bevel` on delicate marks. Position the reflection with `angle` and `offset`, then adjust `bend`, `crease` and `brushing`. Pair `transparent` with the host background or choose `paper` and a subtle contact `shadow`. A transparent output omits that shadow.

## Example adaptation

For an instrument maker, use a transparent monogram with dark blue steel in one reflection and warm copper in the other. Try the same settings on a wider wordmark. Lower the bevel until the narrower strokes show a flat center.

## Acceptance check

Check a solid shape, an outline and a word with counters. Verify that holes stay open over a contrasting background and proportions hold after a resize. Test at icon size, then use touch, arrows and Escape. Under reduced motion the light should respond directly with no idle rotation. Call the returned cleanup function before remounting.

## Reference

[ElevenLabs](https://elevenlabs.io/voice-library) · [Mobbin](https://mobbin.com/sites/sections/b0d2a13f-e18f-430a-8840-42b354c9cc0e)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
