---
name: screenshot-spotlight
description: "Build an interactive screenshot explainer that lifts real product details from their measured positions."
---

# Screenshot spotlight

## Use the working template

A product screenshot stays in view while one selected region lifts from its exact position and enlarges. The foreground and the matching outline use the same normalized crop.

Select a feature by name or choose its visible region in the overview. Use the arrow keys, Home and End to move between details. Swipe across the illustration on a touch screen.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace src with a screenshot and set alt to describe the full screen. Each item takes a name, an accessible note and a crop rectangle.
- Measure x and width as fractions of the source width, and y and height as fractions of the source height. Both axes start at the upper left.
- For a readable phone view choose a compact panel or a few rows. The component fits all four edges of the selected crop into the available space.

## What to preserve

The reference places functional pieces of a workspace at two depths. A few important objects break the outline of the main surface, and a pointer connects the action to the object. Preserve the visual link between a feature and its home position.

## Implementation

Use one real screenshot for the overview and every enlarged detail. Calculate the crop in the original image, then project its corners through the same transform as the overview. Fit the full foreground crop into free space beside, above or below the selected area. Compare positions for all features before choosing the background size. Keep that background steady when changing the selection.

Return the previous panel to its source rectangle before raising the next one. Straighten the new panel and increase the shadow as it comes forward. Link the visible outer edges of the two rectangles. With reduced motion, show the selected result immediately.

## Brand and content controls

- Set `src` to a clear screenshot from the product. Give `alt` a concise description of the full view. Use a high-resolution capture so the chosen details stay crisp.
- Add one to eight entries to `items`. Give each a short `name` and use `note` for a screen reader description of the feature or value. On narrow screens the control row follows the selection.
- Divide the left edge and crop width by the full image width. Divide the top edge and crop height by the full image height. Save those fractions as `x`, `y`, `width` and `height`. The origin is at the top left. Leave a small margin around text.
- Set `selected` to the starting index, beginning at zero. With one entry, the name becomes a static caption. With multiple entries, listen for `spotlightchange` on the parent. Event detail contains the index, feature name, note and crop coordinates.
- Choose `paper` for the surface. The four `colors` set the active label, other labels, crop highlight and shadow. Match `font` and `captionFont` to the surrounding page. Translate `label` and `errorLabel`.
- Adjust `tilt` in degrees, `zoom` for the desired detail size and `lift` for the shadow depth. Keep the underlying image readable with `shade`. Adjust `stroke` and `roundness`, or turn off `connectors`. Disable `intro` to start with a fully raised detail. Set `duration` to zero for instant switching.

## Example adaptation

Explain a reporting dashboard by selecting a summary, one table row and a chart label. On a 1600 by 1000 screenshot, a rectangle beginning at 200 by 100 and measuring 400 by 250 uses these fractions.

~~~json
{ "name": "Monthly total", "note": "The figure includes every active location.", "x": 0.125, "y": 0.1, "width": 0.25, "height": 0.25 }
~~~

## Acceptance check

Compare the four boundaries of every detail with the original screenshot. Confirm the selected rectangle remains visible after a resize. Try an upper-left panel and a lower-right table row on a 320 pixel screen. Use Tab, arrow keys, Home and End, select a visible region, and swipe horizontally. Test a second source image and update its crop measurements. Keep the labels outside the screenshot so users can distinguish the feature selector from controls depicted in the image. Call the disposer before replacing a mounted instance.

## Reference

[Deel](https://www.deel.com/) · [Mobbin](https://mobbin.com/sites/sections/54b86afb-8267-4325-b51d-763d6a3ea17e)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Grok · First line

A single crop brings the original meeting sentence out of an unmodified screenshot of the editor.

Take the screenshot in the same typeface and size as the demo. Divide the selected rectangle by the screenshot width and height. Do not select another line by accident.

Keep just one detail for a passive explanation. Make the actual record in the editor available with a separate link. The example uses the first line of the included shoot.

### Monet · Distant roofs

The larger stack sits at the left. A small snow-covered roof at the opposite edge comes forward.

Measure the detail on the uncropped scan. This roof occupies a rectangle starting at x 0.737, y 0.347, with width 0.215 and height 0.211. Set the tilt and corner radius to zero. Keep the outline pale against the blue hill.

Use a single area. Open it as it enters and let the component rearrange both views on a narrow page. Keep an accessible full-view button around the illustration with the title in the adjacent label.
