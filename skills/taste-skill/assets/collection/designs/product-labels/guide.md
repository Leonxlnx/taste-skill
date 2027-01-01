---
name: product-labels
description: "Compare product photographs with translucent labels. Open each label for a larger image, full name, value and optional link."
---

# Product labels

## Use the working template

A group of objects shares a shallow display surface. A translucent label on each piece shows its name and a value. Open a label to inspect the full image, description and optional destination.

Select a product or its label. Use the arrow keys to browse. Escape returns to the group.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a transparent cutout or a complete photograph. The viewer trims transparent margins and leaves opaque photographs intact.
- Name and value appear on the glass. Use a short measurement, price or status. Replace the detail, credit and link with each image.
- Size adjusts the relative display size. Anchor moves the label from the top of the object to its foot. Shift moves it sideways.

## What to preserve

The Link reference sets a separate translucent label in front of each object. Preserve the shared ground plane and the change in apparent scale with depth. A label should catch light along its edge while the object stays recognizable through the glass.

## Implementation

Use the visible bounds of each product and keep its contact shadow close to its foot. Arrange the group in shallow depth, then move the labels to alternating sides in a narrow space. Use another page when adding a product would make the names unreadable.

Open an object from its picture or its label. Bring the object forward and expand the glass into a readable detail. Keep the primary link in reach while long text scrolls. Support the arrow keys, Home, End and Escape. Restore focus to the selected label on return. Skip travel and pointer lifts under reduced motion.

## Brand and content controls

Supply 1–12 `items`. For each record set `src`, `name`, `value`, `alt`, `detail`, `credit` and an optional `link`. Use HTTPS or a same-site link. Change `linkLabel` and the group `label` to fit the collection. Keep the visible value short. Long names and values appear in full when opened.

Leave `size` at 1 for a normal product and adjust it for visual weight. Measure `anchor` from 0 at the top to 1 at the foot. A negative `shift` moves the tag left and a positive value moves it right. Set the maximum `columns`, depth, glass tint, blur, paper and fonts for the host. The starting `first` index is zero-based. The parent can listen for `productchange` to read the current index, name, value and view.

## Example adaptation

The included glass vessels use the heights and dates recorded by The Metropolitan Museum of Art. The composition adjusts apparent size for depth. It does not show the pieces at a common measurement scale. To build a product comparison, upload transparent photographs, enter a size or price for each item and link each detail to the matching product.

## Acceptance check

Compare a transparent cutout and a full photograph. Confirm the label clears the product's identifying feature. Open the first and last items from a phone, follow the keyboard order and check that adjusting the item count preserves access to every detail.

## Reference

[Link](https://link.com/de)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
