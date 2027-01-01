---
name: shape-proof
description: Build a coherent series of flat geometric illustrations whose curves, handles and cursors express real editing operations. Suitable for a feature row or a single diagram.
---

# Geometric diagrams

Give each operation its own square and one dominant shape. The shape performs the explanation. Handles show how it was made. A nearby cursor can identify the relevant control. Keep the product interface, feature copy and surrounding layout outside the illustration.

## Translate the brief into geometry

Read the feature descriptions and extract the verbs. Bending requires a path and tangents. Repeating needs a center, a spacing rule and a repeated feature. Intersecting needs two outlines and a common area that changes when either operand moves. For another customer, derive the relationships again. Do not retain a flower or a curve simply because it appears in the sample.

Work out two valid states of each operation. In both, identify which point a person would move. Keep editable controls tied to the same parameters that generate the shape. An anchor floating near a contour should be treated as a geometry bug.

## Define the shared material

Use local coordinates from 0 to 1 in both directions. Let `S` be the displayed square's side in CSS pixels. Derive a dark pen width near `max(.0045S, .82px)`, a handle radius near `.024S` and an arrow length near `.10S`. Use a consistent join style and fill every handle with the same pale stock. Square handles indicate endpoints or extents, round handles indicate control points or samples on a contour.

Choose a pale tinted panel, one nearly black outline, warm white handles and three clear brand fills. With a light aqua panel, vermilion, violet and golden yellow hold distinct silhouettes. Use only a few of those fills per plate. Check the contours in grayscale and leave at least 5% of the square around the outermost ink. No shadows are needed.

## Draw three related mechanisms

### A stroke with movable tangents

Use a cubic with endpoints `A, D` and tangents controlled by `B, C`. For an ascending band, start at `(.135, .69)`, use `(.70, .76)` and `(.30, .24)` for the inner controls, then end at `(.865, .31)`.

```text
v = 1 - u
P(u) = v³A + 3v²uB + 3vu²C + u³D
T(u) = v²(B-A) + 2vu(C-B) + u²(D-C)
N(u) = (-Ty, Tx) / length(T)
```

Evaluate at roughly 180 intervals. Add and subtract half the chosen band width along each normal. Join one boundary to the reversed second boundary and close the ends. Use a width near .2. Where a tangent nearly vanishes, use adjacent tangents or revise the control positions. Check the tightest inside elbow for folds, then reduce width or soften its curvature.

Fill once, outline once, then draw segments from A to B and C to D. Put white square handles on A and D and circular handles on B and C. Attach a cursor to B. Changing one control updates the band, segment, handle and cursor together.

### A repeated contour

Choose an integer count `k` between three and twelve and a maximum radius `R` near .35. Give each lobe its own visible peak by sampling a polar curve. For local phase `a` use `r = R × (1 - depth × (1 - cos(k × a)) / 2)`. Convert to Cartesian coordinates about the center, adding a shared rotation to the angle. A depth near .4 makes rounded valleys. A smaller depth approaches a fluted disk.

Draw a handle at each exact peak `a = 2πi/k`. The hub must fit inside `R × (1 - depth)`, including its stroke. Use a contrasting flat disk, or center a supplied mark inside it with clear space. When the shape rotates, compute every peak and the attached cursor from the new phase. Keep the hub at the invariant center.

### An intersection

Choose a circle and a rounded square. Offset their centers equally in opposite directions from the middle. If the desired separation per axis is `s`, the circle center is `(.5 - s/2, .5 - s/2)` and the square center is `(.5 + s/2, .5 + s/2)`. Start with radius .266, side .46 and `s = .205`.

Fill both operands. Clip to the actual rounded square path and paint the disk again in the intersection color. Release the clip and stroke each original contour. A thin rectangular selection frame follows the square's true bounds. Its four corner handles should remain attached through every change in size or separation. Moving the shapes closer must increase the common region.

## Make the series responsive

Keep square corners, equal panel sizes and clear gutters near 13% of a panel's width. For each permitted column count `n`, compute the rows `m = ceil(total/n)`. With gutter fraction `g`, calculate

```text
side = min(width / (n + g(n-1)), height / (m + g(m-1)))
```

Choose the arrangement that yields the largest square. Center an incomplete final row. At 390 px a shallow strip can hold all three artworks, a squarer area fits two above one, and a tall host can stack them. Rasterize from the same normalized paths at the final pixel density. Avoid nonuniform stretching.

## Interaction

Offer an optional state change for the complete square. When active, each plate is a named button. Hover or keyboard focus previews the second state. Selection retains it and Escape restores the first. Interpolate the control parameters over roughly 460 ms with `t²(3 - 2t)`. Recompute the contour before drawing the controls on every frame. When interrupted, continue from the current interpolation value. With reduced motion, show the selected state immediately. Cancel animation and resize callbacks on removal.

## Adapt and verify

For a tile maker, show how a curved edge is cut, how four units form a rosette and how a circular opening intersects the edge of a tile. Pick the actual glaze colors. Change the band to .15, set four lobes at 45 degrees and put the workshop's supplied maker's mark in the hub. Move the cutting disk from an offset of .22 to .12. This gives three different manufacturing steps a common graphic vocabulary.

Inspect both states and a midpoint. No outline should run through a white handle, no cursor should clip against the square and every repeated peak should have exactly one handle. Remove one panel, add a fourth, change the lobe count and test two independent instances. Confirm a static version contains no redundant keyboard stops.

## Reference boundary

The [Figma site](https://www.figma.com/) and [captured collaboration section](https://mobbin.com/sites/sections/68984a95-efe1-4403-a622-91438d1deb46) were observed on December 28, 2026. Flat square fields, dark outlines, editing handles and cursors repeat across a still series. The band, polar contour, clipped intersection and parameter transitions are independently authored examples.
