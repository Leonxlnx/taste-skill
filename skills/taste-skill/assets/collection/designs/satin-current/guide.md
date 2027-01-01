---
name: satin-current
description: Shape a diagonal sweep of fine colored fibers with a broad dyed band and a narrower curling lip. Use for an asymmetric brand background that leaves one corner quiet and can flex without texture sliding across its edges.
---

# Satin current

## Draw the empty space first

Locate the content that must remain clear at the smallest and largest placements. Draw a diagonal boundary just beyond its outer extent. Choose which corner takes the full swatch of color and which edge the sweep exits. In the example the broad band enters near the top left, leaves the lower left mostly clear and narrows toward the lower right. Reflect the complete drawing when the content changes sides.

Choose five colors by their function. An airy outside tint separates the field from the band. A lower sweep provides its dominant color near the exit. A concentrated central dye carries the strongest saturation. A light tint catches the rolled edge. The rear wing links that light back to the central dye. For a one-color identity, use different values and temperatures of the same pigment while preserving a pronounced luminance step at the lip.

## Define the boundaries

Use normalized coordinates u = x / width and v = y / height. Each boundary stores four horizontal coordinates. Evaluate them at a shared height v using the cubic Bernstein basis.

```text
a = 1 − v
x(v) = a³p0 + 3a²vp1 + 3av²p2 + v³p3
```

A practical starting arrangement follows. Slightly vary the two internal control points for different placements and check the gap between each pair at 20 or more heights.

| Boundary | p0 | p1 | p2 | p3 |
| --- | --- | --- | --- | --- |
| A, outside edge | −0.03 | 0.14 | 0.46 | 0.69 |
| B, dyed seam | 0.25 | 0.32 | 0.77 | 0.95 |
| C, far edge | 0.63 | 0.84 | 0.92 | 1.23 |
| D, lip start | 0.46 | 0.73 | 0.87 | 0.82 |
| E, lip end | 0.80 | 0.91 | 0.93 | 0.87 |

Keep A < B < C and D < E. The lip can cross B and C. That crossing lets the rear wing reappear on the opposite side and makes the turn legible. The foreground width E − D should contract significantly near the exit. Keep at least a few device pixels between D and E even under extreme animation.

For scale changes, take a diagonal anchor near 0.47 + 0.375v. Multiply each boundary’s distance from this anchor by scale raised to about 0.67. Adjust `fold` by scaling only the distance between D and E. Let `bend` affect the interior control points, leaving the entry and exit fixed.

## Dye the material

Draw the main sheet from A to C. Map the first portion from A to B into the interval 0 to 0.423 of a color table. Map B to C into the remaining interval. This keeps the brightest narrow seam exactly on B as the band bends. Draw D to E on top with a separate full-width table.

Build each table at two heights, one for entry and another for exit. Between rows, interpolate the six stored channel values for each sample. Place the main seam highlight in a thin strip around 0.423. Give it a shoulder of deeper pigment a few hundredths of the table away. For the lip, start near the rear color, lighten toward the middle and add a narrow white-tinted glint about three quarters of the way across. The lightest feature should follow the curvature of that individual surface.

To create fibers, build a seeded one-dimensional sequence of smooth noise across each table. Combine bands with roughly 65, 235, 560 and 960 knots, each contributing only a few channel levels. Sample that sequence in the same material coordinate as the dye. A visible thread should keep its place from the top of the strip to the bottom. Add a smaller amount of stationary two-dimensional grain to break up long gradients. Feather the outer edge across two or three pixels at a 1000 px width and keep the overlapping lip a little sharper.

## Example for a cinema season

A dark program cover can put the main title in the free lower-left triangle. Choose a burgundy dye, copper outside band and a warm, concentrated glint. Use a narrower lip so more of the dark central band is visible. Leave the first frame still for print.

```json
{
  "background": "#0f1422",
  "colors": ["#fcefdb", "#f18241", "#bc286d", "#ffdc7f", "#ff6153"],
  "fold": 0.78,
  "bend": 1.12,
  "fibers": 250,
  "grain": 0.23,
  "seed": 431,
  "speed": 0,
  "interactive": false
}
```

For a vertical ticket, test the actual ticket proportions. A normalized curve becomes more upright on a tall format. Move `centerX` toward the outer edge if the entry crowds the title. Preserve a clear exit by checking where D and E meet the crop.

## Motion and proofing

Animate the interior control points with two slow oscillations of different frequencies. A displacement of 2–5% of the width is usually sufficient. Vary their phase with height so the turn has a slight delay along its length. Lock the seeded fibers to their curves throughout. Pause when offscreen and choose the composed initial phase for reduced motion.

Where repositioning is part of the experience, let a pointer or horizontal touch drag move the full sweep. Arrow keys should make small adjustments and Escape should restore the initial position. Turn off direct manipulation for a background placed beneath navigation or copy.

Check the first frame, the widest turn and the narrowest turn at desktop and 390 px widths. Verify continuous joins at B, no gap between D and E, a recognizable curl and a clean area for the intended content. Disable `grain` and `fibers` separately. The first should remove the fine speckle and the second should remove the long threads. The shape and highlights should remain intact in both tests.

## Source and adaptation

The [Stripe homepage](https://stripe.com/de) was reviewed on 28 December 2026. A group of fine colored bands stretches across a corner and changes curvature slightly between views. The two-surface model, blue and mint dye profiles, thread synthesis, drag behavior and timing here are independent choices informed by that observation.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Taste · Welle

Put a dense ribbon across one corner and recompose its bend for narrow crops.

Choose paper via background and the tones of each band via colors. Bend the ribbon with bend and fold. Change centerX or mirror to keep the corner clear, then set the density of fibers for the target display.

Make a large diagonal visible even when the page clips its outer edges.
