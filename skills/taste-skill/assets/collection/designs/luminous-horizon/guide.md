---
name: luminous-horizon
description: Create an edge-lit brand field with a bright elliptical pool and a fine etched matrix revealed by the light. Use for saturated backdrops that need a calm upper area and a luminous lower edge.
---

# Luminous horizon

## Set the light budget

Decide which edge receives light by looking at the intended placement of the content. Protect the headline and the smallest text with a clear patch of the field color. If a photograph or a footer crops the bottom of the composition, move the source to an exposed edge. Work in a local coordinate system with u along that edge and v measuring depth toward it. The same renderer can then be reflected or rotated into each placement.

Choose the unlit color first. The example uses a saturated violet. Choose a related halo with higher brightness and a warm, almost white core. Take the texture ink from a pale tint of the core. Plan the gradient by checking three samples on its axis, at the edge, a quarter of the way into the field, and at the intended text baseline. Vary the reach until the baseline sample is close enough to the unlit swatch for the real foreground to remain legible.

## Put the source outside the crop

Let S denote the length of the chosen edge and D the perpendicular depth. Use two radii that respond separately to the composition.

- Width A = min(0.44S, 1.53D) × spread × √scale.
- Height B = min(0.714D, 0.91S) × rise × √scale.
- Center the ellipse at (S × position, D + 0.135B). Its most intense point lies just beyond the image.
- For each local point, compute q = hypot((u − centerU) / A, (v − centerV) / B). A translated and scaled radial gradient in Canvas 2D performs the same calculation in one draw.

Use these starting samples for the radial profile. Interpolate between them. The percentages in the final column describe how much of the chosen light to mix into the unlit field.

| q | Light color | Contribution |
| --- | --- | --- |
| 0.14 | Near-white core | 100% |
| 0.23 | Core with a small amount of halo | 99% |
| 0.33 | About halfway from core to halo | 98% |
| 0.43 | Almost entirely halo | 96% |
| 0.54 | Halo | 80% |
| 0.70 | Halo | 44% |
| 0.91 | Halo | 19% |
| 1.16 | Halo | 6% |
| 1.52 | Halo | 0% |

A radial gradient whose radius is 1.52 needs each q divided by 1.52 for the color stop offset. This leaves a broad, soft tail and a compact core. Raise `spread` to widen the pool along the edge without lifting it behind the copy. Lower `rise` if light reaches too far into a shallow header.

## Engrave the surface

Draw a separate transparent matrix at output resolution. Use a horizontal pitch P near max(S, 0.95D) / 246 with a lower limit of roughly three CSS pixels. Set row spacing to 1.55P. Make each cut about 0.19P wide and 0.25P to 0.59P long. Snap the origins to device pixels. Split roughly one in six into a pair of shorter cuts. A seeded generator controls only length, split and brightness, keeping every origin on the grid.

Fall off the opacity toward the unlit edge with (v / D)^1.24. Multiply by a smooth ramp over the first and last 11% of the width and by a random value between 0.15 and 1. Let `texture` set the final opacity. Inspect the result at delivery size since a dense grid can collapse into bands during resampling. Use a very weak, stationary monochrome grain layer to break up color banding. Cache both layers on resize.

Change the marks with the customer’s visual language. A hardware brand could use short paired contacts. A textile maker might prefer horizontal stitches of alternating length. Keep one origin per cell and maintain the fade so the center of the unlit field stays quiet.

## Example for a side-lit theater program

For a 480 × 760 program, place a pale pool partway up the right edge. Keep most of the type at the left. The following settings put the peak about 255 px from the bottom and give the ensemble an amber glow against wine red.

```json
{
  "edge": "right",
  "position": 0.335,
  "background": "#631436",
  "colors": ["#ef593d", "#fff2bc", "#ffcda3"],
  "spread": 0.78,
  "rise": 0.66,
  "columns": 157,
  "texture": 0.48,
  "grain": 0.16,
  "seed": 882,
  "speed": 0,
  "interactive": false
}
```

## Delivery checks

1. On a tall phone and on a wide banner, compare the brightest pixel with the intended edge. It should meet the crop and fade smoothly inward. The opposite edge should return to the field color.
2. Check all four edges. A horizontal light uses left-to-right positioning. A vertical light uses bottom-to-top positioning, matching the Up arrow. For a live positioning control, support dragging, touch, arrow keys and Escape to reset. Disable direct input for purely decorative backgrounds.
3. For optional motion, shift the light along the edge and vary its reach by a few percent. Keep the matrix fixed. Stop the drift offscreen and in reduced motion. Export a still using the initial phase and confirm that reloading the same seed reproduces the cuts.
4. Toggle `texture` to zero and inspect the gradient alone. Any visible stripe that remains needs a smoother stop transition or finer dithering. Then test the smallest foreground text against both the glow and the unlit color.

## Evidence

The [Cloudflare Workers site](https://workers.cloudflare.com/) was reviewed in this [Mobbin capture](https://mobbin.com/sites/sections/eec88895-85e9-4ed5-ba86-a0d4a23d1911) on 28 December 2026. A bright underside reveals rows of fine marks in an orange field. The violet palette, seeded cuts, edge selection and optional travel are interpretations for new uses. The reference shows one still frame.
