---
name: carved-symbol-cube
description: "Build an independent artwork using carved symbol cube. Start with equal square faces and center a simplified vector profile on each visible side."
---

# Carved symbol cube

## Use the working template

The impression on one face is computed from an editable letter or alpha symbol. A cylindrical recess on the other face has an independently adjustable bore. A moving orthographic camera reveals both inner walls.

Use the pointer or arrow keys to see into the cuts. Adjust the depth, bevel, elevation, side bore and rim, then supply your own mark instead of the letter.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with a heavy letter at low depth. Keep the two wells clear of one another by using either a smaller bore or a shallower cut. The software renderer simulates the setbacks in a flat projected shadow.
- Choose Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Set the threshold to keep counters open.

## What to preserve

A matte cobalt cube presents two carved faces at once. One recess has a stepped angular silhouette and the other is circular. Deep blue inner walls distinguish the marks without adding a separate ink color.

## Implementation

Start with equal square faces and center a simplified vector profile on each visible side. Extrude cutting volumes along the face normals to about a quarter of the edge length. Subtract them, preserving a continuous corner column, and apply a tiny bevel along the cuts and outer edges. Use a near-orthographic camera just above the horizontal diagonal. Light one face strongly and leave the other in blue bounce light.

## Brand and content controls

Provide two custom symbols, cut depth, edge radius, pigment and camera angle. Increase recess width for narrow glyphs and adjust margins by optical area.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

For an architecture practice, carve an arch and stair into an unglazed terracotta block photographed against chalk paper.

## Acceptance check

Check that recessed symbols stay distinct at small sizes, corners never break through and the block has a credible contact shadow.

## Reference

[Google](https://design.google/library/form-google-design-paul-schlacter)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
