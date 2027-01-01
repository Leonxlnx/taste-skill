---
name: gallery-cove
description: Build a pannable, inward-curving project wall whose photographic panels share exact seams on two axes and settle around a legible, front-facing selection.
---

# Gallery cove

## Decide what the centre reveals

Use this pattern for image-led project indexes, collections or exhibitions with enough distinct material to fill the surrounding rows. Extract a concise title, at most two short classification lines, a focal point and a useful description from each actual record. Confirm the subject or place before applying any specific geographic name. Keep a project link optional and attach it only if there is a real destination. A first tap on an adjacent panel should bring it into focus.

Choose a lead photograph whose subject is recognisable in a near-square crop. Place contrasting compositions around it. For the marine archive, a turtle against saturated blue sits between dark rock and a light sail. The next row shows a detail of surf directly below it. A visitor can see several different directions to explore before moving. Use the actual project palette as a guide to this ordering.

## Connect the selected project

Use the brand face for both font roles and set `titleWeight` and `detailWeight` to cuts the page actually loads. If one family carries the whole portfolio, use the same cut at two sizes. Keep the shot name short and set the subject on a separate line.

Listen on the mount point for `cove:change` before mounting. Its `detail.index` is the zero-based image index after invalid URLs are removed. A normal tap centres a neighbouring image. To open a project on a second tap or activate the centred item with Enter or Space, enable `activate` and handle `cove:open` with the same index. Also provide a normal, labelled button for the visible action. For previous, next or direct access send `new CustomEvent('cove:seek',{detail:{step:1}})` or use `{index:3}` instead. Vertical scrolling on touch remains available to the page.

## Make the seams meet

Use a container-centred perspective camera and a regular two-dimensional array of cells. The centre of the selected image must have zero rotation and zero depth. Each column leans toward the viewer as it travels away from that centre. Do the same for rows at a slightly shallower bend.

1. For a wide presentation choose a horizontal pitch `Pₓ ≈ W / 2.9`. In a tall phone presentation start around `W / 1.47`. Keep the central panel below about 73% of the height in a shallow embed so upper and lower neighbours remain visible. Set a physical joint thickness of about 1.5% of panel width. With gap fraction `g`, actual width `u = Pₓ / (1 + g)`. At aspect `a = 0.916`, panel height `v = u / a` and vertical pitch `Pᵧ = v + gu`.
2. For each axis choose a bend `b` between adjacent cells, initially 17° for columns and 13° for rows. Convert it to radians. A tangent facet of pitch `P` has apothem `R = P / (2 tan(b/2))`. For each cell, take its integer position minus its camera coordinate. Multiply that difference by the bend to get its angle `θ`. The centre offset is `R sin θ` and the depth is `R(1 − cos θ)`. With zero bend, return the linear pitch displacement and zero depth explicitly.
3. Define independent angles `α` for x and `β` for y. Build the first two columns of the CSS transform from `(cos α, 0, sin α)` and `(0, cos β, sin β)`. Keep the third column `(0, 0, 1)` and set translation to `(X, Y, Zₓ + Zᵧ)` using the offsets from step two. A series of Euler rotations would mix the two tangents, opening diagonal cracks at the corners. The independent directions keep both sides of each joint parallel.
4. Use a shared perspective distance near `1.13 × max(W, H)`. For a vertex at depth `Z`, magnification is `D / (D − Z)`. The outer facets should appear a little taller than the centre. Clamp the highest rendered angle to about 62° by reducing the bend as the visible column or row count increases. Check that the nearest visible corner stays in front of the camera's clipping plane.
5. Render a pool extending about one additional pitch beyond each edge. Index the source by `positiveModulo(start + column + rowStep × row, count)`. A step of five works for the fourteen marine images. Test the full surrounding nine cells for repetition. Reassign an element's image only when the corresponding integer cell crosses an unseen edge.

Check the geometry numerically by temporarily reducing the gap to zero. At each seam, the centre plus half a pitch along its tangent should equal the next centre minus half a pitch along its tangent. That equality holds at fractional camera positions and is the reason to use the tangent formula for the radius.

## Print the label into the image

Place the title at the lower left and right-align the classifier in the opposite corner. Transform the text together with the photograph. Start near 5.7% of the unprojected width in a medium-heavy sans, with compact technical metadata near 2.2% in a mono face. On a narrow card set the metadata underneath the title and use a floor around 15px for the title. Replace long strings with genuine shorter project names when available.

Sample the deepest natural shadow for joints. Put a short transparent-to-black gradient under the text. Compute illumination from distance in cells, for example `rim + (1 − rim) exp(−1.35(dx² + dy²))`. With `rim = 0.47` this keeps the central image clear and lets side images recede. Recompute light continuously as the camera moves. Keep every plate opaque beneath its own shading layer.

## Navigate in two dimensions

For a simple wall, divide drag displacement by the projected pitches. To hold the surface under the finger more accurately, intersect the screen ray with the continuous version of the cove. With pointer coordinates `x,y` relative to the projection centre, find `t` between zero and one satisfying

```text
D(1 − t) = sagₓ(tx) + sagᵧ(ty)
sag(s) = R − sqrt(max(0, R² − s²))
```

Use about fifteen bisection steps. Convert the recovered position back to cells via `asin(tx / Rₓ) / bₓ` and its vertical equivalent. Store the starting camera and the inverse point on press. Offset by the difference between the starting and current inverse points. A tap can use the actual panel's row and column. Snap to whole cells after release so the selected face is upright and front-facing again.

Arrow keys should move through the corresponding neighbours. Home and End return to collection boundaries. Keep a polite live description of the current selection and hide repeated surfaces from screen readers. Preserve page scrolling on touch and make every adjacent row reachable by a tap. Under reduced motion drop momentum and animated recentering. Cancel pending animation and disconnect the observer on teardown.

## Adapt and test

For a ceramics archive, use portrait vessels on a warm dark clay ground. Try `aspect = 0.79`, `columns = 3.35`, `bendX = 21`, `bendY = 8` and `edgeLight = 0.61`. Let the title be the catalogue name and the two classifier lines be the verified body and glaze. Keeping the vertical bend low preserves the roundness of the vessel openings. Increase edge light for dark glazes before brightening the whole image set.

Inspect diagonal fractional positions, the final-to-first wrap, a fast second grab during recentering and a portrait resize. Look for opening seams, label collisions, distorted centre imagery, and duplicate records adjacent to the lead. Test a flat axis, unusually wide media and a guest page that already has vertical scrolling.

## Reference

The [Garcy Studio project archive](https://www.garcy.studio/projects/) and [Awwwards listing](https://www.awwwards.com/sites/garcy-studio) (Site of the Day · Dec 4, 2026) were reviewed on December 28, 2026. Its captured interaction shows an immersive project wall, a diagonal pan, corner labels, a brighter central area and an upright return view. The tangent construction, marine edit, snapping and keyboard model are independent adaptations.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Drehwerk · Bildarchiv

Zwölf Motive aus den drei Produktstudien laufen über eine gekrümmte Wand. Nur das mittlere Bild bestimmt Titel, Vergrößerung und Auswahl.

Passe die Wand von gut drei sichtbaren Spalten am Schreibtisch auf gut eine Spalte am Telefon an. Verknüpfe cove:change mit dem aktiven Motiv. Öffne über cove:open und verschiebe die Wand mit cove:seek auch aus der Großansicht.

Wischen, Pfeiltasten und sichtbare Tasten verwenden dieselbe Reihenfolge. Die Nummern in der Bildtafel und im Briefing folgen der persönlichen Auswahl. Das letzte Motiv wird zum Standbild.
