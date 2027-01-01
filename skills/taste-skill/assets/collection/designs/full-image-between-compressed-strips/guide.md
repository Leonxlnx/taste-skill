---
name: full-image-between-compressed-strips
description: "Build an independent gallery using full image between compressed strips. Set aside a fixed total width for inactive panels and distribute it across their count."
---

# Full image between compressed strips

## Use the working template

A footwear photo index that transfers the open width from one picture to the next without ever changing the scale of the inner photographs.

Select a panel or use arrow keys to pass the wider opening between neighboring slits. Edit each crop, title, the total width at the sides, separation and text scale.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The width for folded panels is a single shared budget. A smaller value keeps the central photograph larger. Use fewer than eight panels on a phone.
- Set contrast to zero if the center captions have sufficient contrast in the source files.

## What to preserve

The selected photo or film fills most of a horizontal frame. Inactive works remain as thin visible slivers on each side. Selecting another item moves the wide opening through those slivers.

## Implementation

Set aside a fixed total width for inactive panels and distribute it across their count. Animate a vector of normalized widths so the shrinking and expanding frames always share a border. Give each image a constant stage-sized inner surface with its own focal point. Reveal the caption only after its panel has the needed width.

## Brand and content controls

Choose images or poster stills, labels, closed width, separators, focus duration and active key. Reduce the number of visible neighbors before strips lose their texture. Keep selection independent of list order.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Build a surf photography viewer with a central wave and narrow foam textures on either side.

## Acceptance check

Test rapid reversal without a gap. Make all works keyboard reachable and provide comfortably sized controls outside narrow slivers.

## Reference

[Accordion](https://www.accordion.net.au/) · [Awwwards](https://www.awwwards.com/sites/accordion) · [Recording](https://www.awwwards.com/inspiration/image-video-slider-accordion) · Site of the Day · Aug 29, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
