---
name: city-marks
description: "Place editable logos and wordmarks geographically on a soft projected globe with collision-aware labels."
---

# Geographic logo field

Start with real participating locations and supplied logo variants for light backgrounds. Ask for the priority order if some marks must always be visible. Each place has a geographic anchor, a display name for assistive technology, a logo URL or typographic fallback, and an optical offset. Preserve the mark’s aspect ratio and clearspace.

## Construction

Invert the orthographic projection only inside the circular silhouette. Map the resulting longitude and latitude onto a two-to-one land mask. Include a second copy at the longitude seam to make interpolation continuous. Blend from one brand tint at the top to a second restrained tint at the bottom, with a much paler sea. Draw lifted connections first. Keep marks as upright HTML above the projection so text stays sharp.

After fonts and marks load, measure their rectangles. Project front-facing anchors and candidates just beyond the limb. For each in priority order, test the preferred offset followed by short offsets along and across the radius. Reject placements that leave the host or collide with an earlier padded rectangle. Suppress the lowest-priority labels when there is no good fit. Retain each stable placement across nearby frames to prevent hopping during rotation.

## Adapt the controls

Expose marks, links by name, maximum visible count, camera, scale, mark scale, spacing and type. Each mark may use its own font, weight, tracking, tilt-free italic or image, width multiplier and optical correction. Fit links to geographic anchors regardless of optical padding.

## Trial and checks

Try an independent book distributor with supplied imprint logos and an Atlantic view. Tint the map from butter to terracotta, remove all but the busiest two distribution links and show eight priority imprints at 390px. Verify several wide logotypes after a font swap, escape to clear selection, keyboard rotation, reduced motion and zero overlapping hit boxes after resize.

## Reference

[Shopify](https://www.shopify.com/) · [Mobbin capture](https://mobbin.com/sites/sections/64f1ef93-17c1-4246-b8e1-1224ba62da1b)

White wordmark tiles follow geographic locations around a cropped, softly colored globe. A few arcs pass behind the tiles. The new globe carries editable city wordmarks on an apricot and rose map. Rotation, collision avoidance and selection are additions. Each mark can take a supplied logo.
