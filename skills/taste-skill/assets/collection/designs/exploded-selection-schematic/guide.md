---
name: exploded-selection-schematic
description: "Build an independent artwork using exploded selection schematic. Draw four matching outlines in local two-dimensional coordinates and project them using two equal diagonal axes with opposite horizontal signs."
---

# Exploded selection schematic

## Use the working template

An exploded mixing surface floats above a dotted drafting field. The bezel has a real opening, the lower tray has recessed mounting points, and the selected waveform lifts out of its own routed slot.

Move horizontally or use the arrow keys to spread the case apart. Move vertically to tip the assembly. Edit the tracks and select a channel to lift. The callout moves with the strip.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use one item per channel. Gain sets its waveform height, pulses sets the number of transients, and seed varies the sample envelope. Selected counts from zero. Keep part names short enough for the outside margins.

## What to preserve

An axonometric drawing separates a dim base, blue content plane, bright selected row and fine black frame. Vertical leaders point to individual parts. A faint dot grid remains visible through the gaps.

## Implementation

Draw four matching outlines in local two-dimensional coordinates and project them using two equal diagonal axes with opposite horizontal signs. Assign an independent vertical displacement to each layer. Make the base thick, the insert thin and the top frame hollow. Cut the selection strip from one insert row and raise it into the gap below the frame. Use clipped inset paths to sketch its contents. Add screen-aligned leaders and restrained monospaced captions after projection.

## Brand and content controls

Expose the layer footprints, recesses, selection index and explosion distance. Derive label anchors from part coordinates so changing the selection moves its leader.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

A field recorder manual separates a dark chassis, jade circuit board, raised input module and thin metal cover.

## Acceptance check

Check that the raised strip clears its neighbors and that transparent openings show the correct layers. Reflow annotations outside the drawing in tight placements.

## Reference

[Raycast](https://www.raycast.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
