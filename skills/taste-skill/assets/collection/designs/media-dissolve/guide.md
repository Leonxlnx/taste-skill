---
name: media-dissolve
description: "Dissolve one side of a photograph into the surrounding surface while preserving a recognisable subject."
---

# Media dissolve

Identify the side that meets the content or color plane and choose a focus point away from that edge. Use a real image with sufficient space for a gradual blend. Avoid dissolving a face or a detail required to understand the product.

## Construction

Use an image layer with an alpha mask over the same color as its surrounding surface. Hold the central region opaque, then use a smooth falloff across the last fraction of the chosen axis. Orient the mask for top, bottom, left or right without rotating the subject. Compute object position from the actual crop and the selected focus point. Align the final transparent pixel to the containing plane.

## Adapt to the project

Pass src, alternate text, x and y focus, edge, depth, paper and duration. For dark backgrounds use the actual surrounding surface color. Change the falloff width independently from any entrance animation. Preserve a clear opaque plateau at small sizes.

## Example

Place a landscape over warm paper with the skyline above the center. Fade its lower fifth into the page and keep nearby typography outside the densest detail. For a side-by-side presentation, move the fade to the edge next to the text and reposition the subject.

## First view

The edge arrives from the side named by `edge`. The subject stays put while the alpha mask contracts. Set `depth` to zero for a hard boundary. When passing live `content`, keep its controls outside the faded area. Restoring the original node on cleanup preserves its listeners.

The entrance waits for the image and the first visible visit. Place the example below a full screen of text to check it. Scroll past it, then return. The second visit should show the settled composition. A zero duration or reduced motion gives that same view immediately. Keep the exported `designs/_motion/entry.mjs` helper alongside the component.

## Check

Check that an enlarged or translated caption does not cross the highest contrast region. Inspect for a one-pixel seam, a visible matte or fading on two edges after the direction changes. Verify reduced motion and meaningful alternative text.

## Reference

The lower edge of any media fades into the surface behind it while the upper detail stays sharp.

[Claude](https://claude.com/) · [Selected source](https://mobbin.com/sites/sections/6b3858df-ac1a-489c-b3bf-295a4e0f9fc1)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Webb-Atlas · NGC 5068

Der Rand des Bildes von NGC 5068 geht in die dunkle Lesefläche über. Die beiden Bilder nutzen den gleichen Ausschnitt.

Set image.src and the image.x and image.y crop in percent. Put edge toward the text column. Match paper with the chapter and set depth to leave enough clear space around the galaxy.

An optical connection to the text gives the photograph room to fill the rest of the page.
