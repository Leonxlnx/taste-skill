---
name: illuminated-grid-registered-to-a-landscape
description: "Build an independent artwork using illuminated grid registered to a landscape. Project a street or sampling grid onto a height surface using the same view as the underlying image."
---

# Illuminated grid registered to a landscape

## Use the working template

A lunar photograph with editable ground registration replaces the desert. A viewfinder restores the original lunar surface inside the inspection field, while moving signals follow a shared perspective grid.

Drag the focus frame or move it with the arrow keys. Fit four control points to another landscape and tune the number of grid paths, beams, falloff and crop.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an oblique view with an exposed ground plane. Set the anchors clockwise from the distant left. Negative or greater-than-one values carry the near corners beyond the frame.
- Keep the far edge horizontal only on a level plain. The projection preserves straight lines, so use landmarks on the same flat surface. The photograph supplies framing only. The marks are illustrative and carry no measured terrain data.
- Carry the brand color through a few lit intersections. Let luminance differ between the glass and the rest of the exposure so a person can locate the focus window without motion.

## What to preserve

Thin bright right-angle paths light up a muted aerial landscape. The view then concentrates in a framed translucent region while the terrain remains visible around it.

## Implementation

Project a street or sampling grid onto a height surface using the same view as the underlying image. For a photograph without depth, fit a four-corner homography to a visible patch of ground. Run short brighter dashes through a small subset of paths and tint active junctions. Reveal a clipped inspection region with the matching crop at higher contrast.

## Brand and content controls

Set the terrain, area corners, line network, junction data, perspective, contrast and number of moving segments. Use supplied coordinates when lines carry geographic meaning and label illustrative connections as such.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Show irrigation paths crossing an orchard in a muted drone image, with the inspected block highlighted in pale gold.

## Acceptance check

Check four reference landmarks after resizing. Avoid false alignment and retain a static, clearly outlined selected area.

## Reference

[EDOLUS](https://edolus.com/) · [Awwwards](https://www.awwwards.com/sites/edolus) · [Recording](https://www.awwwards.com/inspiration/planetary-network-edolus) · Site of the Day · Oct 4, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Webb-Atlas · NGC 604

Das verschiebbare Suchfeld auf NGC 604 markiert die Hohlräume im Gas. Im Großbild bleibt die Aufnahme frei.

Use image, scanWidth, scanHeight and pointerX and pointerY to set the initial region. Place anchors in its corners. Reduce traces and dimming for delicate details and keep an unobstructed view available.

The rectangle follows the bright boundary between the gas and its cavities. It has no measurement function.
