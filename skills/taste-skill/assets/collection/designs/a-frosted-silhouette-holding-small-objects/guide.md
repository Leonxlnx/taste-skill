---
name: a-frosted-silhouette-holding-small-objects
description: "Build an independent artwork using a frosted silhouette holding small objects. Render an array of small objects in a shared plane."
---

# A frosted silhouette holding small objects

## Use the working template

A scalloped glass case holds six objects from a space photography kit. The thick interior spreads their colors, while the exposed ends stay crisp.

Move the objects behind the glass with a pointer or the arrow keys. Replace the silhouette, set each object’s depth and control the frost, refraction and reflected light.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose a transparent silhouette with broad interior regions. Fill holes for an uninterrupted case, or leave them open for a window. An empty silhouette becomes a plain rounded case.
- Place two objects across the boundary and one entirely behind it. Coordinates are fractions of a square centered on the artwork. Use a negative depth for an object on top of the glass.
- Turn off enamel to keep original image colors. Set the background to transparent for compositing. Blur provides a visual effect and can leave details legible.

## What to preserve

Small blue icons remain sharp just outside the cloud. Inside its rounded silhouette they become soft patches of lilac, green and gold. A fine bright rim separates the body from the page.

## Implementation

Render an array of small objects in a shared plane. Sample that plane through the alpha of the brand silhouette using a progressively larger blur toward its thickest region. Offset a few samples along a smoothed normal at the boundary. Draw a narrow highlight inside the edge. For objects emerging from the material, reuse the exact same transform for their visible sharp portions. Allow a clean opaque shape when no image is supplied.

## Brand and content controls

Take a closed mask or alpha image, icon assets with depth and position, refractive width, tint ramp, blur radius, light position and outside spill. Offer both a transparent export and a solid surface.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Show illustration tools stored in a frosted pencil case, with a sharp pen tip and ruler just outside the material.

## Acceptance check

Inspect the boundary at two densities and on dark paper. Keep small interior colors distinct while concealing any sensitive content before rendering.

## Reference

[Apple iCloud](https://www.apple.com/icloud/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
