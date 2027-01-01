---
name: layout-material-studies
description: "Build a responsive material triptych section. A short heading and an action share a wide line above equal cards. The cards reserve most of their area for a related set of optical illustrations under brief explanations."
---

# Material triptych

Three studies show a dichroic coating on a hollow prism, a block assembly and a lens. One lighting control changes the finish across the whole set.

## Construction

Keep the heading compact and left aligned. Put the global action on the same baseline group, then leave a gap close to half the height of the title block. Space cards just far enough apart for the color of the page to show between them. The sample uses a 1px keyline with no shadow. Each card ends in a live child canvas.

Use a single surface color and six spectral hues for a family. Change topology first. Specify the number of facets and satellites for a cut shape, a matrix of depth values for the bars, and rings with an oblique angle for the lens. Balance their projected masses at the same size. Keep the brightest edge off the surface boundary.

The lighting button changes the color swatches, the base material and the finish on every sample. Bind onChange to update the rest of the product page. Its two accessible labels explain the next action. When adding studies, preserve the per-shape controls while sharing the lighting settings. A new light should shift the full set together.

## Checks

Try two cards and four cards. On a phone, use a column with a shorter art window. With uneven descriptions, check the lower edges of all artwork. Inspect the amber setting against the white surface at small sizes.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Cursor](https://cursor.com/) · [Mobbin](https://mobbin.com/sites/sections/423ba329-5a1b-429c-ac10-f1259c1175dd)

A short heading and an action share a wide line above equal cards. The cards reserve most of their area for a related set of optical illustrations under brief explanations.

Child components used here include `prism-assemblies`.
