---
name: contact-atlas
description: Build a pannable photographic archive from uneven runs of thumbnails. Use when visitors should browse a large visual collection in two dimensions and lift a single work out for inspection.
---

# Assemble an archive on a movable plane

## Decide what neighbors mean

Inspect the collection's metadata and thumbnail crops. Which projects belong together? What sequence would a curator preserve? Can the detail view use the full file behind the crop? In this example the organizing principle is movement. Images of trains, dancers, jellyfish and flight occupy their own rows. For a studio, make a continuous run out of related frames from one commission. Keep the project's name and each image's specific alt description with it.

Reduce the material to a contact sheet first. Aim for two to four pictures between rests. Group similar tones together inside one run, then interrupt the color with a blank column. A sparse run near an outside edge can balance two dense rows through the middle. Preserve a clear entry point for the title at the center. A two-word archive name set tightly at 52–59% of the stage width reads across the seams.

## Lay out an infinite plane

Use units of one thumbnail pitch for editorial decisions. A row stores its starting offset, the ordered photographs, and extra empty pitches after each photograph. A zero leaves the normal gutter. A value of 1.2 leaves space for a little more than one whole work.

1. Choose about 9.7 pitches across the desktop and 4.1 on a phone. Given pitch P, gutter fractions gx and gy and ratio r, set thumbnail width `B = P/(1 + gx)`, height `H = B/r`, and row pitch `Q = H + gyB`. A landscape contact sheet works well with r near 1.62, gx near 0.16 and gy near 0.32.
2. Walk a row with an accumulator. Store the current x for each photo, then increment by one plus its extra gap. The resulting total is the row's repeat period. Offset successive row starts left or right by a quarter to half a pitch.
3. For each row, create enough copies of its sequence to cover the viewport plus one full pitch. Compute the vertical copies from the number of rows and Q. Project positions with a positive modulo, `((v % period) + period) % period`. Place the seam one pitch outside the stage so the outgoing picture has completely disappeared when its next copy arrives.
4. Keep a single pan offset in pitch units. Add it before wrapping on each axis. Resize without losing the viewed neighborhood. Restrict duplicates to local rendering. Keep one logical current image and one tab stop.

For a quiet first frame use a slightly warm light gray field, near-black title and an initial thumbnail opacity around 0.83. Center the title in the looser seam between two rows. On first intentional movement dissolve it through a short blur, letting the pictures reach full contrast. Keep enough image contrast that a pointer can identify each work even before the title clears.

## Handle the two meanings of a press

Capture the active pointer and retain its origin. Below roughly 5px, release means inspect. Above the threshold, translate both axes by the exact displacement, suppress the click that follows release and use a grabbing cursor. Blend a few recent velocity samples. For release speed v and decay time τ near 170ms, compute `decay = exp(−dt/τ)`, advance by `vτ(1−decay)` and multiply v by decay. Stop promptly after a held release or when the next press begins. Avoid a frame loop while still.

For inspection, record the actual thumbnail rectangle, darken the entire field around 65–70% and animate the crop into a centered rectangle matching the source aspect. Limit width to about half the desktop stage or 87% of the phone. Cap height at 79%. Keep object-fit cover active during the change to avoid distorting faces. Keep the grid's world coordinates intact through the return.

Use native thumbnail buttons with descriptive names. Arrow keys move the view through adjacent projects. Focus the selected work's close target during inspection. Enter or Space opens it, Escape or another activation restores focus. Make the field inert behind that view. With reduced motion, keep direct movement and selection while removing coasting, enlarged-view tweens and blur transitions. Release pending input, frame requests and animations during teardown.

## Adaptation exercise

For a textile archive, order by process. Use a short row of dye baths, a longer row of loom details and a third of finished garments. Group three views of each garment with zero internal extra gap, then add 1.35 pitches before the next piece. Set thumbnail ratio to 1.25, desktop columns to 8.3, background to flax and the title to the collection's actual name. A vertical photograph should open at its native proportion even after a square-ish crop.

Drag farther than one row period and one vertical period, then diagonally through both seams. Confirm no jump. Test a rapid press during coast, a click beside a gap, keyboard entry, focus return and Escape. Change one row's length and verify that the rest retain their spacing. Check portrait and landscape detail images on a 390px phone. Resize with a work open and make sure its return remains usable.

## Reference

[Non-Linear Studio](https://non-linear.studio/archive) · [Awwwards](https://www.awwwards.com/sites/non-linear-studio) (Site of the Day · Aug 6, 2024), observed December 28, 2026. The archive overview, displaced rows and single enlarged work establish the central title, two-axis pan and dimmed reading state. The motion-themed photographs, continuity algorithm and momentum constants are specific to this adaptation.
