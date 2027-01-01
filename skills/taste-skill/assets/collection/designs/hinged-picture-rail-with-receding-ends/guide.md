---
name: hinged-picture-rail-with-receding-ends
description: "Build an independent gallery using hinged picture rail with receding ends. Assign each panel a position along a piecewise track consisting of a flat span and two short perpendicular returns."
---

# Hinged picture rail with receding ends

## Use the working template

A folded exhibition of archival posters keeps a planar front wall. Every print is split at the two shared hinges and its outer pieces recede into the side walls.

Edit the room width, fold, return depth, gaps, poster ratio and ambient light. Drag across the room or select a print. For a live proof, send print:wall with the new sheet and set the viewing distance as you scroll.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Move any print past the fold. A shared vanishing point keeps its two pieces attached.
- Set the fold distance as a fraction of half the central run. Use a stronger perspective or narrower return to deepen the corners.
- Dispatch print:wall on the mount point with a zero-based index and a canvas in detail. Reuse the same canvas after edits. Use select to center it or pass canvas:null to restore the file. Send distance from 0.38 to 1.32 to vary the apparent print size.

## What to preserve

Bright rectangular illustrations form a straight central run. At the two edges, pictures bend back into the side walls of a shallow room. Only the outer panels are foreshortened as the sequence moves sideways.

## Implementation

Assign each panel a position along a piecewise track consisting of a flat span and two short perpendicular returns. Split any picture crossing a corner into two planes with matching texture coordinates. Apply one shared perspective camera. Preserve the true image width along the track, and reduce light on the side planes to make the fold visible. Derive the active key from the nearest panel center.

## Brand and content controls

Expose images, short labels, flat span, return angle, gutter, perspective, side shading, drag friction and snapping. Keep all faces single sided.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Let an exhibition visitor browse screen prints installed around three walls of a small gallery.

## Acceptance check

Check texture continuity at both corners on fractional offsets. Keep the active print visible with two items and offer a flat keyboard-driven strip.

## Reference

[Walrus](https://walrus-new.webflow.io/) · [Awwwards](https://www.awwwards.com/sites/walrus) · [Recording](https://www.awwwards.com/inspiration/slider-animation-walrus) · Site of the Day · Sep 18, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Formtag · Plakatwand

Hang your actual sketch between the historical prints. The row recedes as you scroll and keeps the selected sheet in place.

Replace the prints, adjust aspect, gutter and fold, and choose first. Use print:wall with an index and canvas to replace a single sheet. A separate distance value moves the viewer while keeping that sheet selected.

Check if a title remains readable among competing posters from several steps away.
