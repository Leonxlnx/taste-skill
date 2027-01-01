---
name: slotted-plates-with-assembly-labels
description: "Build an independent artwork using slotted plates with assembly labels. Build flat shapes with paired slots whose width accounts for material thickness."
---

# Slotted plates with assembly labels

## Use the working template

A small optical bench replaces the model’s research stages. Clear acrylic disks, rounded plates and notched counter-fins share the same cut width, with captions outside the projected body.

Drag horizontally or press an arrow key to separate the parts. Change the parts list, fin shape, stock thickness, pigment and axis angle. The leaders move with the actual rims.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use two to five stages, each named for one step. Set shape to Disk, Plate or Diamond. Set cross to true to insert an orthogonal partner. A single filter can travel between two crossed assemblies.
- The cut width follows the edge thickness plus kerf. Leave a gap between elements while inspecting their joints. Keep the colors distinct under overlap. For clear acrylic, use a pale field and a dark rim of the same pigment.
- Keep the lowest and highest labels short. In the compact layout, every other label occupies the opposite side so that the middle of the object stays clear.

## What to preserve

Pairs of translucent fins cross at right angles on a shared diagonal. A large disk has a cut from its edge toward the center. Three fine leaders connect the parts to small labels set horizontally.

## Implementation

Build flat shapes with paired slots whose width accounts for material thickness. Give adjacent partners opposite slot directions so they could actually slide together. Project them along a common assembly axis and use spacing to separate the stages. Reserve one exposed rim on every part for a leader. Test label rectangles against both the exploded and assembled positions and use the same attachment coordinates in each.

## Brand and content controls

Provide the paths, material thickness, tint and roughness by part, axis, separation, slot length, edge finish, labels and type treatment.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Explain a tool-free display stand with amber feet, a smoke-colored spine and a translucent cream shelf.

## Acceptance check

Check slots in profile for impossible intersections. Limit overlapping tinted layers and move long labels into a keyed caption at phone width.

## Reference

[Together AI](https://www.together.ai/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
