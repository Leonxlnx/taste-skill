---
name: dash-aperture
description: Build a circular field of alternating wave strokes and short cuts around an open area reserved for a photograph, product or wordmark. Use when a brand needs a repeatable graphic surround with a precise clear zone.
---

# Dash aperture

## Begin with the opening

Find the asset that will sit above the field and the tightest crop it will use. Measure the visible silhouette, including any rotation, instead of relying on transparent image bounds. For a centered rectangle of width W and height H, a circular opening needs a radius of at least 0.5 × hypot(W, H) plus the desired clearance. A circular photograph only needs its radius plus clearance. If the photo can overlap a few rows of marks, size the opening to the unobstructed subject.

Choose the background from the brand’s strongest solid field. Sample a lighter or darker tone of the same hue for the opposite corner. Choose two related inks with enough separation from both ends of that gradient. A wave covers more area than a dash, so the shorter mark can carry the brighter ink. Leave space for the actual media in the host application.

## Construct a repeat with a readable silhouette

1. Set the center in fractions of the container dimensions. Choose outer radius R near 0.456 of the short side. For an edge crop, shift the center toward that edge while keeping the media and the opening on the same anchor.
2. Let r be the required clear radius. Start with a pitch P of 2R / 18. Check the figure (R − r) / P. Aim for three or four complete pitches across the ring. If the media grows, increase the number of columns before shrinking its clear zone.
3. Put one motif in each cell of a square grid. In alternating columns, switch between a wave and a line. Offset the line centers vertically by 0.17P. Keep the two columns registered to one origin and carry the pattern across the entire circle.
4. Work in a local basis along the strokes. At angle θ the forward vector is (cos θ, sin θ) and the perpendicular is (−sin θ, cos θ). At t from 0 to 1, the wave’s forward distance is (t − 0.5)L and the offset is 0.066P × sin(2π × 2.5t + phase). Sample at least 16 segments per oscillation. The short mark spans 0.42P with no lateral offset.
5. Start with stroke width S of 0.081P. Give the waves rounded ends and the short cuts square edges. To keep neighboring waves separate, limit L to the smaller of 1.33P and (0.994P − S) / max(|cos θ|, |sin θ|). Inspect the nearest neighbors after increasing the amplitude or changing the angle.
6. Make one clipping path from the outer and inner circles and use the even-odd fill rule. Extend the lattice one cell beyond each boundary. Clip the strokes themselves to preserve the partial marks at both edges. Batch the paths by ink to keep drawing cost predictable.

A useful invariant is that changing the spacing leaves both radii fixed. In this example, `columns` and `scale` control spacing while `radius` and `opening` control the clipping path. `opening` is the ratio r / R. The `seed` selects the starting lattice offset, wave phase and field tilt. Use one seed across related placements so the crop reads as the same print.

## Translate the motif

A swimming program could use two horizontal swells per wave in sea-glass ink. A publisher might turn each wave into a shallow bracket using one half-period and set the short stroke to the length of a typesetting dash. For a geometric identity, replace the sine with a piecewise linear zigzag and keep its five alternating peaks within the same amplitude. Recalculate stroke reach and pitch when substituting a thicker mark.

For a circular 232 px photograph on a 760 × 510 event poster, choose R about 233 px and r about 132 px. The resulting 16 px clearance leaves room for four 25 px rows. Try these values for a poolside print.

```json
{
  "background": "#0b554a",
  "colors": ["#082f3d", "#8ce0cb", "#fbf5c2"],
  "columns": 19,
  "opening": 0.57,
  "angle": 8,
  "cycles": 2,
  "amplitude": 0.085,
  "dashLength": 0.36,
  "stroke": 0.88,
  "speed": 0,
  "interactive": false
}
```

## Place and test

- At a narrow width, recompute both radii against the short side. Shrink the host media on the same ratio or calculate the opening again. Keep a minimum visible stroke near one device pixel.
- Animate phase only when motion supports the identity. Keep the clipping path stationary. Freeze phase at the first composition for reduced motion and static exports. A decorative field behind links should have `interactive` set to false.
- When direct positioning is enabled, let a pointer or horizontal touch drag move the opening. Use a labeled focusable control with arrow keys for fine steps, Home and End for the edges, and Escape for the starting position. Apply that position to any separately mounted foreground.
- Validate a square, a 390 px portrait and a wide strip at 1× and 2× density. Inspect the inner edge at high zoom for stray ink. At 0°, 45° and 90°, the waves should remain discrete and the alternating dash columns should still be distinguishable. Hiding the media must reveal a complete, unmarked center.

## Observation and interpretation

The [Framer site](https://www.framer.com/) appears in this [Framer for Freelancers capture](https://mobbin.com/sites/sections/00087f8b-e1a0-46eb-8f34-36cc94a0a5ed), reviewed on 28 December 2026. Alternating diagonal waves and dashes end at a round edge behind the media. The exposed inner circle, coral palette, movable center and phase animation are design choices for this implementation. The capture establishes the still arrangement only.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Taste · Fokus

Turn radial ticks into a quiet central aperture for the title.

Start with opening large enough for the longest label. Set centerX and centerY to its center, adjust columns and dashLength for density, then choose radius, stroke and amplitude for the outer movement.

Reserve a readable central opening inside an active surface.
