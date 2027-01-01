---
name: hidden-line-viewer
description: "Build a hidden-line viewer for an OBJ mesh. Rotate a high-contrast drawing, select visible parts and inspect occluded edges."
---

# Hidden-line viewer

## Use the working template

An orthographic drawing of a screw-lock clip and split ring uses a depth buffer to hide the distant edges. Select a part to pick it out in color. The model comes from the included Studio clip design.

Drag to orbit, tap a part or choose it by name. Arrow keys rotate the model and Home restores the starting view. Toggle the dashed rear edges to check what the surface hides.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply OBJ text in obj or leave it empty for the clip. Use up to 2 MiB, 32,000 vertices and 40,000 triangles after splitting faces. Export geometry with object, group or material names to select individual parts.
- The mesh is centered and fitted to the frame. Use bearing, elevation and roll for the initial view. Set the up axis to match your export.
- A higher crease angle removes seams on rounded surfaces. For a plain outline set hatching to zero.

## What to preserve

The reference makes a compact object recognizable through its silhouette, changes of plane and carefully placed seams. Keep a single orthographic camera for all the parts. Use a limited accent for the selected component and keep the outlines readable at phone size.

## Implementation

Center the vertices, weld matching positions and split polygon faces into triangles. Classify shared edges by the angle between neighboring faces. Draw silhouettes and sharp edges, omitting flat triangulation seams. Test each stroke against the same depth buffer used to pick parts. Paint hidden segments with dashes only when requested. Use surface normals to control the density of the engraved shading.

The renderer runs on a 2D canvas without a 3D library. It redraws on demand, lowers sampling during a drag and releases its buffers on cleanup. Give the parent a definite size such as 640 by 480 pixels.

## Brand and content controls

When mounting the component, set `obj` to Wavefront text such as the result of `await file.text()`. Leave it blank for the clip. Include vertex positions before their faces. Positive, negative and slash indices work. Use simple polygons with 3 to 64 vertices. Triangulate complex or nonplanar faces before importing.

Stay within 2 MiB, 32,000 vertices, 40,000 triangles after splitting and 256 parts. Simplify heavily overlapping shells. The viewer reads geometry and names locally. Lights, texture coordinates, normals and external materials are ignored. Choose `upAxis` and set `bearing`, `elevation` and `roll` in degrees. Use `crease` for the minimum angle that draws a seam.

Automatic grouping uses distinct group, object or material names in that order. Set `partsBy` to choose one explicitly. Use an exact source name in `part` to highlight it. `shortNames` removes repeated prefixes in the picker. The bubbling `meshchange` event retains the source part name, zero-based index, camera angles and rear-edge setting. An index of −1 means all parts.

Drag to orbit. Tap a surface or use the part picker to highlight it. On the focused drawing, arrow keys rotate and Shift makes smaller steps. Enter cycles through parts. Escape clears the selection and Home restores the initial view.

## Example adaptation

For an illustrated service guide, group a camera by body, strap and lens. Use the accent to identify the part under discussion. For a plain outline, set `hatching` to zero and turn off the grid.

## Acceptance check

Compare front and back views of an overlapping assembly with hidden lines off and on. Confirm that tapping selects the front surface. Test a narrow phone, keyboard-only navigation, a malformed file and two independent mounts. Preserve the included MIT notice when reusing the default clip model.

## Reference

[Raycast](https://www.raycast.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
