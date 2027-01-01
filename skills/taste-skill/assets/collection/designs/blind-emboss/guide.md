---
name: blind-emboss
description: "Build a movable light over blind embossed or debossed lettering and transparent artwork. Fit the impression to a textured surface and export stills."
---

# Blind emboss

## Use the working template

A movable light reveals a mark pressed into leather. The grain follows the bevel and smooths under pressure. Use the same light to compare a raised impression with a recessed one.

Move the pointer or drag to rake the light across the mark. Tap or press Space to reverse the impression. Left and right rotate the light. Up and down change its elevation. Escape restores the original settings.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose lettering or supply a mark in Image. Auto detects transparency and light or dark backgrounds. For a solid mask, choose alpha.
- Set the surface color with Paper. The three swatches tint shadows, highlights and the leather. Replace Media with a seamless texture, or turn texture down to zero.
- Keep bevel narrow for fine counters. Raise depth for steeper sides and adjust gloss to widen or tighten the reflected light.

## What to preserve

The light reveals the sides of each impression. One side catches a fine reflection and the opposite side casts a wider shadow. Surface grain continues through the edge and becomes smoother where the die presses into it.

## Implementation

Use the visible bounds of a mark or the actual glyph bounds of a word. Fit the rotated bounds inside the parent. Render the coverage into a height field and round the edges at two scales. Derive normals from neighboring heights and add fine variations from the texture before shading. Reversing the impression inverts the slope of the mark while the grain keeps its orientation.

Rebuild the field after a size, font or asset change. During interaction reuse its normal indices and update the directional light, reflected highlight and cast shadow together. Set `speed` to zero for a stationary lamp. Set `follow` to false for an illustration with no focus target. Respect reduced motion and call the disposer before replacing a mount.

## Brand and content controls

Set `image` to a transparent mark. Leave it empty for `text` or select `mode` of `type` to compare the lettering without clearing the file. On opaque artwork use `dark` for dark shapes on light ground, or `light` for the reverse. Adjust `threshold` to retain fine strokes. Set `font` to a CSS family stack and make that face available to the page before export. Set `label` to the name of the mark.

Adjust `depth` and `bevel` as fractions of the short side. Choose `deboss` for a recessed stamp or `emboss` to raise the face. The lamp uses `angle` in clockwise degrees from the right and `elevation` in degrees above the material. Increase `gloss` to tighten the reflection and `highlight` to brighten it. Use a seamless material image in `media`. The renderer reads its brightness for surface detail and uses the selected colors for the finish.

Dispatch `embossset` on the mount root with a partial detail object such as `{ angle: -55, elevation: 25, relief: 'emboss' }`. Add `animate: true` for a smooth lamp change. The bubbling `embosschange` event supplies all three final settings. Save those values into options to reproduce a chosen light angle in a still.

## Example adaptation

Press the initials of a stationery buyer into a leather cover. Replace the initials with the workshop mark to compare how thin lines reflect under the same lamp. The included texture is [Leather Red 02](https://polyhaven.com/a/leather_red_02) by Rob Tuytel via Poly Haven, CC0.

## Acceptance check

Compare a long word and a transparent mark with open counters at 320 pixels. Check the raised and recessed versions with light from opposing directions. Look for grain inside the stamp, a clear edge in both light and dark palettes, keyboard focus and a stationary image with reduced motion.

## Reference

[Mercury](https://mercury.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
