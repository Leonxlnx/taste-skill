---
name: cube-index
description: "Build a 3D image index with selectable tiles. Open each item in a flat view with a full-size image, credits and an optional link."
---

# Cube index

## Use the working template

Three photo grids join at a common corner. Each selection opens into a flat, uncropped view with its own title, credit, description and optional link.

Drag the cube to change the view. Choose a tile or switch to the list to read the titles. Use the arrow keys to browse and Escape to return to the index.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Images flow across the top, left and right faces in list order. Use the divisions control for the maximum number of columns across a face.
- Use cover for a crop, contain for a whole thumbnail, mark for a logo or type for initials. X and Y set the crop position.
- The detail link accepts a secure web address or a destination on the same site. Leave it empty to omit the link.

## What to preserve

The reference keeps every cell attached to a common corner while the camera turns. Share the projection across all three faces. Keep the title, credit and link on a readable plane.

## Implementation

Use the same orthographic basis for the top and the two upright grids. Lay out real buttons in each face and limit the rotation so all faces stay reachable. Fit the full shape to its container. On selection, map the original crop from the projected tile into an uncropped image. Keep the last selection when the visitor switches between the cube and list or resizes the stage.

Use Left and Right to move through records, Up and Down to step by row, and Shift with the arrow keys to turn the cube. Enter opens the focused work. Escape returns to the selected tile. Keep the ordered list available on phones and skip transitions when reduced motion is requested.

## Brand and content controls

Supply 1–36 `items` in reading order. Three or more form the cube. Fewer open in the list. Set `first` to a zero-based item index. Use `divisions` for the column limit. Control the starting angle, pitch, scale, gutters, paper, active outline, typography and transition duration.

Each record accepts a `name`, image `src`, alternative text, byline, description in `detail`, optional initials and a `link`. For a project index, change `linkLabel` and update each destination with its image. Use HTTPS or a same-site destination. Invalid destinations leave the link hidden. Hide the image dimensions with `showSize` when they add no useful information.

Choose cover to crop a thumbnail around `x` and `y`, contain for a complete preview, mark to add space around a logo, or type for initials. Listen on the parent for `cubechange` to get the current `index`, `name` and `view`.

## Example adaptation

Arrange four flower studies, four citrus photographs and four jellyfish photographs around the corner. Each group occupies a separate face. Opening a photograph reveals the credit and a link to the original. A studio can replace these with project marks and link each selection to a case study.

## Acceptance check

Inspect the seams at both rotation limits. Open a tile on each face, verify the full image and its link, then return using the keyboard. Test a long title, a broken image, an odd number of items, a short phone view and touch cancellation.

## Reference

[Stas Bondar '25](https://www.stabondar.com/) · [Awwwards](https://www.awwwards.com/sites/stas-bondar-25) · [Recording](https://www.awwwards.com/inspiration/home-page-cube-animation-stas-bondar-25) · Site of the Day · Feb 14, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
