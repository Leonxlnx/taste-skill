---
name: fill-gauge-cut-to-an-object-silhouette
description: "Build an independent data using fill gauge cut to an object silhouette. Use a solid silhouette tied to the measured material."
---

# Fill gauge cut to an object silhouette

## Use the working template

A material gauge uses the actual alpha of the selected object. The first example measures a carafe. The dissolving edge orders pixels by a perturbed position until the requested fraction has been assigned.

Upload a transparent silhouette or use the drawn bottle. Choose area or linear fill, adjust the fraction, grain size, scatter band or direction.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Area mode ranks pixels by a noisy coordinate, then accumulates the opacity within each bin. Length mode uses a linear threshold. Use transparent PNGs with clean edges.

## What to preserve

A bottle on its side acts as a percentage bar. The blue region changes into a cloud of fine particles at the boundary with the pale remainder. A large fraction underneath makes the reading explicit.

## Implementation

Use a solid silhouette tied to the measured material. Decide whether the value denotes length or occupied area. For area, calculate cumulative alpha in columns from the mask to locate the correct boundary. Around that location replace a narrow band with seeded, evenly distributed dots. Balance the filled and empty dots to retain the measured area. Show the formatted value alongside the shape.

## Brand and content controls

Accept mask, fraction, explicit label, unit, reading direction, area mode, particle radius, transition width, ink colors and progress. Respect different neck and body proportions.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Display reclaimed material in a bicycle frame, using powder-blue particles where the new alloy begins.

## Acceptance check

Compare the fill against a numerical integration for zero, a small share, half and full. Avoid dithering at the endpoints and provide an accessible value.

## Reference

[Breaking](https://www.breaking.com/) · [Awwwards](https://www.awwwards.com/sites/breaking) · [Recording](https://www.awwwards.com/inspiration/brand-in-motion-on-solutions-page-breaking) · Site of the Day · Aug 14, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
