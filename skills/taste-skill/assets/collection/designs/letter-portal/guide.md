---
name: letter-portal
description: Build a scrollable initial or numeral that masks a photograph and expands through one solid stroke to reveal a full frame. Use for an editorial opener, chapter mark or product designation.
---

# Build a photographic initial

Begin with the letter that already identifies the subject. Look for an initial in the title, a chapter number or a single character from the client's type system. If it has no meaning in context, use an ordinary image. The letter needs room to stand alone.

## Plan two crops

- What should someone recognize through a narrow opening? Find an image with one continuous gesture, such as a ridge, a row of dancers or birds rising above reeds. A horizon can cross two separated strokes and still read as one image.
- What is the payoff at full size? Reserve a secondary detail for the part of the photograph that starts under the matte. Preview the actual client font over the shot. A face split through the eyes usually needs a different offset or another photograph.
- Pick a matte from the shadow hue of the shot, then push it darker until the outer contour is visible. The example uses warm near-black `#181618` against backlit reeds. For a night image, a light matte can protect the silhouette more effectively. Supply a contrasting fallback ink while the asset decodes.

## Derive the aperture from the font

1. Load the requested face, weight and style. Segment the first visible grapheme with `Intl.Segmenter` so combining marks stay attached. At a convenient working size of 256px, add the left and right ink bounds for width and the ascent and descent for height. Center those bounds on the frame. Advance width includes sidebearings and can make a slanted letter look off-center.
2. Fit the glyph into approximately 84–90% of the limiting dimension. Apply any horizontal adjustment to both the measurement and the rendered stroke. Keep the image on its own transform.
3. Find a point that stays inside ink. Draw a temporary alpha mask with the long side about 300px and five clear pixels around it. Give outside pixels distance zero. Sweep the opaque pixels forward using one plus the smallest distance above, above-left, above-right and left. Sweep backwards with the opposite neighbors, keeping the smaller value. This gives the half-side of an inscribed square at each pixel.
4. Prefer a large square near the center. Rank each candidate by its distance times `1 − 1.3 × ((dx/w)² + (dy/h)²)`. Subtract around 1.5 probe pixels for antialiasing and convert the winning radius and offset into the original letter coordinates. This works for a hollow O, a narrow I and a diagonal V.
5. For a frame of W by H, the final scale is at least `(max(W,H)/2 + 5) / radius`. Interpolate geometrically between the fitted and final scales. Translate the glyph center by `−offset × (currentScale − startScale × (1 − progress))`. The chosen point approaches the center as its stroke widens.
6. On each change, clear the transparent canvas, paint the scaled glyph and reset the transform. Apply the full image with canvas `source-in`. Return to `source-over` for the next frame. The image uses a cover crop with an independent starting magnification of 1.1–1.35 and a final magnification of 1. At the endpoint draw the photograph across the entire panel.

## Integration and checks

Use a native scrollport with a sticky full-height view and another 1.4 panel heights of travel. Convert `scrollTop` to a fraction of actual overflow. Keep the same fraction on resize. A full-size button lets people open or close by tap, Enter or Space. Cancel timed motion on manual input. With reduced motion, show the two endpoints and switch at the midpoint. Include the letter and the complete photo description in the accessible name.

For a coastal research chapter called **Ocean**, try an O in a 730-weight grotesk on ivory. Set a deep blue breaking wave slightly below center. Start at 1.18× and use 1.1 heights of travel. The initial counter should hide water and the moving crop should carry the foam into view.

At a phone width of 390px and a wide 16∶9 frame, inspect the initial, midpoint and last 2% of travel. Confirm the whole letter fits, the horizon stays level, the counter exits before the last frame and all four corners show the image. Swap in an italic R, reverse scroll and repeat with slow font loading.

## Observation

[Polestar 5](https://www.polestar.com/global/polestar-5/) showed moving car footage through an enlarging model number on December 28, 2026. The stroke search, still-image pullback, subject and tap behavior are independent choices in this implementation.

## Short marks and embedded use

For a model number or a short name set `wholeWord: true` and use the exact title in `letter`. The first twelve graphemes form one aperture. Supply a camera distance that keeps a bright surface under every stroke. Letter spacing comes from the chosen face. Resize the frame to suit the proportions of the mark.

Use `scrollable: false` for a hero, so the parent page receives touch and wheel gestures. The picture still opens with Enter, Space or a tap. A separate control can send the mounting element `new CustomEvent('portal:reveal', {detail: {progress: 1}})`. Use 0 to return to the title. Set `instant: true` for an externally driven scrub. Subscribe to `portal:change` on the mounting element and read `event.detail.open` for the label of your second control. The view switches at the midpoint for reduced motion.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Dish with Flowers

The D opens to reveal the central flower on a seventeenth-century painted dish.

A row of small flowers follows the curve of the D. The space inside the letter conceals the central bloom. A square crop brings the tulips around the rim into view.

Choose a dish photographed from above. Start at 1.19× and move the focus until both serifs sit inside the rim. If a red glaze blends into the terracotta, try the archive’s dark ink (#112453) for the background.

### Coastal Road Survey

Survey crews can trace a coastal road before opening the aerial view.

The A in Atlas frames the road in its left stroke and the shallows in its right. The shoreline crosses the horizontal bar. As the letter opens, a second stretch of water appears beyond the trees.

Choose a route rising from the lower left. Start at 1.17× with focusX near 0.48 and focusY near 0.19. Check that the road stays in the left stroke on a phone. For a night survey, try a pale blue background (#e0e9ff) with a navy fallback.

### Office initial

Koen Sweers’ double staircase sits inside a capital O.

Line up the crossing point of the two rails with a broad stroke. Check that the stairs stay visible when the image returns to the original crop.

Keep the same cut as the name. Use the crop and image contrast to show the railing through the O.

### Elfer · 911

Open a whole model designation into a photograph of the lettering on a red 911 L.

Set wholeWord for a short number or a compact name. Frame the detail with focusX, focusY and closeUp. Change widthRatio at the breakpoint and send portal:reveal from an external action. Read portal:change for its return label.

Use lettering from the real object so opening the type answers a question about its name.
