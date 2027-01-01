---
name: material-swatches-shaped-by-their-own-stiffness
description: "Build an independent gallery using material swatches shaped by their own stiffness. Build a sample library around a common width, contact patch and camera."
---

# Material swatches shaped by their own stiffness

## Use the working template

A textile viewer built from six measured color and normal maps. A shaded surface curls around a raised ridge, with less drape in the stiffer swatches and a contact shadow along the lower edge.

Select a material and tune stiffness, weave scale, gloss, custom dye, lift, grain and camera position. Replace the paired maps with your own fabric sample.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each sample has a color photograph and an optional OpenGL normal map in Texture image. Clear Texture image when swapping in a photograph without a matching normal map.
- Stiffness broadens the ridge, repeat sets the material scale, and gloss changes the highlight. These adjustable shapes illustrate materials and do not simulate measured fabric properties.
- Drag or use arrows to change the material. Change the viewing angle to check the silhouette and underside.
- To link two galleries of the same samples, dispatch sample:seek on the mount with detail.index (zero-based). Read sample:change, with detail.index and detail.name, from the mount. Match by ID when your views have different sort orders.
- Disable showType if an adjacent caption already labels the selected material.

## What to preserve

Each material sample rests on the same pale ground. Some samples hold a pronounced ridge while others spread into softer folded edges. A strong change in texture remains legible even where two samples share a similar color.

## Implementation

Build a sample library around a common width, contact patch and camera. For each material, form an open drape over the same low support using the sheet’s actual thickness, grain direction and bend resistance. Adjust the visible area until the textures can be judged at the same scale. Light from a fixed broad source grazing the surfaces. Export each view with its own floor shadow and a shared origin. Match the baseline and contact point during switches.

## Brand and content controls

Accept scans or supplied product cutouts, real scale, material properties, drape profiles, floor color, sample names, viewing angle and thumbnail order.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Compare coarse canvas, translucent ripstop and dense felt from a bag collection. Keep their stitch spacing and support size consistent.

## Acceptance check

Verify the surface against the source sample. Test identical hues, bright white material and dark cloth without losing the floor shadow.

## Reference

[PrimeAsia Leather](https://www.primeasialeather.com/) · [Awwwards](https://www.awwwards.com/sites/primeasia-leather) · Site of the Day · May 21, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Kante · Einzelprobe

A check, plain linen, wool or leather settles into a fold with a different sheen and stiffness. The normal map comes from the same material as the photograph.

Pass local base colour, textureImage, tone, repeat, gloss and stiffness per swatch. Leave the external label to the page and use sample:seek for the selected index.

The change in light and curvature explains why two finishes might look different in use.
