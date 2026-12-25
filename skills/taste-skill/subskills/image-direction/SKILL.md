---
name: taste-image-direction
description: Compose local photographs into an editorial sequence for a place, project or product. Use it when crop, scale and the relationship between frames can show more than a uniform gallery.
---

# Image direction

Open the actual files at full size. What does the visitor need to see to choose, understand or trust this work? Mark the smallest detail that answers that question. A hinge and its joint may matter more than the whole cabinet. A portrait may need the direction of a gaze and the space it points into.

## Choose a sequence

- Look at the first view, a middle view and the close together. Make a change in what the viewer can see. An empty auditorium can show scale. The view from one real seat answers a different question. Let the visitor choose that seat from its view.
- Continue the same light, material and point of view where the subject continues. Switch at a genuine change of place or time. Grade photographs as a set only when permitted. Preserve the colours that people use to compare products.
- With one strong photograph, make one strong image. A closer crop earns another appearance if it reveals something new. With several, choose scale according to the work. Give comparable subjects like products or portraits equal weight. For a changing scene, keep a recognisable detail as the point of reference through the cut.
- When placing a detail photograph across a larger one, mark the overlapping inset with `data-overlap` for the kit check. Keep it clear of the subject, links and copy. On a narrow screen, let it take its own row if necessary.
- Use captions for essential identification, authorship or information the picture cannot convey. Move specifications to the detail view. Skip ornamental rules, labels on every image and groups of thin upright slivers.

## Set the crop

1. Place an accurate local `img` with intrinsic dimensions, a reserved box and appropriate `alt`. Use empty alt text for a decorative repeat. Check `object-fit` and `object-position` against the real subject. A centered subject can stay centered.
2. Fit the live heading and controls at their longest useful lengths. Keep the essential detail and the viewer's way into the picture clear. A small local scrim can help on an uneven ground. If a button covers the subject, change the crop or put the action outside the picture.
3. For an overlay in the full kit, see `focus.mjs` in [the framing guide](../../assets/continuity/README.md#protect-the-subject). Mark the detail once on the uncropped image. Pass the rectangles of the real controls. If no position fits, change the arrangement. A new source or angle needs its own marks.
4. Compose the phone view with the picture in place. If moving the focal point loses the story, use an alternate source with `picture`. Select a suitable file for each device density. Watch the entire transition in both directions. Keep a complete resting view with reduced motion.

## Check the result

Use a supplied photograph of the actual work. Where stock is appropriate, get a licensed photograph of the right material or process. Never present an unrelated property, person or product as the client's. If a needed photograph is missing, design around the available evidence and state the missing shot in the handoff.

Run `node check.mjs path/to/index.html` here for local images, alt text and dimensions. View the page at 1440 and 390 CSS pixels and immediately on both sides of any layout change. Try larger type, a slower image load and a rapid selection change. Verify the caption, visible detail and selected image always agree. Remove a picture whose absence changes nothing.

Keep image credits and the licence with the project. Note adaptations. Use scoped CSS. The examples in `assets/craft/pairs/photo-*.html` in the full kit illustrate changes of scale, placement and light. For a shot list, see `example/` here.
