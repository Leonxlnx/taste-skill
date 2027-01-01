---
name: partner-tiles-with-open-slots-at-the-edges
description: "Build an independent artwork using partner tiles with open slots at the edges. Measure the central square as three tile pitches minus the gutter."
---

# Partner tiles with open slots at the edges

## Use the working template

An eight-blade aperture anchors two shelves of developer tools. Empty slots alternate at the outer edge. The shelves turn upright on narrow screens and wrap their outer ends around a square container.

Point at a tile or step through the partners with the arrow keys to project its mark in the center. Choose the center or press Home to return to the aperture.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the aperture with a transparent image or tune the number of blades and their spread. Tile size is a fraction of its surface.
- Masks read outward from the center seam. Use a one for an occupied position and a zero for a vacancy. The first three rows set the shelves. Additional marks extend them.

## What to preserve

A large dark tile takes up three rows at the center. Smaller, flat integration tiles form shelves on either side. Gaps interrupt the shelves in different places and corners line up across both sizes.

## Implementation

Measure the central square as three tile pitches minus the gutter. Reserve it first, then fill short rows outward from the common seam. Use a per-row occupancy mask to leave one or two gaps toward the outer edges. Assign individual icon paddings from optical area. Map the brand palette to the surfaces and test each mark against its own surface. On small screens move the two shelves above and below the anchor.

## Brand and content controls

Expose center art, partner assets and accessible names, packing masks, cell radius, colors, gap, tile count and order.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Group bookshop partners by region around a large imprint, leaving vacancies along the two far edges.

## Acceptance check

Verify the center remains dominant with just four partners and that no empty cell is reachable by keyboard.

## Reference

[Tailscale](https://tailscale.com/) · [Mobbin](https://mobbin.com/sites/sections/9148a93e-5978-4704-91fb-1bff83199b56)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
