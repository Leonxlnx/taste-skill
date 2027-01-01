---
name: braided-loop-of-repeated-ceramic-pieces
description: "Build an independent artwork using braided loop of repeated ceramic pieces. Create a closed rounded centerline and compute an evenly rotating local frame along it."
---

# Braided loop of repeated ceramic pieces

## Use the working template

A band of opaque enamel dowels folds into a softly scalloped knot. The cross section twists around its own centerline and a cobalt highlight moves over the brighter ends.

Change the profile, pin count, thickness and twist. Turn the assembly with a pointer or arrow keys. The accent moves between rows and crosses the closing seam without jumping.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an integer twist so the two ends of the loop meet in the same orientation. The number of rows sets the width of the stack while span controls how much space it occupies.
- Compare the pin diameter with the smallest radius inside the loop. For added lobes or longer pins, increase the gap to leave the negative space open. A single row will still read as a roll if its cylinders are long enough.
- Use the first color for unlit enamel and the third for shadows. Choose an accent that differs in value as well as tint so that the wave remains visible on a small display.

## What to preserve

A ring appears to be built from many short white cylindrical pieces. The rows twist through the center, enclosing a rounded triangular space. A pale blue region travels around the otherwise white structure.

## Implementation

Create a closed rounded centerline and compute an evenly rotating local frame along it. Place a short stack of instances across each sample. Twist that cross section by a whole number of turns over one circuit and correct any mismatch at the closing seam. Light the geometry softly from one side with contact shadows. Send a narrow tint pulse through consecutive instances.

## Brand and content controls

Accept a repeat mesh, centerline, sample count, stack depth, turns, spacing, base material, pulse color and camera angle. Provide a deterministic still frame.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Build a flexible loop from porcelain cooling fins with a muted teal pulse marking the flow of heat.

## Acceptance check

Check the final joint for a double instance and verify clear gaps on the inner radius. Limit geometry on smaller devices and pause the pulse when offscreen.

## Reference

[ZettaJoule](https://zetta-joule.com/) · [Awwwards](https://www.awwwards.com/sites/zettajoule) · [Recording](https://www.awwwards.com/inspiration/joules-energy-3d-zettajoule) · Site of the Day · May 30, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
