---
name: a-radial-network-of-document-thumbnails
description: "Explore an image collection as a radial tree and inspect the selected work, title and supplied date."
---

# A radial network of document thumbnails

## Use the working template

A catalogue tree gives each group a representative and fans its remaining works into the outer band. Focus any thumbnail to study it at the center without rotating the others.

Select a print, move with the arrow keys or use Home for the cover. Replace groups and images, designate each group’s first work and change the spacing, bundle tension and sizes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Group images in reading order. Give each work a descriptive name. The first work is the branch, followed by up to 14 additional works. The guide supports up to 12 branches.
- The example groups use a curatorial arrangement of open-access images from the Metropolitan Museum of Art.
- When Show name is on, the main font sets the work title. A final date in parentheses uses the caption font. The full name remains available to screen readers.

## What to preserve

A relatively large preview sits at the center, with smaller, legible project previews around it. Fine spokes spread through these previews to a much denser outer ring of miniature documents.

## Implementation

Start with a cover and ordered groups. The first work represents each group on the inner ring. Additional works spread along the outer arc. Tap a thumbnail or use the arrow keys to change the center image. Home or a tap on the center returns to the cover. The visible title can shorten to fit while the accessible reading retains the full name.

## Brand and content controls

Set the cover, grouped works, selected item, image proportions, fan, branch sizes and colors. Each name may end with a date in parentheses. Use the title font for the name and the caption font for this optional date.

Only include a parenthesized date when the collection record supplies one. Works without a date use the title alone.

## Example adaptation

Trace a published annual report back to its chapter layouts, tables and photography, with a larger preview for each direct dependency.

## Acceptance check

Try a long name, a dated name and a work with no date. Check that the selected work and accessible name agree. Keep the date legible on a phone and allow a long title to end in an ellipsis.

## Reference

[Observable](https://observablehq.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
