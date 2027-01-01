---
name: photo-passage
description: "Build a photo gallery that moves through nested openings. Match the edges of a photo or transparent product cutout to the view behind it, then use a step control or swipe to move between views."
---

# Photo passage

## Use the working template

An opening in each photograph frames the next view. The camera moves through a courtyard, a stone passage and a painted arch to reach open water. Each crop is measured in its source image so it tracks the architecture as the viewport changes.

Select a view, swipe sideways or use the arrow keys. Click inside the opening to move forward or outside to step back. Home and End go to either end of the sequence.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Add one to seven images in viewing order. Each image holds the opening for the one after it. Use concise names for the navigation and describe each photo in alt.
- Set anchorX and anchorY to the center of the opening. Set opening and height to its width and height. All four values are fractions of the uncropped source. The last view uses its anchor as a focal point.
- Choose arch, ellipse or rectangle for regular openings. Outline takes a closed SVG path in a 100 by 100 square. Turn on cutout to fit a transparent foreground inside the view and keep it in front of the opening.
- With Controls off there is no button strip or pointer capture. Send image:seek on the mount element with detail { x } from 0 to 1 to move through each registered opening. Choose the most useful final view for reduced motion or send null to reset to Initial.

## What to preserve

The observed headphones share a common line of sight. A cropped foreground shape makes the next item visible through a smaller opening. Keep this relationship between layers. The example uses architecture and a sequence of different photographs.

## Implementation

- Measure each opening on the original image, before cropping. Divide its center coordinates and dimensions by the source width and height. For an opening spanning pixels 300 to 700 horizontally and 160 to 640 vertically on a 1000 by 800 photo, use `anchorX` 0.5, `anchorY` 0.5, `opening` 0.4 and `height` 0.6.
- Start with a simple `shape`. Use `arch` for a doorway, `ellipse` for a lens or circular window and `rectangle` for a square corner. For an irregular edge, select `outline` and supply a closed SVG path as a string. Its coordinate system spans 0 to 100 along each axis of the opening. The path must include the center. A missing or unusable path falls back to an arch.
- For a transparent foreground, enable `cutout`. Keep the entire object on a tightly cropped transparent canvas. Let the mask overlap the inside rim by a few pixels. The foreground paints last so the rim hides the join. Set `paper` for the exposed backdrop. Opaque photos fill the frame by default.
- Begin with `zoom` at 1. Increase it to move closer, up to 3. Check that the crop preserves the feature that leads to the next view. Each subsequent image fits only the visible area of the opening. This keeps the final subject visible even when the frame is very wide.
- If rebuilding the transition, scale the outgoing layer around its opening, move the opening toward the viewport center and recompute each successive crop. Do not stretch one photograph to match the proportions of the next. Stop drawing deeper layers as the smaller opening dimension falls below `minOpening` in CSS pixels.

## Brand and content controls

Replace `items` in viewing order, from the nearest layer through the final focal image. For each new photograph, choose the shape again and update the four measurements. An outline follows the source it was drawn for. The final image uses `anchorX` and `anchorY` for its focal point if cropping is needed.

Keep `name` short enough for the navigation and supply a descriptive `alt` for each view. Localize the group `label` and choose a loaded CSS font stack with `font`. The control shows names and numbers when space permits, names on narrow layouts and numbers alone when the list is dense. A single view hides the controls.

Set `initial` to a zero-based index. Adjust `shadow` to match the material at the edge of a photo. Set `duration` in milliseconds for one step, or use 0 for instant selection. Reduced motion skips the camera movement. Listen on the mount element for the bubbling `viewchange` event. Its `detail.index` and `detail.name` describe the new selection.

## Example adaptation

Place a trail photograph behind the opening of a transparent climbing clip. Match an elliptical opening to the ring and use a mountain shelter as the final view. For an apparel or equipment catalog, place a material detail in the opening of a product, then finish with a photograph showing the material in use.

## Acceptance check

Check three to seven assets on a narrow phone and a wide desktop. Confirm the final subject stays visible, with no slivers of the previous image at the join. Verify that a single Tab reaches the active step, arrow keys move between steps and Home and End reach the first and last views. Test tapping through the center, stepping back at the edge, swiping in both directions and scrolling vertically past the gallery. Test reduced motion and call the returned cleanup function before remounting.

## Reference

[Apple AirPods Max](https://www.apple.com/airpods-max/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### mitgriff · Durch den Griff

A window in the foreground product frames the first glimpse of a destination.

Supply a front plate and a destination. Trace the visible hole in a 100 × 100 local box. Set its center, opening and height relative to the source photograph. The path follows crops without distorting the hole.

Set controls to false for an editorial transition. Use image:seek to move from zero to one. Hold the destination still for a reduced-motion visit and keep delivery terms in HTML.

### Landing Office · Human Scale

An opening between two flights of stairs leads through to the walker. Her height gives away the size of the columns.

Measure the four corners between the parapet and the landing in the first source photograph. Give the second one a low focal point so the walker’s feet stay in the picture. Pass the sticky section’s progress to image:seek.

The text and link are outside the picture. At reduced motion show the final walker without holding the page. Both photographs are still accessible in the row of four posters.

### Pavé · Trouée d’Arenberg

Ride under the race-day gantry into the empty avenue and down to a close view of the cobbles. Select any of the three views directly.

Give each entry in items its src, name, alt, anchorX and anchorY. Align opening, height, shape and outline to the approach in the previous picture. Size opening to the viewport and keep minOpening at 100 so the next exposure appears as the camera enters the gate. Keep controls off for page navigation and send image:seek with x between zero and one.

Compare the 2019 archive photograph with the quiet road and its surface. Keep the date and source of each image available.

### Dessau · Durch die Tür

The red school entrance opens onto the photograph of the glass bridge.

Use one record in items for each view. Supply src, alt, anchorX, anchorY, opening, height and shape from the source image. Set controls to false, choose minOpening and shadow, then send image:seek with x between zero and one.

Match the opening to the photographed doors so the movement follows a real architectural detail.

### Anschlag · Krone, Blatt, Feld

A cut in a tree canopy opens onto a leaf, then a smaller cut leads into the two halves of a farm poster.

Provide three items in viewing order with src, name, alt, anchorX, anchorY, opening, height and zoom. Supply the slanted outline in normalized 100-unit coordinates. Use controls false, minOpening and shadow. Drive image:seek with scroll progress until the first direct selection takes over.

Follow the change in scale from a park to one leaf to a whole landscape and open the two relevant works at the same height.
