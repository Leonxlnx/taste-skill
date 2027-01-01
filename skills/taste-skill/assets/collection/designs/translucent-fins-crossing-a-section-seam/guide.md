---
name: translucent-fins-crossing-a-section-seam
description: "Build an independent effect using translucent fins crossing a section seam. Place an isolated transparent layer over the junction of two surfaces."
---

# Translucent fins crossing a section seam

## Use the working template

A stack of translucent glass fins opens across a two-color junction. The light surface remains visible through the inclined faces, with a different apparent boundary and a polished bevel for each layer.

Scrub the angle of the stack and move the seam vertically. Set the number of fins, spread, radius, thickness, refraction and tint of the glass.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the first color for the upper section and Paper for the lower. The middle two colors mix across the fins. Use the lightest color for edge reflections.

## What to preserve

Overlapping amber discs appear edge-on against a red field, then move across a straight boundary into white. The overlapping surfaces keep their warm tint yet pick up the change of background.

## Implementation

Place an isolated transparent layer over the junction of two surfaces. Build a small family of elliptical planes with shared pivot and shallow depth. Rotate the planes from almost edge-on to an open oblique arrangement as the seam crosses the stage. Tint the faces using the actual surface below. Add a narrow bevel highlight to separate overlapping edges. Reserve text clearances at both ends.

## Brand and content controls

Offer shape outlines, number of planes, pivot, rotation per plane, transmission, edge tint, seam direction and normalized travel. Expose a static midpoint.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Let three sea-glass samples swing through the break between a dark tide chart and a pale sand photograph.

## Acceptance check

Check the seam at both slow and fast scroll speeds and when traversed in reverse. Keep text readable and remove travel under reduced motion.

## Reference

[Mastercard Business Outcomes](https://www.mastercard.com/businessoutcomes/) · [Awwwards](https://www.awwwards.com/sites/mastercard-business-outcomes) · [Recording](https://www.awwwards.com/inspiration/interactive-3d-scroll-mastercard-business-outcomes) · Site of the Day · Sep 16, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
