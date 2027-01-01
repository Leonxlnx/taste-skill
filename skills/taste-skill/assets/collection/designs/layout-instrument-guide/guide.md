---
name: layout-instrument-guide
description: "Build a responsive instrument guide section. A very shallow divided navigation spans the width. A wide title region leads to a three-column field where a dark square visual occupies the middle half and the introduction sits low on the left."
---

# Instrument guide

A field guide uses the segmented navigation to choose an instrument. Each one has its own image and connections. Selecting a node reveals its purpose in the open side column.

## Design around a working diagram

Keep the divided navigation and the visual in the same grid. The outer columns share one quarter of the width each. Let the title use the full row. Align the short introduction with the bottom margin of the dark central field. Use the other side for the selected signal description. A few rows of negative space between these elements are intentional.

Choose one small, high contrast silhouette for each instrument. Give every input and output a short title, a unique explanation and a single-color transparent icon. Select two or three related signal colors. Preserve the separation between the two banks even when one side has more entries. Use up to seven points per bank and size the display around the longest side.

The route canvas handles pointer and keyboard states internally. Its selection callback updates the live region and also passes the active node to the host. A change to the instrument always unmounts the previous diagram and clears its selection.

## Responsive tests

Try two and five instruments. On small screens the instrument choices can scroll horizontally and the readout sits directly under the diagram. Try selecting every endpoint using Tab and Enter, then clear the selection with Escape. Check both long and short labels.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Mistral AI](https://mistral.ai/) · [Mobbin](https://mobbin.com/sites/sections/6c4be0ca-2175-4005-8cd7-a31bb99effc9)

A very shallow divided navigation spans the width. A wide title region leads to a three-column field where a dark square visual occupies the middle half and the introduction sits low on the left.

Child components used here include `pixel-routes`.
