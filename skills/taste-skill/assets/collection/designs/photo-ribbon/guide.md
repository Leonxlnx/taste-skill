---
name: photo-ribbon
description: "Make a responsive editorial photo ribbon with individual crops and adjustable alignment of its focal photograph."
---

# Photo ribbon

Plan the sequence as a small visual story. Let one wide image establish the context and cut to a detail or portrait. Choose frames with a coherent color grade. Collect focal points and meaningful alternatives for each image.

## Construction

Size each frame from a shared height times its individual ratio. Accumulate frame widths plus a constant optical gap. Place the selected frame at a percentage of the available view and calculate the track offset from its measured center. Set object position from each photo’s x and y values. For drag, preserve pointer capture and normal vertical scrolling, then settle by the nearest useful frame rather than a fixed distance.

## Adapt to the project

Change images, alt, ratio, crop x and y, start, align, portraitAlign, gap, paper and duration. The portrait anchor often needs to move closer to the center so the selected subject stays visible. Preserve sequence and state through resize.

## Example

An exhibition archive can lead with a wide installation photograph, follow it with two vertical details and finish with an exterior. For mobile, center the first portrait and let the next photograph peek into view.

## Check

Replace an image with an extreme portrait, test a list shorter than the frame and make sure a drag does not start a click. Check accessible names and navigation without a pointer. Reduce the settling interval for users who request it.

## Reference

Photographs of varying widths share a baseline and narrow gutters, with the sides of the strip running out of view.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/fb272a0e-62be-4748-86c5-3dceb1ed311d)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Pavé riders

A hand-wound strip of different riders turning the same bend.

Align the road and the vanishing point between photographs. Keep the rider names in matching order.

Use a separate full view for the credits and finer details. Provide the same selection to keyboard and touch.

### Formtag · Band und Papier

Pull the strap across the page, from the first paper proof to the finished pass.

Use alternating wide and tight crops of the same object. Supply natural ratios, align a continuous edge and choose the first visible photograph with start.

Finish with the weave, eyelet and print registration of the object from the cover.

## Keep the whole strip in view

Use `fit: 'row'` when there is no more content to browse. Every photograph keeps its own crop. The strip takes its size from the host, with no tab stop or drag target. Give each record a relative `ratio` and retain a reading order that works at the smallest size.

An external event can change the relative widths. For example, reduce a row of four images to the middle pair when the band drops two instruments. Use the same time source as the sound. Pass a number for every image and keep at least one visible.

```js
host.dispatchEvent(new CustomEvent('ribbon:mix', {detail:{weights:[0,1.3,1,0]}}))
host.dispatchEvent(new CustomEvent('ribbon:mix', {detail:null})) // original proportions
```

The transition duration is in milliseconds. Use `duration: 0` for direct updates. Reduced motion switches without interpolation. If disappearing images carry information, preserve their captions outside the strip.
