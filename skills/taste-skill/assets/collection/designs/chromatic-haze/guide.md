---
name: chromatic-haze
description: "Paint a brand-derived multicolor light field with curved regions of color, controllable softness and fine grain."
---

# Chromatic haze

Name the intended foreground and protect its contrast. Pick a dominant light, a shadow color and a small set of intermediate accents from actual brand material. Decide where the highest-contrast transition may appear relative to the headline or product.

## Construction

Build a small offscreen radiance field. Rotate normalized coordinates around the center and compensate for the aspect ratio before computing weights. Blend broad overlapping sources with gently bent distance contours. A low-frequency remap can make the boundaries flow. Keep the darkest source localized enough to anchor the gradient. Upscale with a soft filter, then apply a separate seeded fine-grain tile at display resolution. Never scale the noise with the field.

## Adapt to the project

Expose the eight color stops, angle, scale, grain, seed, softness and speed. Work perceptually when deriving pale and deep tints. Preserve the client’s exact solid color elsewhere in the layout. For motion, move the light sources slowly rather than animating the high-frequency grain.

## Example

For a night map, place petrol and deep blue at the edges, sea-glass in the center and a single dim apricot source above the horizon. Rotate the field to leave dark space under the title. Sample both corners and the center under real type.

## Check

Inspect an exported still at full size for seams and banding. Compare landscape and phone crops for foreground contrast. Regenerate on meaningful resize, avoid allocating full-resolution fields every frame, and make the reduced-motion version deterministic.

## Reference

The reference frames a product image with a still, softly textured field that darkens toward the top edge.

[Cursor](https://cursor.com/) · [Selected source](https://mobbin.com/sites/sections/23a0ec9e-1caa-4064-bd38-596e34a72da5)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Taste · Licht

Extract tonal transitions from one pigment and keep the field soft behind the type.

Supply eight values in colors from the darkest edge to the center glow. Tune softness before angle or scale. Increase grain only if smooth tonal transitions need it. Place the densest light away from the label.

Let a visitor judge the softest version of the chosen color on a dark ground.
