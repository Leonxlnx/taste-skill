---
name: inline-symbols
description: "Compose a compact group of individually supplied illustrations that works inline with nearby text or a product label."
---

# Inline icon group

Pick objects from one semantic family. Match lighting, perspective, outline treatment and visible area. The icon group should carry meaning appropriate to this company and sentence.

## Construction

Measure the ink bounds of each asset and apply optical scaling within same-size frames. Set the gap relative to displayed icon size. Align the group optically to the text's x-height or center of the chosen row. If using a pixel treatment, draw each asset onto a low-resolution offscreen buffer and enlarge with integer-aligned edges. Allocate extra space for hover lift without moving surrounding type.

## Adapt to the project

Expose items with name and src, label, size, gap, pixels, align, background, lift and stagger. Use the supplied company's art and keep the original proportions. Reduce contrast in surfaces behind the icons if the art already uses many colors.

## Example

For a field course, use a backpack, compass and binoculars from the same illustration set beside a short itinerary label. Keep the cluster at the height of two text lines with a compact one-sixth-icon gap.

## First view

The icons open from a compact group into their final positions. `lift` is in pixels, `duration` is in milliseconds per icon and `stagger` is in seconds. Longer lists share a maximum delay of 650 ms across the row. Hover lift is reserved for fine pointers.

The entrance waits for the images and the first visible visit. Place the example below a full screen of text to check it. Scroll past it, then return. The second visit should show the settled composition. A zero duration or reduced motion gives that same view immediately. Keep the exported `designs/_motion/entry.mjs` helper alongside the component.

## Check

Test two assets, an odd group and a nearly full row. If width is limited, scale or wrap the group as a unit. Provide one meaningful combined label when the images repeat the same idea. An idle or reduced-motion state should retain all icons.

## Reference

Related pictograms form a compact visual label.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/e6e87f69-8f6e-42cd-adb6-99a06f281082)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### stielgut · Printer’s samples

One or two complete flower heads identify the inks for the card.

Cut all the specimens at the same size with air around the tips. Use full resolution to preserve the veins.

Select the flowers that will reappear in the final print. Keep one item for a single-variety order.
