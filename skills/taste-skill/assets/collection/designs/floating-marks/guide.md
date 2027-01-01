---
name: floating-marks
description: "Arrange independently replaceable brand marks on a shallow floating tile field with a protected reading area."
---

# Floating logo tiles

Use this when the composition needs a focal opening with peripheral logos. Decide the opening from the actual heading or product art first. Measure its bounds at every breakpoint. Use approved logo files with clear space and optical size corrections for tall or wide marks.

## Construction

Set `x` and `y` as center percentages of the artboard. For example, `x` of 9 and `y` of 23 places a tile 9% from the left and 23% from the top. A tall artboard swaps the two axes by default. Set `phoneX` or `phoneY` to override either position. Pick a base cell from the short side. Snap the tile centers to the underlying lattice, then offset two or three tiles by half a cell to break a rigid column. Reserve a rectangle for the main content plus one half-tile of extra clearance. Test tile bounds against that zone and against previously placed tiles. Favor partial edge crops for secondary marks only. Reflow coordinates on narrow screens so the open center stays useful.

Use near-white diffuse faces and two shadows. The short shadow anchors the tile, while a longer, tinted falloff projects in one shared direction. Use perspective or low-amplitude parallax from a single pointer offset. Keep each logo front-facing and move the shadow with the apparent height.

## Adapt to the project

Edit marks with name, src, x and y. Set gridSize, tileSize, markSize, rounding, gridOpacity, shadowOpacity, tilt and speed. Derive shadow color from the background hue, desaturated and darkened. Let the original colors of the marks take priority. For a plain paper look remove the grid while retaining the positioning lattice.

## Example

For an integration launch, place five service marks in two asymmetric groups near the upper left and lower right. Keep the central 45% empty for a compact product lockup. On phones move those groups to opposite ends of a vertical stack.

## Check

Measure actual image bounds inside every square. Test replacing one logo with a wide wordmark. Inspect 390 px and a wide banner. No essential mark may be clipped. Reset the offset on pointer exit, disable tilt for reduced motion and provide a text list if the marks carry business meaning.

## Reference

Offset white tiles cast long, soft shadows and leave an opening in the middle.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/caa47017-4016-4b1d-8a1b-1e560ac59c12)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Painted Dish Archive

Seven painted dishes on ivory mounts frame the title space for a ceramics exhibition.

Use overhead photographs on a dark ground so visitors can compare the glazes and rim patterns. Two blue dishes anchor the lower group against the red field.

Keep the photographs at 85% of each tile and leave the corners square. Place a short heading in the upper third of the host banner, between 21% and 57% of its width. On tall screens use phoneX and phoneY to place three dishes above the heading and four below.

### Godot Studio Tools

A game studio groups its art, coding and version control tools around the Godot engine.

The yellow tile identifies the game engine. Blender and Inkscape sit above it, while C++, Visual Studio Code and Git follow a lower arc. Reserve the left third of the host banner for a heading.

Use transparent logos and start the supporting marks at 51% of the tile width. Give the engine 63% and allow extra width for horizontal shapes such as the Blender logo. When the height exceeds 1.12 times the width, the two groups of three move above and below the open middle.

### Sample tray

Eight sample marks float above a warm grid.

Use opaque fills on transparent backgrounds with comparable optical weight. Leave space between the widest two silhouettes.

On the first pass, arrange by shape. Try different colors only after the marks remain distinguishable at a glance.

### Stackprint file intake

Logo tiles surround a clear area for project files.

Choose a small group of recognizable dependencies. Use phoneX and phoneY to place the same marks on narrow screens.

Keep the centre clear at both sizes. Place the file input in normal flow above the field.
