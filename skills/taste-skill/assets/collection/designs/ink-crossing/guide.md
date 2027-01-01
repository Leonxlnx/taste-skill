---
name: ink-crossing
description: Build a fixed two-part title that inverts only inside moving pictures, with a precise alpha-preserving blend and a reversible poster stream.
---

# Print through moving pictures

Use this when the audience should notice the relationship between the words and the artwork. Start with a short two-part headline and several related photographs or prints. A public poster archive, a fashion contact sheet and a collection of color studies all supply meaningful intersections. Keep essential prices, instructions and legal text outside the effect.

## Set a fixed reading path

Divide the heading at a natural pause. Give the first phrase a left edge and the second a right edge. Use two short lines per side when the typeface permits. The example uses a grotesk around 560 weight, tracking of −0.056em and 0.89em between baselines. Measure ascenders and descenders before tightening further.

Reserve approximately 4.5% of the width at each edge and 28% through the center. For frame width W, each text block has `W × ((1 − gap)/2 − margin)` available. Take the smaller of the width fit for the longest line and the height fit for the tallest block. Use the same em on both sides. Align the actual left and right ink bounds. The two sides can have different numbers of lines.

In portrait, move the first group toward the upper left and the second toward the lower right. Keep the center lane open for a distant picture. Set the canvas backing resolution for the screen density with a pixel budget for large embeds. Remeasure when fonts load.

## Solve the color interaction locally

Keep the normal ink and background on their own static plane. Render the glyphs exactly once, then recolor an alpha copy of that plane with `source-in` using white or a selected negative color.

1. Clear the moving surface to transparency and draw the photographs in depth order. Include all rotation, motion trails and clipping here.
2. Copy the completed moving surface to a scratch canvas. Apply the recolored title mask to that scratch surface with `difference`. For an opaque photo channel `c` and white type the result is `255 − c`. For a tinted negative the result is `abs(tint − c)`.
3. Place this scratch result over the moving surface with `source-atop`. This retains the original photographic alpha. Under an opaque letter that lies outside every photo, the moving surface stays completely transparent. The normal title below stays visible. Reset the blend operation before the next frame.
4. Keep these planes local to the component. A page background or neighboring material must never influence the calculation. Check transparent images as well as solid ones.

Prefer images with distinct regions of color. A flat patch of middle gray inverts to almost the same gray. If that patch crosses a critical word, move the path or choose another crop. Do not repair contrast with a permanent halo. A scarlet print yields a cyan letter, while a deep blue one produces warm yellow. Use these pairings to plan the first frame.

## Choreograph each crossing

Split the collection between two directions. For a lane of N pictures, separate phases by `1/N` and offset the lanes slightly. Set `u = fract(clock / seconds + start − rank/N)` and distance from center proportional to `u^1.22`. A 10-second trip, a growing long edge from roughly 0.85em to 2.2em and rotations up to 26° produce large intersections without blocking the title for long. Recompute the slots after each collection change.

For a shallow frame, vary the vertical coordinate with a bounded sine of the phase and index. In portrait, send the same streams upward and downward near the two title blocks. Draw the distant prints first. Add only a few faint copies behind the inner prints, in the direction of their path. Fade each picture in near the origin and out past the edge. The copy stays absolutely still.

Give the visible surface a pause toggle and horizontal scrubbing. Use native activation, arrow keys for individual steps and Home for the starting composition. Stop automatic travel when off screen or reduced motion is requested. In reduced motion, allow discrete advances. Keep the entire heading in the accessibility tree.

For a **ceramics archive**, write “Glaze / tests” and “After / firing”. Use a set of small studio photographs of blue and celadon vessels, a warm white ground and very dark green ink. Reduce tilt to 12° to keep the pots upright. Slow the pass to 16 seconds and remove trails so the glaze samples stay readable. Recheck the inversion around a translucent handle.

## Inspect the result

Pause with a high-chroma photograph halfway through a letter. Sample a pixel outside the glyph, one on bare type and one inside the crossing. Only the last should have inverted RGB. Drag backwards through an overlap. The nearest image must determine the result. Inspect the panel at 390px, change the poster count to an odd number and verify that both sides keep receiving pictures. Confirm the motion stops on keyboard activation and that a still composition remains useful.

[Premotio](https://premotio.com/) and its [Awwwards listing](https://www.awwwards.com/sites/premotio) (Site of the Day · Dec 7, 2026) identify the source observed on December 28, 2026. Its headline changed color at the edges of moving media. The poster collection, stream calculations, compositing sequence and scrub controls are an independent interpretation.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### After hours

A moving skate sequence crosses two lines of type.

Choose photographs with different light levels to test the inversion. Keep the opening between the words wide enough for a whole frame.

On a phone, check the last word when the brightest photograph passes behind it. Use the same ink across both halves of the headline.
