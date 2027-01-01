---
name: a-photo-sphere-seen-from-both-sides
description: "Build an independent gallery using a photo sphere seen from both sides. Arrange rectangular image planes in latitude bands."
---

# A photo sphere seen from both sides

## Use the working template

A rotating exhibition of photographic prints. The camera slips between latitude bands, passes an opening and settles inside with the back row wrapping around the viewer.

Select the surface or press Enter to move in and out. Drag to turn around. Adjust camera travel, sphere size, image ratio, number of rows and spacing.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The scene draws independent tangent planes. Their visible faces reverse at the center so typography and photographs stay readable. The passage slows around the nearest panels.
- The sample loops a small sequence to keep the bundle light. Add more photographs to spread repeats farther apart. The gap setting affects both the meridian and the latitude spacing.

## What to preserve

Colorful rectangular images form a bright globe against black. The viewpoint moves through its surface and smaller tilted pictures surround a dark central opening on the inside.

## Implementation

Arrange rectangular image planes in latitude bands. Set the number per band from its circumference to avoid crowding at the poles. Keep a gap on the approach meridian and guide the camera through it. Prepare an inward-facing copy of each plane with correct texture orientation. Fade between the outer and inner sets around the crossing while maintaining the order of the images.

## Brand and content controls

Supply posters, optional captions, band counts, sphere radius, approach angle, opening width, travel curve and interior contrast. Use image dimensions to constrain angular width.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Move through a sphere of documentary stills to browse the films in a single featured season.

## Acceptance check

Check the near plane clips no featured artwork and internal titles are readable. Offer a flat filmstrip with direct selection and reduced motion.

## Reference

[La boite à slides](https://laboiteaslides.fr/) · [Awwwards](https://www.awwwards.com/sites/la-boite-a-slide) · [Recording](https://www.awwwards.com/inspiration/3d-vr-mask-la-boite-a-slide) · Site of the Day · Nov 23, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
