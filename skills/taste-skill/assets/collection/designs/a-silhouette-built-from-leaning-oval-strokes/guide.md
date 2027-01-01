---
name: a-silhouette-built-from-leaning-oval-strokes
description: "Build an independent effect using a silhouette built from leaning oval strokes. Rotate a supplied solid mark into brush space."
---

# A silhouette built from leaning oval strokes

## Use the working template

The stroke field follows a ringed planet, keeping the ring apart from its center. Every change of material can travel independently across the silhouette.

Drag to roll a different color through the strokes. Adjust angle, density, nib spread and compression, or replace the planet with your own silhouette.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- For a recognizable outline at low counts, cross the narrowest parts at an angle and add just enough width to connect the interior.
- Set Mode to Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Tune the threshold to keep counters open.

## What to preserve

Overlapping purple ovals trace the upper and lower edges of a heart on black. A few short marks separate from the sides. Their tilt remains almost constant even where the height changes rapidly.

## Implementation

Rotate a supplied solid mark into brush space. Sample the intersections of an evenly spaced family of parallel lines with the outline. For each interior span, fit an elongated ellipse whose tips touch the two intersections. Use separate ellipses across holes and a slight overlap on broad spans. Rotate the finished group back into place. For animation, interpolate length about each local midpoint rather than scaling the entire symbol.

## Brand and content controls

Supply SVG outline or alpha mask, slant, pitch, brush width, end taper, turn sequence, color ramp, gap protection and duration. Add an option for a single flat ink.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Build a windblown flag symbol from narrow gouache dabs for a coastal arts event. Keep the notch at its trailing edge intact.

## Acceptance check

Try a letter with two counters and a disconnected mark. Increase the sample count if a gap closes. Verify the still image reads before animating.

## Reference

[Koto](https://koto.studio/) · [Mobbin](https://mobbin.com/sites/sections/61fb2932-aba4-484a-9c9f-349ce3eb54c5)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
