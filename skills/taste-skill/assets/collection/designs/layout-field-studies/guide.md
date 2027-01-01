---
name: layout-field-studies
description: "Build a responsive photographic field studies section. Choose a study or swipe to change the photograph and its fraction. Open individual photographs from the diagram or browse the complete index."
---

# Photographic field studies

Three studies of fungi pair a counted selection with a full-bleed photograph. Each point opens a credited picture from the collection.

## Curate the collection

Understory is a fictional photographic publication. The figures describe how the ten sample photographs are filed. They say nothing about the frequency of fungi in the wild.

Choose a question readers can answer by looking at the pictures. This collection sorts them by what the photographer framed. Three show spotted caps, five show gills and two show clusters of mushrooms. Put each image in one study. The first image in each group becomes its cover.

The numerator counts distinct pictures in that study. The denominator counts distinct pictures in the collection. A repeated file belongs to the first study that uses it. Set the description with {count} and {total} so an edit updates the sentence and diagram together.

## Set the photograph and type

Move the subject clear of the number using focusX, focusY and zoom. The red cap sits to the right of the figure on a wide screen and below it on a phone. Set the compact crop separately to achieve that shift. Leave a quiet area in the lower left for a brief headline and a sentence.

Choose contrasting ink and highlight colours, then adjust the opacity and centre shading against the brightest cover. Keep the collection small enough for a fingertip to reach each point. Every filled point opens a photograph in the current study. The bright point opens its cover. Hollow points lead to the other studies.

## Verify

Match each count to its group, open the pictures and check their bylines and descriptions. Use the arrow keys to visit a neighbouring study or photograph. Close the index with Escape and check that focus returns. Repeat on a narrow phone and with reduced motion.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Walton Family Foundation](https://opportunity.waltonfamilyfoundation.org/) · [Awwwards](https://www.awwwards.com/sites/where-opportunity-takes-root)

Choose a study or swipe to change the photograph and its fraction. Open individual photographs from the diagram or browse the complete index.

Child components used here include `focal-fraction`.
