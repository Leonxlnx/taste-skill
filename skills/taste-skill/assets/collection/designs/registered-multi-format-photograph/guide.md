---
name: registered-multi-format-photograph
description: "Build an independent effect using registered multi-format photograph. Register a wide master photo behind a union of rectangular clipping paths."
---

# Registered multi-format photograph

## Use the working template

A coastal archway appears in several partly overlapping exposure windows. The photo keeps its spatial registration as the windows move independently across the paper.

Use the pointer or arrows to spread the crops. Change the rectangle list, inset repeat, paper grid, registration lines and image focus.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each window uses normalized x, y, width and height in the parent frame. Keep the union connected if the image should read as one photograph.
- The inset is the same photograph at a second scale. Disable repeat for a single continuous exposure.
- Enable ellipse to use overlapping optical apertures. The width and height of each window set its two diameters. Keep line at zero to use the outline of their union, or raise it to see each separate contour.

## What to preserve

A single canyon scene appears across overlapping tall, wide and square apertures. Their staggered edges form a stepped silhouette over graph paper. A small repeated crop at lower left echoes the bright opening.

## Implementation

Register a wide master photo behind a union of rectangular clipping paths. Use a taller middle window and shorter side windows with slightly different vertical offsets. Keep the master scale and origin identical in all three. Add one overlapping inset using the same subject at an independent crop. Extend a fine drafting grid just beyond the union. Anchor short format names to the exposed upper corners.

## Brand and content controls

Allow a preferred focal point, output aspect ratios, window offsets, grid pitch and secondary crop. Derive label positions from the final clipped rectangles.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A surf photographer can show one wave across print, display and mobile formats, repeating the curl in a square proof.

## Acceptance check

Check the horizon aligns at every seam across the main windows. Remove repeated labels before they collide, preserving the master image as a single accessible figure.

## Reference

[Sanity](https://www.sanity.io/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Landing Office · The Empty Room

Three windows in a photograph of a chair move independently. The books beside them show where the cover designer chose to stop the picture.

Use a single photograph. Select windows that touch across a strong joint such as an armrest. Disable the grid, repeated crop and registration marks. Leave only the moving edges of the photograph.

Link the large study to its source and the smaller pair to the cover design. Stack them on the phone and keep the title in its own row. Preserve all three windows when movement is reduced.

### Wolken · Linsen über dem See

Staggered horizontal glimpses line up with the layers of the lenticular cloud over Neuchâtel.

Turn on ellipse. Keep all four windows in the same photograph and leave room for their independent movement. Disable the grid, line and duplicate crop. Adjust focusY to keep the smooth upper edge inside the small opening.

The margins breathe around the lenticular cloud. A single shared crop keeps the physical structure continuous.
