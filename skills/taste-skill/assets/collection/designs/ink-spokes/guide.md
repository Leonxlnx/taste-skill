---
name: ink-spokes
description: Create a loose radial integration illustration with a replaceable center, individually drawn peripheral symbols, pressure-shaped links and clipped halftone fills.
---

# Hand-drawn connections

Choose this for a real hub with a small set of peers. Good subjects include a recording desk and its inputs, a print shop and its processes, or a product with supported services. The drawing should read as a single piece of pen work.

## Plan the symbol family

Identify what belongs in the center. Use the organization's supplied mark when the subject is a brand. Otherwise choose a plain object that names the collection. Around it, select six to ten items that genuinely connect to that center. Keep the order meaningful if one exists. Get names and supported integrations from the client's actual material.

Compare the objects as black silhouettes at 36 px. Alternate a broad solid object, a hollow outline, a narrow gesture and a dotted shape. Two near-identical rectangles next to each other weaken the outline of the group. Simplify the silhouettes or change the order. Many thin icons in succession can leave one side almost empty even when the dots are equally spaced.

## Build a pen and three fills

Work on a local canvas in a 100-unit square per drawing. Use the same dark ink, paper and one signal color across the family. For warm stock, try deep blue-black outlines, light ivory paper and a vermilion spot. Replace the spot with the customer's strong flat color. Leave protected brand marks in their supplied colors.

1. Lay in each outer contour with a few straight, quadratic or cubic segments. Use a bolder perimeter and fewer interior strokes. Make a secondary detail large enough to survive thumbnail reduction. A record can be a heavy disk, an off-center label, one spindle hole and four short arcs.
2. Sample the centerline at roughly one unit of travel. For sample `Pᵢ`, normalize the vector from `Pᵢ₋₁` to `Pᵢ₊₁` and turn it ninety degrees to get a normal `Nᵢ`. Keep the prior normal when neighboring samples coincide.
3. For an outline 4–6 units wide, vary the half-width slowly by about 12% along the path. Add a smaller normal offset with a repeatable phase per stroke. Join the two contours `Pᵢ + (offset ± width/2)Nᵢ`, reversing one before filling. A small end cap closes each line. For free strokes, taper near the ends using a cubic falloff. Keep the pen stable over time.
4. Choose paper, solid ink, flat accent or dots for each silhouette. To lay dots, clip to the closed contour, paint the paper, then draw rows of disks about 5 units apart, with every other row shifted half a step. Keep the disk radius around .22 of the pitch. Restore the clip and draw the outline last. When the illustration is very small, increase pitch or switch to flat fills.
5. Render a clean mask at higher resolution. Downsample once with good filtering for the actual icon size. Keep the original mask for finding attachment points. Transparent corners and enclosed holes matter.

## Compose a loose ring

Assign the central object a nominal width of 120 units. Put the surrounding centers roughly 182 units away. Let `i` run around the ring and use a small individual phase shift `sᵢ` measured in node intervals.

```text
angleᵢ = start + 2π(i + sᵢ) / count
xᵢ = aspect × radius × reachᵢ × cos(angleᵢ)
yᵢ = radius × reachᵢ × sin(angleᵢ)
```

Begin with aspect 1.1, reach .9–1.1, shifts within ±.12 and tilts within ±24 degrees. Vary each for a reason. Give the densest black symbol more air. Bring a narrow bolt closer. Cap each box by its nearest neighbor distance, including the wrap from last to first. Cap the hub width against the nearest radial distance. Fit the union of the outer boxes to the available area with one uniform scale and equal outer breathing room. Recompute the arrangement when symbols are added, removed or reordered.

## Join the actual silhouettes

For each outer symbol rotate the incoming direction by the negative of that symbol's tilt. March from the edge of its own mask toward its center along that ray. The first substantially opaque pixel is the attachment distance. On the hub, use the opposite direction and add a deliberate short gap. Draw a slightly bowed, tapered stroke behind the symbols. Extend its tip a couple of units inside the peripheral ink so no paper slit shows.

For a supplied logo, fit the original image with its aspect ratio intact. Use a user-controlled contact radius, initially .37 of its box width. Assets with large transparent margins need a smaller radius. This avoids reading pixels from third-party images. Give every symbol a concise accessible name even when it is purely illustrative.

## Interaction and adaptation

Keep the first drawing complete. On hover or keyboard focus, trace only the relevant stroke with the spot ink. On tap or activation, hold the selected route. Use a real button for each active symbol, arrow keys for travel, and Escape for clearing. For static art remove the focus targets. Reduced motion should change the stroke color in place. Release image listeners, pending frames and the size observer during cleanup.

For a community print shop, start with the actual workshop stamp at the center. Let six original silhouettes represent mixing ink, coating a screen, exposing, registering, pulling and drying. Draw an open ink cup, a solid coating trough, a dotted lamp, a registration cross, an angled squeegee and a wire rack. Rotate the first drawing to eleven o'clock and give the broad rack an extra 9% of reach. In the supplied component, put licensed transparent images into `center.image` and `items[i].image`. Adjust `contact`, `tilt`, `scale`, `reach` and `shift` per object. For a new procedural family, replace the individual drawing routines and retain the mask and routing algorithm.

## Test and provenance

At 390 px, confirm no visible symbol collides with its neighbors and that dotted fills read as tone. Swap a wide mark for the hub. Remove every other item. Every retained route must meet the correct symbol and clear the hub. Test the selection with keyboard and touch, then mount a second instance with a different palette.

The [Notion site](https://www.notion.com/) and its [integrations illustration](https://mobbin.com/sites/sections/3f425cb0-20a7-4285-9b85-1bb6b66f6e46) were observed on December 28, 2026. A loose ring of black marks with uneven weights and dotted fills surrounds an isolated logo. The cassette, equipment drawings, attachment algorithm and selectable routes are new. The heading and integration gallery fall outside this composition.
