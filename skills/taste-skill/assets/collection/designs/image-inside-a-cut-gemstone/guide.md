---
name: image-inside-a-cut-gemstone
description: "Build an independent effect using image inside a cut gemstone. Construct a closed irregular polyhedron with one broad face aimed toward the camera."
---

# Image inside a cut gemstone

## Use the working template

A living reef appears inside a refracting gemstone. Screen rays intersect the flat table, two tiers of crown facets and a pavilion. Each hit bends the view of a single photograph according to the face normal.

Turn the stone with the pointer or arrows. Adjust the number of cuts, tilt, aspect, refractive index, depth, crown, spectral separation and surface polish.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- A single high-contrast subject survives the internal reflections best. Crop the subject into the center before adjusting the facets.
- The software path uses a flat table and separately transformed rim facets.

## What to preserve

A large, slowly changing faceted crystal contains a vivid blue image. The central motif is recognizable while outer faces fracture the picture into smaller reflected fragments. A few dim chips catch light around the silhouette.

## Implementation

Construct a closed irregular polyhedron with one broad face aimed toward the camera. Render the supplied image to a texture behind it. Sample that texture using a refracted view direction derived from each face normal, attenuating displacement at the center. Mix in an environment reflection at grazing angles. Chamfer the edges and add weak RGB separation along steep facets. Turn the solid through a restricted range so the main face keeps revealing the subject.

## Brand and content controls

Expose facet seed, central face size, focal point, tint, refraction strength and satellite count. Keep the environment darker than the image.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Frame a monochrome deep-sea photograph inside a smoky teal quartz pendant.

## Acceptance check

Keep the subject identifiable at both rotation limits. Use a still render when motion is reduced or graphics support is limited.

## Reference

[Noomo Showcase](https://showcase.noomoagency.com/) · [Awwwards](https://www.awwwards.com/sites/noomo-showcase) · [Recording](https://www.awwwards.com/inspiration/noomo-showcase-3d-project-preview-noomo-showcase) · Site of the Day · Aug 1, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
