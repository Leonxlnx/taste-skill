---
name: relief-terrace
description: Build an orthographic field of raised geometric tiles with continuous quarter-round walls, directional reflections and a movable camera. Use for a tactile architectural backdrop based on a brand’s corner geometry.
---

# Relief terrace

## Read the identity as a section through a solid

Look for a repeated radius, chamfer, corner or notch in the customer’s approved mark. Extract one simple geometric rule that can be machined into a square cell. For a strongly rectilinear identity, leave most caps square and round one corner on roughly a quarter of the grid. A circle-derived identity can use more quarter-rounds. Choose a cap shade, a cap light, a wall color and a reflected strip color. Reserve the darkest tone for occlusion at the base.

Choose the viewing distance from the intended crop. A banner showing four to six full tiles across makes the material readable. For a smaller secondary panel, show eight or nine tiles and reduce relief height. If the scene sits behind type, use a broad low region in the height field beneath the planned text block and move the tallest ridge away from that area.

## Establish a world grid

1. Index the grid by signed integers (i, j). Give every address its own seeded random sequence. Resizing or moving the camera should reveal the same relief rather than rebuilding the visible tiles in a new random order.
2. Use one world unit per cell. For a five-column wide field, start with pitch P near width / 5. Limit P to a third of the width in a narrow portrait. When the aspect ratio becomes extreme, put a ceiling on the number of cells processed along the long axis.
3. Build a stepped terrain from two oblique waves with unrelated periods. Try 0.31 × cos(1.47j + 0.83i) and 0.13 × sin(1.77i − 0.31j) on a base near 1.1. Add at most ±0.2 of seeded variation. A broad crest of 0.62 × exp(−0.6 × (j + 0.58i)² − 0.09 × i²) brings a group of adjacent cells forward. Clamp all heights above the foundation and multiply them by a shared depth.
4. Choose a subset of cells to divide into a lower ledge and an upper solid. Lower the ledge between 0.44 and 0.93 units from the cap, within the available height. On the upper square, replace a corner with a quarter of a circle tangent to both adjoining edges. A radius of one cell creates a quadrant. A smaller radius leaves two straight returns. Rotate the resulting polygon in 90° steps to vary the alignment while preserving the joints.
5. Keep all footprints convex and contained inside their cell. For a concave brand motif, split it into disjoint convex prisms or use a renderer with a depth buffer.

## Project and sort the geometry

For yaw θ and elevation φ, compute c = cos θ and s = sin θ. Use a single transform for every cap, ledge and wall. Translate the result to the desired screen center.

```text
across = x × c − y × s
depthOrder = x × s + y × c
screenX = originX + P × across
screenY = originY + P × (depthOrder × sin φ − z × cos φ)
```

Set the elevation near 27° to expose the walls. A higher angle reveals more of the plan. Project the four corners of the visible screen back into the plane at the highest and lowest expected z values. Pad those grid bounds by one cell to prevent empty edges while rotating.

Sort equal square cells by increasing depthOrder of their centers. Paint the lower ledge before its raised portion. Walk each clockwise cap perimeter and collect the edges that travel right to left in projection. They form the visible wall. Connect these vertices to their lower copies displaced vertically by the actual height difference times P × cos φ. A planar edge flush with a lower side can continue down to the foundation. The curved cut must terminate at its ledge so the exposed crescent remains visible.

## Make the light explain the form

- Use two tints on each cap. Increase the lighter tint toward the key light and on taller cells. Follow the same direction across the whole field.
- For an edge from A to B in screen space, let dx = A.x − B.x and dy = (B.y − A.y) / sin φ. Normalize (dy, dx) to recover the side and forward components of the wall normal. Use the forward component to shade flat facets. Center a narrow specular strip near a side component of 0.6 and a softer second strip near −0.78.
- Interpolate the wall color through the projected midpoints of the arc segments. Use matching stops at a hard corner to keep a sharp change of direction. Skip the vertical seam where the first arc segment and its adjacent line have almost identical normals.
- Add a vertical gradient toward the recess color at the bottom of the extrusion. For each higher neighbor, cast a short fading shadow on the cap, clipped to that cap. Keep its width proportional to the positive height difference. A narrow edge highlight around 0.005P establishes the bevel. Any grain should be still and barely visible.

## Example for a stoneware identity

Suppose a ceramic maker uses a softened right angle on a clay-colored stamp. Use a 0.67-cell fillet, give almost every third cell a rounded cap, and reduce the depth so the plane feels like a field of molds. Let the curved walls catch a cooler strip light.

```json
{
  "background": "#2b191b",
  "colors": ["#c88162", "#ffdfb6", "#97402d", "#8dbab5"],
  "columns": 6,
  "angle": -19,
  "elevation": 38,
  "curves": 0.31,
  "depth": 0.72,
  "bevel": 0.68,
  "grain": 0.25,
  "seed": 312,
  "speed": 0,
  "interactive": false
}
```

The example renderer mixes two fillet radii. To keep just the smaller one, build its four rotations and select the turn directly. Preserve the same tile addresses and lighting.

## Camera and acceptance checks

For interactive studies, map horizontal dragging or touch to yaw and provide arrow-key steps with Escape to restore the initial view. Animate small changes in elevation and height together for an optional slow reveal. A scroll-driven variant can map a bounded local progress value to those same two parameters. Use the composed first frame when motion is reduced and stop updates outside the viewport.

Inspect the field at 0°, 45°, 90° and a negative angle. Check top and bottom corners for gaps. Verify that every curved face ends against a visible ledge, the frontmost wall covers surfaces behind it, and adjacent coplanar faces never show a false vertical seam. Resize between a 390 px portrait and a wide banner and confirm the same central tile stays identifiable. Set depth to zero as a diagnostic. All visible caps should then lie on one plane.

## Reference

The [Crosswire site](https://crosswire.unseen.co/) and its [Awwwards entry](https://www.awwwards.com/sites/crosswire) (Site of the Day · Feb 14, 2023) document the reference reviewed on 28 December 2026. A raised cluster gives way to a fuller relief seen from a changed angle as the page scrolls. The orthographic grid, mint finish, height formula, ambient movement and draggable camera are original design and implementation choices.
