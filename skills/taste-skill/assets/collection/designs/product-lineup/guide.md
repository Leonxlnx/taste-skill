---
name: product-lineup
description: "Build a product viewer with a face-on selection, a receding lineup and a side-by-side comparison for real images, cutouts and screenshots."
---

# Product lineup

## Use the working template

One dish faces forward while four others turn away at increasing angles. The arrangement uses the projected width of each object. Compare brings two choices forward and keeps both at the same height.

Select a product or choose its name from the list. Use Compare to hold one item and select another. Arrow keys or a horizontal swipe change the second item. Select a product to keep it or use Escape to return.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply product photos, transparent cutouts or screenshots. Auto recognizes a centered circular rim on a plain background. Original shows the full rectangle. Choose round for an explicit circular crop.
- In round mode, x and y locate the center and diameter is a fraction of the shorter side. For a second view, add a backImage and a description in backAlt.
- Adjust angle, turn and depth for the neighboring objects. Previews sets their maximum count. Narrow layouts move the smaller views below the selection.

## What to preserve

The selected image sits square to the viewer. Neighbors turn at progressively different angles and share a ground plane. Their contact shadows follow the projected bases. Leave a gap between them so every visible product can be selected. The comparison view brings two choices forward and keeps both upright.

## Implementation

Use a sized parent and a single ordered list of product images. Give every item a short `name`, a descriptive `alt` and a `src`. Use `detail` for one secondary fact, such as a finish or date. Set `first` starting at one.

Measure each image before laying out the row. Project both edges of an angled item when budgeting its width. Drop a distant preview if there is too little space to identify it. Keep every item available through the title selector. On phones the lineup moves below the main view. Two wide comparison images can stack to use the available width.

Choose a neighboring item to bring it forward. Compare holds the current choice on the left or at the top. Use the other selector, the arrow keys or a horizontal swipe to change the second choice. Either selector can change its own product. Select one of the two pictures to keep it. Done or Escape keeps the first choice.

Listen for `productchange` on the parent. The event provides a zero-based `detail.index`, `detail.name`, `detail.back` and `detail.comparing`. The held index is in `detail.pinned` during comparison and is null otherwise.

## Brand and content controls

- Set `crop` to `original` for screenshots and any image with critical edge detail. The viewer preserves the original rectangle and aspect ratio. Keep `radius` at zero for square corners.
- Choose `auto` for isolated products. The viewer samples the image locally. It trims transparent margins and tests for a centered round rim against a plain background. If the rim is unclear, the full image stays visible. Use local files or assets that permit cross-origin canvas reads.
- For an explicit circular cut, choose `round` and set `x` and `y` to the center measured from the top left. The `diameter` is a fraction of the shorter image dimension.
- Supply `backImage` and `backAlt` when you have a separate rear view. Use the front and back actions to switch between the two files. Comparison uses the fronts.
- Tune `angle`, `turn`, `perspective` and `depth` for the fan. Use `previews` to limit the number of neighboring views. Set `gap`, `size`, `edge`, `shade` and `shadow` to match the subject and lighting.
- Choose `ink`, `paper`, `font` and `captionFont` for the host design. Translate the control labels. Use `duration` for travel time in seconds. Set it to zero for instant changes.

## Example adaptation

Compare art prints in a shop. Use the print title and format for each caption and select `original` to keep the typography and margins intact. Show a photograph of the reverse when there is a stamp or edition number. The pair uses equal display heights, so use the caption for actual physical dimensions.

## Acceptance check

Compare a transparent cutout, a tall poster and a wide interface. Check that the selected product is face-on, no neighboring subject is obscured and both comparison images remain complete. Try an odd and an even count, replace one image, and check a one-item list. Test the title selectors, keyboard navigation, swiping, rear images, reduced motion and changing the container during comparison.

## Reference

[Apple iMac](https://www.apple.com/imac/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Four views

The same stereo photographed from four sides for comparison.

Keep crop set to original. Each frame uses the same camera height. The compare panel normalizes display height.

Replace all views together and give each side a plain name. Compare two angles to check that the control labels still correspond to the same part.

### Lucky Dip · Acht Anhänger

One charm faces the visitor and the other seven recede. Turn the selected piece to inspect it on the chain, or bring a pair forward to compare them.

Map each item from the R436 catalog. Use the same ID for its image and the view on the link. Set previews to seven and angle to 32 degrees. productchange supplies index and pinned for the two selection actions. Retain the native menus for keyboard use.

See how a charm hangs, compare the prices and add either piece directly to the clip.
