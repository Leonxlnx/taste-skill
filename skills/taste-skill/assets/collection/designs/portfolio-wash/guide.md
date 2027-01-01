---
name: portfolio-wash
description: Build a full-bleed background of offset project previews that fades into one fixed dark color. Use behind a site's own heading or conclusion when several pieces of work should remain visible together.
---

# Build a fading project mosaic

## Establish the crop

Identify the foreground's eventual reading area from the host design. Where does its first line sit? Which row can carry the strongest imagery? How much visual texture still helps near its last line? Keep the heading, links and controls in the host. This component supplies one decorative surface under them.

Use licensed project captures supplied by the customer. Capture each at matching zoom and remove browser chrome from the frame. Include enough of the masthead or exhibition image to identify it at 200px wide. Sequence light and dark work so a strong white page sits beside a midtone view. Move the two most recognizable projects to the uncut openings of the first row. Keep the edges expendable.

For complete compositions choose `layout: 'image'`, or disable `showType` across the collection. When the source material is a photo essay, build small editorial compositions from its actual title, category and credit instead. The sample demonstrates an edge-to-edge picture, a full-width lower photograph, a centered inset and a divided page. Scale lettering to the preview's own width. Keep large display titles short and leave the picture's subject intact. Typography in this layer is part of the pictured work. Important instructions belong in the host at reading size.

## Set a continuous grid

Let C count **column pitches**, including fractional columns. For a broad section try C = 3.38, preview ratio R = 1.48 and a gutter fraction g = 0.052. Derive pitch P = width / C, preview width B = P / (1 + g), height H = B / R and vertical stride H + gB. The same number of pixels separates projects on both axes. Clip the last row against the canvas. Try corners 0.024B and a near-black gap color.

Use row starts around −0.24P, +0.19P and +0.23P so different vertical seams carry into the next band. For a row phase f and a permitted horizontal shift m, generate integer slots from `floor(−f − m)` up to, excluding, `ceil(width/P − f + m)`. Their centers follow `x = (f + slot)P + B/2`. Give each visible slot the next project and wrap the collection index. Treat extra slots for movement as offstage neighbors. Their presence should never reorder the resting picture.

At phone width, work toward 1.7–1.9 pitches across. Recalculate row count instead of shrinking the entire landscape grid. For a short banner cap the first preview's height around 69% of available height, keeping a second offset row in view. Rebuild only when stage dimensions change.

## Set the wash once

Apply one vertical gradient above all rows, with its coordinate system fixed to the stage. Use the gutter color at the top and the darkest saturated brand tone near the bottom. Start around 50–65% coverage at the top, then reach 95–100% toward the lower edge. Use transparent color mixing so arbitrary customer swatches remain editable. Adjust the start and end stops against the foreground's actual baseline. A wash attached separately to individual projects produces a visible horizontal restart.

Consider parallax only if the host supports it. An offset of 0.08–0.12 pitch at the maximum pointer excursion is enough. Reverse every other row, ease back on pointer leave and keep overlays and gutters stationary. Use passive input, no tab stops and a decorative accessibility treatment. Preserve native touch scrolling. With reduced motion or zero parallax keep the whole matrix fixed.

## Example and checks

For an architecture practice's project index, use 12 finished landscape captures at 1.58 ratio. Alternate a clay model, a bright elevation, a dark theater interior and a plan. Set 3.1 pitches, 0.036 gutters and a 0.012 corner fraction. Turn type treatments off, set the upper color to charcoal and the lower color to very dark olive. Start the wash at 0.08 and finish at 0.88 when the closing heading occupies the lower third.

Preview at 1140 × 620, 390 × 844 and the actual host's shortest breakpoint. Verify both edges at maximum parallax, all row gaps, absence of repeated neighboring projects and the darkest as well as brightest background behind the real foreground copy. Check that host controls receive clicks and that reduced motion yields no movement.

## Reference

[Framer](https://www.framer.com/) · [Mobbin](https://mobbin.com/sites/sections/691de7f3-f65f-4443-a9fd-50ae6ca3d342), observed December 28, 2026. Offset website previews under a deepening blue wash are visible in the capture. The art-directed photo specimens and pointer shift are choices for this implementation.
