---
name: poster-plane
description: Create an edge-to-edge gallery of physical-looking posters on a shared inclined plane with precise two-axis picking, row staggering, and continuous panning.
---

# Poster plane

## Plan the printed series

Start with the client’s actual poster files or a photographic series with approved titles. Decide whether the visitor needs to read a complete poster, compare many small prints or browse by shape and colour. The reference gives equal visual mass to neighbouring images. For a reading task reduce the column count and flatten the camera before increasing type. Remove generated captions when originals already include typography.

Arrange warm and cool images side by side and reserve negative space for the few titles that belong on photographs. A bright sky works for a short dark heading, a dim floor for a pale two-line one. Check the original file at the intended crop. A title touching a face, a sign or a structural line will be much harder to read after projection. Use the same ink across a family, with per-print exceptions when required by contrast.

## Treat the viewport as a window onto a table

Keep every poster in one coordinate system. Start with about 4.7 pitches across the width, a portrait aspect of 0.71 and gutters at 8% of the unprojected width. If `Pₓ` is the horizontal pitch and `g` is the gutter fraction, poster width `u = Pₓ / (1 + g)`. Poster height `v = u / aspect`. The vertical pitch is `Pᵧ = v + gu`. Gap widths now match in physical space. Equal screen-space gaps would break the depth cue.

Put the top-left origin of the plane at the projection centre. For column `c` and row `r`, place the poster centre at `((c + shift(r)) Pₓ, r Pᵧ)`, where odd rows can shift by 0.18 pitches. Use positive modulo for negative rows. A caption uses local, unrotated poster dimensions, roughly 18% of the width as its type size, 5–6% side insets and a tight 0.9 line height. Keep the whole poster, including its type, in the same transform.

For a camera moving through `(x, y)` in pitches, write CSS transforms in this order.

```css
transform-origin: 0 0;
transform: rotateX(48deg) rotateZ(-24deg) translate3d(var(--pan-x), var(--pan-y), 0);
```

Here `--pan-x` equals `−x Pₓ` and `--pan-y` equals `−y Pᵧ`. Apply perspective on a separate parent with the same origin. Use a distance `D ≈ 2.55H`, for component height `H`, and keep it above `1.14H tan(tilt)` so the projection horizon stays outside the crop. Give the outermost component overflow clipping. A softened edge can use a masked backdrop blur, increasing from zero around the lead print to roughly two pixels at the far corners. Leave the centre crisp.

## Make dragging stick to the paper

For screen coordinates `X,Y` relative to the projection centre, recover the original table position. With tilt `t` and rotation `a` the inverse is

```text
v = Y / (cos t + Y sin t / D)
u = X (1 − v sin t / D)
column = (u cos a + v sin a) / Pₓ
row = (v cos a − u sin a) / Pᵧ
```

On pointer down, store the inverse-projected point and current camera position. For every move set the camera to its starting value plus the down point minus the new inverse-projected point. This compensates for perspective and keeps a grabbed letter under the finger even near a distant corner. Clamp the denominator while a captured pointer travels outside the viewport. With a tap, round the row first, remove its stagger, then round the column and put the shift back.

Project the four screen corners through the same inverse function to discover the visible quadrilateral on the table. For each row crossed by that quadrilateral, expand the row by half a cell plus about 0.2 pitches. Collect the x values where either edge of the expanded band intersects the quadrilateral, plus any corner inside the band. Render only columns between these extremes with the same margin. Recycle departed elements and retain the same image on elements that remain visible. Use a stable index like `positiveModulo(first + c + step × r, imageCount)` with `step` near 38% of the count. If the set is small, check for accidental diagonal repetitions and change the order.

## Movement, scale and evaluation

Give the camera an initial full print at its centre, a focusable region and one polite current-image description. Arrow keys move in sheet coordinates. Home and End return to collection boundaries. A short throw can add about one pitch after release, followed by a 400–500 ms settle. Skip both coast and animation under reduced motion. Touch users should still be able to scroll the page vertically or tap a distant poster. Release pointer state on cancellation and tear down the observer and input listeners with the instance.

Below 400px, try 2.7–3.1 pitches across. Keep the pitch above about one seventh of the height in a tall embed. Recompute the visible quadrilateral after every resize. Test repeated drags through negative rows, interrupted easing and a resize while focused. Keep an identifiable corner under the finger on a long diagonal drag. No triangular voids may appear at the outer edges.

For an exhibition of black-and-white sailing photographs, lay out the existing landscape negatives with `aspect = 1.32`, `angle = 17`, `tilt = 36` and `columns = 3.25`. Set `stagger = 0.5` to separate similar horizon lines. Use pale grey gaps at 5% of print width and omit all captions. The modest camera angle keeps distant masts from compressing into a single stripe.

## Reference

The [Premotio tile study](https://premotio.com/) and [Awwwards listing](https://www.awwwards.com/sites/premotio) (Site of the Day · Dec 7, 2026) were reviewed on December 28, 2026. Its observed traits are a single inclined poster field, continuous outer crop, defined gutters and edge softness. The architectural series, row offset, inverse picking and inertia are design decisions for this adaptation. The reference frames do not establish the gesture response.

### Link the collection to other controls

Subscribe to `posterchange` on your mounting element before calling `mount`. The bubbled event reports the settled center after launch, a click, a drag or a keyboard move. The payload has zero-based `index`, `count`, `alt` and `caption`. Keep the same source array for the caption, detail view and print order. Only valid image URLs participate. Offer a plain list of the collection near the plane for visitors who prefer direct selection.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Anschlag poster wall

An inclined gallery selects real posters for closer reading.

Leave typography inside the work itself. Pick a compact column count that keeps at least one print large enough to recognize.

Use posterchange to update a separate detail view. Provide the same titles as a simple list after the gallery.
