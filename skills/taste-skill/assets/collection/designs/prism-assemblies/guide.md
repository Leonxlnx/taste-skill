---
name: prism-assemblies
description: "Build a family of orthographic product illustrations with editable cross-sections, ceramic faces and selectively polished, color-shifting caps. Use when a brand needs a coherent icon system for infrastructure, modularity, light or spatial relationships."
---

# Prism assemblies

Choose a physical metaphor that explains the product. Map independent streams to extrusions, a shared core to a suspended sphere, or facets of one object to a cut solid. Sketch the silhouette in a single color first. A family should share a camera, floor, light direction and material stack. Vary the geometry, topology and action. The attached module has three object builders. For a different product, extend the mesh from its real parts.

## Construction

Use an orthographic camera. With azimuth a = 45° and elevation e = atan(1/√2), set side = cos(a)x + sin(a)y, away = sin(a)x − cos(a)y. Screen coordinates are (side, sin(e)·away − cos(e)·z). Retain cos(e)·away + sin(e)·z as depth. Fit the projected bounds with a shared scale on both axes. Preserve the depth buffer even with a small camera tilt.

For a bundle of related objects, draw a front elevation on a grid. An occupied cell becomes a bar with an eight-corner cross section, narrow inset front bevel, bright lip and a long ceramic body. The pattern option encodes rows separated by /, digits 1–9 for reach and dots for empty space. Compute bounds from all eight corners at both ends of each bar. Set reach from actual data or a hierarchy, never from row order by accident. Recalculate the short contact shadow only when the neighboring cell is occupied.

For faceted forms, connect two rings of vertices to a tip and interpolate texture coordinates per visible face. For a globe, solve z = √(1 − x² − y²) and test each tilted ring segment against that surface. A rear loop must disappear behind the globe. Set the key light high left, give side walls a 12–20% value difference and soften contact near the base. Keep specular streaks narrower than the bevel. Apply a single fine grain pass after lighting.

## Adapt to the project

Start with a porcelain color derived from the surrounding paper and two brand colors. Build a six-stop cyclic reflection ramp by adding lighter highlights, one darker reflection and two interpolated accents. Use spectral color only on the optically active surfaces. A warm near-white product can use ivory #faf7ed, cool diffuse shadows and a ramp of #17463c, #1d8466, #a5e29b, #ffdb86, #ee7754, #773951. For a dark surface, lift the material above the paper and keep an ambient rim on the unlit faces. Expose a transparent background for content overlays.

Pass piece, pattern, elevation, tilt, relief, separation, facets, rings, orbitAngle, satellites, scale, gloss, grain, dispersion, hueShift, seed, speed, material and colors independently. Photographic logos should stay in their approved colors. For an emblem, sample its alpha into a coarse occupancy grid, discard isolated one-cell specks and extrude the remaining silhouette. Preserve clear counters.

## Example

For a three-stage build pipeline, use piece = bars, pattern = 9../66./333 and relief = 1.15. Three planes share one vanishing direction. Encode stage order in reach and use a consistent cap finish. For parallel streams switch to 7.7/444/2.2. Keep the 35.264° elevation and the same lighting to make the two images feel related.

## Check

Test 1 × 1, nonrectangular and 7 × 7 grids and an orbit with zero and eight rings. Check all edges on a dark background, especially seams between two adjacent quads. At icon sizes reduce facet count, remove satellites and keep a readable outline. Use a still frame for reduced motion. For a series, use a row, a 2+1 grouping or a column according to the available aspect ratio. Reuse an offscreen surface and release observers on unmount.

## Reference

The reference places three still studies of prismatic color against white faceted solids.

[Cursor](https://cursor.com/) · [Selected source](https://mobbin.com/sites/sections/423ba329-5a1b-429c-ac10-f1259c1175dd)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Mineral Passage

A crystal, a ceramic filter and a suspended drop illustrate three stages of water treatment.

Three small fragments around the crystal introduce the mineral source. Eight bars frame a clear passage through the filter, with each lower row reaching farther forward. Teal connects the glazed ends to the water, while amber catches the light along the edges.

Edit the pattern 444/6.6/888 from the top down. Leave the center dot open and increase the digits by two with each row. Keep tilt at 0° and elevation at 35.264° for an isometric view. For a new palette, start with three shades of the water color, add two warm reflections and end with a dark blue.

### Midnight Resonance

A tuning fork and five fine rings give a late-night radio station a visual signature.

Amber light travels from an eight-sided crystal to the tips of the tuning fork and across the sphere. Muted violet walls keep the two prongs visible against the dark ground. Five tilted wires pass in front of the sphere and disappear behind it.

In the pattern field, 7.7/7.7/777 builds the prongs and bridge. Keep the final two cells centered and give the lower one the larger digit to extend the handle. For small icons, reduce the ring count to three and raise separation to 1.65. Keep the second swatch light and the sixth dark when changing the palette.
