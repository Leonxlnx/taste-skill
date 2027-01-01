---
name: mark-columns
description: Arrange partner, integration or feature marks in tightly cropped, offset vertical lanes. Includes repeat math, optical sizing and controls for a reversible two-direction glide.
---

# Interlocking logo columns

[Stripe's payments section](https://stripe.com/) places two rows of payment marks in staggered vertical tracks. In the [recorded view](https://mobbin.com/sites/sections/037a5e7b-69b8-436c-85e7-139b95a366e4) there are three visible tiles on the left and two on the right, with an opening cut through the last column. The opposing movement and drag interaction here are an interpretation of a still. Preserve the crop when used as static artwork.

## Resolve the content before drawing

Read the customer's approved mark list and their usage rules. Is a real partnership being asserted? Use the language already approved by the customer. A logo alone cannot establish endorsement. Are the marks allowed on colored backgrounds? Assign brand-safe white, dark or colored fields explicitly per entry. Does the asset include type? Use the complete supplied lockup in image mode. Reserve row or stack mode for a symbol next to an ordinary identifying label.

Aim for one family of marks. Mix a few colored grounds into predominantly white tiles. In the first view make two dark symbols, three white marks or several square app icons unlikely to meet side by side. Reorder the source list after inspecting adjacencies at different phases. Give long or very fine marks extra room. Trim transparent image margins and keep legal exclusion zones.

## Construct the opening

1. Measure the actual allocated space. For the compact version, two columns fit a 420 × 620 slot. Let `n` be column count, `g` the gap, `a` the left inset and `c` the right crop, each distance in tile widths. Compute `tile = width / (n + (n-1)*g + a - c)` and `pitch = tile*(1+g)`. A 0.125 gap, 0.10 inset and 0.17 crop give a tile just over 204 px.
2. Position the left edge of column `j` at `a*tile + j*pitch`. Place one complete tile on the centerline of the opening. The first top is `(height - tile)/2 - floor(height/(2*pitch))*pitch`. Add half a pitch in odd columns. This lets the corners of one lane face the gaps in the next. Keep every tile square.
3. Put the overflow clip on the common opening. The shadow bleeds into the gutter. Try a single dark blue-gray shadow at 14 percent opacity, y offset 0.13 tile widths, blur 0.19 and spread −0.07. Curves around 0.11 tile widths leave an unmistakably rectangular silhouette.
4. Compose each mark within approximately 60 percent of the tile width. For symbols alone start near 36 percent of tile height. Compare apparent area. A thin ring usually needs more size than a dense, black square. Measure names after the typeface resolves. Fit the total width of icon, gap and name as one unit. Never stretch a wordmark.
5. For a wide slot, estimate columns with `round(width / height * 2.75)` and keep two distinct items per added column when possible. Retain two columns on phones. If exact brand pairings matter set `fitColumns` to false and use a narrow host. Confirm that the last visible mark is complete even though its tile is cropped.

## Repeat without a seam

Distribute marks in row-major order. Each column gets every nth item starting at its own index. Let `m` be that lane's length. Add at least one full repeat and two guard tiles at both ends. Advance a shared phase in pitches per second. Multiply its sign by −1 in alternating columns. Translate the whole track by `(positiveModulo(phase,m) - m)*pitch` using its own period. For negative values use `((x % m) + m) % m`. At wrap time a duplicate occupies exactly the same position. Use a single animation clock and retain the fractional phase through resize.

In the sample, a click or Space pauses and resumes. Arrow keys move one pitch. Mouse drag follows the chosen lane. A horizontal touch scrub leaves vertical page scroll available. Reduced motion keeps the stage still and turns activation into a single step. Present the names once to a screen reader and hide repeating copies. Stop the clock offscreen and release observers on unmount.

## Adapt and test

For a design school's tool directory, use approved application icons in image mode with no labels. Place the darkest icon on ice white and the palest icon on a dark field. Try `columns: 3`, `gap: 0.09`, `radius: 0.08`, `stagger: 0.5` and `speed: 0.065` in a 660 × 630 opening. Place nine tools in the three rows. On a narrow host use two columns and verify the resulting uneven lane lengths. Check the first and last item of each lane across a complete loop. Add a tenth mark, reverse speed and repeat. There should be no blank row, sudden jump, cut-off label or duplicate accessibility announcement.
