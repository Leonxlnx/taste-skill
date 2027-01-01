---
name: layout-motion-essay
description: "Build a responsive photographic essay with a moving cover section. Scroll or tap the cover to uncover the title, then read the essay or use the rotating image index to jump to a photograph."
---

# Photographic essay with a moving cover

A dance essay uses the same photographs for its layered cover, chapter index and credited reading spreads.

## Compose a photographic essay

Choose a subject with visible changes in gesture, distance or light. Write a title that still makes sense when read in short lines. Save the longest word for the broad italic line. The first and last lines should remain distinguishable while the central image covers part of the title.

Center a short publication name and reserve the corners for the index and return link. Set each row of the headline in cover.lines. At the example’s 0.862 line spacing, four rows of capitals leave just enough paper between strokes. Check the upright and italic shapes in your own font before adjusting the tracking.

Use the first plate for the large image. Alternate a wider view and a tighter gesture in the following pairs. Set coverCount to limit how many photographs overlap the title. Give each plate a short title, a credit and a paragraph that rewards a second look.

## Link the three views

Each plate supplies one image for the cover, chapter index and reading spread. Set focusX and focusY between 0 and 1 to keep a face or hand in frame. Use ratio for the smaller crops and fullRatio for the reading spread. A photoSize near 0.35 leaves both ends of the italic line visible. Use offsetX and offsetY for small corrections, then set layer above 25 on a foreground image if it should overlap the lead.

The index reads titles in plate order. Each gap is a relative share of the circle. Leave about a quarter turn after the final photograph so the other images can reach the top when index.travel is −540 and index.start is 0.5. Sample swatches from nearby photographs and leave the middle open for the chapter names.

## Verify

Scroll through the cover into the essay in one gesture. Open the index from a later spread and press Escape to return to the same position. Try both a photograph and its title as links. On a phone, check the credit stays beside its image and longer text extends the page naturally. Follow the last plate back to the cover and repeat by keyboard with reduced motion.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Walton Family Foundation](https://opportunity.waltonfamilyfoundation.org/) · [Awwwards](https://www.awwwards.com/sites/where-opportunity-takes-root)

Scroll or tap the cover to uncover the title, then read the essay or use the rotating image index to jump to a photograph.

Child components used here include `headline-flock`, `photo-wreath`.
