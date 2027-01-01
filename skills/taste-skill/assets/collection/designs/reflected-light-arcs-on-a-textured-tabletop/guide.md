---
name: reflected-light-arcs-on-a-textured-tabletop
description: "Build an independent effect using reflected light arcs on a textured tabletop. Use a simple proxy matching the reflective outline of the actual product."
---

# Reflected light arcs on a textured tabletop

## Use the working template

A brushed metal band rests on warm, pebbled leather. A virtual window throws a soft-edged bar of sunlight, a contact shadow and pairs of caustic arcs onto the texture.

Move the window and alter height, camera pitch, bezel section, metal polish and surface photograph. The highlights and contact shadow follow the changing projection.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set the camera and ring shape first. Adjust the reflected ink and polish to match your material, then change the surface independently. The ring is a live solid in the shader.

## What to preserve

A polished object sits in a pool of warm window light. Its contact shadow stretches to the left, while two separated crescents of reflected light fall across the visible wood grain on the right. The closer view reveals another bright arc inside the band.

## Implementation

Use a simple proxy matching the reflective outline of the actual product. Trace a strip of incident rays from one broad light to the proxy and intersect reflected rays with the resting plane. Accumulate their brightness into a soft texture, slightly blurring directions near rough areas. Combine it with a contact shadow and the linear color of the surface so the grain remains visible. In a lightweight implementation, bake several light positions and blend them using a single parameter.

## Brand and content controls

Expose supplied product and floor images, reflective segments, light angle and size, metal tint, blur, surface texture strength, arc intensity and camera crop.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Move daylight across a curved aluminum clasp on olive canvas for a travel equipment collection.

## Acceptance check

Reverse the light direction and confirm both highlight and shadow respond. Preserve texture and avoid detached crescents when the view changes.

## Reference

[Oura](https://ouraring.com/de/store/rings/oura-ring-4)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
