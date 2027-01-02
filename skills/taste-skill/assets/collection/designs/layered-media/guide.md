---
name: layered-media
description: "Compose a large image, a smaller detail and a supporting backdrop as one reflowable product visual."
---

# Layered media

Choose a primary photograph that establishes meaning and a second asset that clarifies detail. Mark regions of interest before choosing overlap. A low-detail background can provide the color field.

## Construction

Determine the primary rectangle from its aspect ratio and a fixed minimum edge margin. Position the inset relative to that rectangle, not the page. Allocate enough overlap to read as a single composition while preserving both subjects. Use object position rather than stretching. Give both visible plates a consistent edge treatment and split their depth through occlusion. Recalculate safe rectangles for a narrow screen instead of cropping the desktop composition.

## Adapt to the project

Set background, primary and inset assets separately. Each accepts a src, alt and x/y focus. Expose radius, edgeColor, duration and paper. Keep secondary content within the main visual hierarchy. The framing tint can be sampled from a low-saturation region of the image.

## Example

Show a landscape interior with a cropped joinery detail near an unoccupied corner. Use a restrained wood-tone background and a slightly translucent edge where the two photographs meet. Move the inset below the main focal line on mobile.

## First view

The two pictures share a lower edge. Keep that edge fixed while the detail moves out from the main photograph. Use `duration` for the main movement in milliseconds. The smaller plate starts 13 percent later. Both subjects remain visible throughout.

The entrance waits for the images and the first visible visit. Place the example below a full screen of text to check it. Scroll past it, then return. The second visit should show the settled composition. A zero duration or reduced motion gives that same view immediately. Keep the exported `designs/_motion/entry.mjs` helper alongside the component.

## Check

Try a portrait replacement in each slot. Check the focus point at every breakpoint. Hide a purely decorative background from screen readers. A short or disabled entrance should produce the same final crop.

## Reference

An inset image overlaps the lower right of a larger window, with both frames cropped at a shared lower boundary.

[Cursor](https://cursor.com/) · [Selected source](https://mobbin.com/sites/sections/d5d45b77-5ade-432e-8093-994917105c34)
