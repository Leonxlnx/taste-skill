---
name: layout-painting-explorer
description: "Build a responsive painting explorer section. A shallow header spans a ruled reading list and a much wider map. Focus an entry to trace its path. Select a branch to change the reading list or open a leaf to study a work and follow a related idea."
---

# Painting explorer

Three looking exercises lead into fifteen public-domain paintings. Each branch carries a magnified detail. A selected study opens a full image and a short observation in the reading column.

## Compose the example

Start with one subject and five ideas that help a reader understand it. Give each idea three concrete examples. Write a short leaf label, an invitation for the reading list and an observation with a visible detail the reader can check. In an architecture collection, a branch called Structure might lead to Arch, Truss and Vault. A study of an arch could ask the reader to follow a joint between stones.

Keep the diagram and reading column on the same paper colour. Reserve just over a quarter of the width for the list. Separate entries with fine rules and keep the arrows vertically aligned. Allow the map enough space for letters, image crops and a visible length of line at both ends of a connection. Use a single strong accent for the active path and its matching prompt.

Give studies stable IDs. Use one cover ID per topic, three featured IDs for the opening list and a related ID to lead to the next study. Here the references form a complete circuit through the collection. Pick a detail that will read inside a small circle. Each crop holds horizontal and vertical focus in percent, followed by magnification. Set thumbnailSize to zero for a text-only map.

## Verify

Check the map with fonts loaded. Keep the labels short enough for phone widths. On tablets, place three short reading columns under the map. On phones, stack those entries and reserve a steady height for the map as selections change.

Try a prompt, a branch and a single leaf. Use arrow keys between nodes. Check that the selected work matches the thumbnail, then enlarge it to compare the whole picture with the crop. Test search with an omitted accent, an empty result and a repeat selection. Escape should dismiss the current view and leave focus usable.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Claude](https://claude.com/) · [Mobbin](https://mobbin.com/sites/sections/c6697f91-aa65-4fc9-bc5c-baaed33e974d)

A shallow header spans a ruled reading list and a much wider map. Focus an entry to trace its path. Select a branch to change the reading list or open a leaf to study a work and follow a related idea.

Child components used here include `topic-tree`.
