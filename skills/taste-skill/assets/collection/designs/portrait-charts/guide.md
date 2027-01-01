---
name: portrait-charts
description: "Build a portrait or product visual with an interactive orbit of distinct time series. Bring a chart forward and inspect its actual samples."
---

# Portrait charts

## Use the working template

A single orbit of glass charts surrounds a portrait. Each panel represents a separate history, with the displayed amount taken directly from its selected sample. The example uses simulated daily audience counts.

Select a side chart or swipe to bring it forward. Move across the front trace to inspect a day and tap to hold it. Left and Right change the chart. Up and Down step through its readings. Home and End reach the first and last samples.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set one label per sample position. Enter plain numbers in each series and leave missing measurements blank. The chart keeps zero as a reading.
- Supply a photo or a transparent cutout. An optional alpha mask matching the photo places the far side of the orbit behind the subject. Adjust the image focus and orbit height to leave the face clear.
- Set Duration to zero for immediate changes or turn on Opaque for solid panels.

## What to preserve

The Autopilot reference places translucent charts at different depths around a person. The side panels narrow as they turn. The subject hides parts of the far side of the orbit. Keep the face clear and make every foreground chart readable.

## Implementation

Use one orbit and one panel per measurement. At rest the selected chart sits in front with its immediate neighbors on either side. As the orbit turns, draw the back panels first, the foreground subject next and the nearer panels last. Apply perspective to the panel corners, lettering and plotted data together. Reserve a margin for the rotated outer corners when the container changes size.

Give each chart its own vertical range. Keep a constant series flat, split a trace at missing values and use the exact sample beneath the selected point for the headline. The traces show changes within each series. Compare exact amounts using the numbers. Keep the selected series, day and reading available as accessible text.

## Brand and content controls

Supply three to eight distinct records in `items`. Each has a `name`, a `unit` suffix and up to 5,000 comma-separated `samples` in chronological order. Use plain numbers. Leave a field empty to indicate a gap. Enter matching names or dates in `labels` in the same order. Position numbers fill in missing labels. The most recent reading opens by default. Choose the starting chart with `initial`, counting from zero.

Set `image` to an image you can use and choose Photo or Cutout. In Photo mode an optional `maskImage` needs the same framing as the photo, with opaque subject pixels and transparent surroundings. The supplied photo has its own outline. Without a mask the panels fade as they move behind the center. In Cutout mode the uploaded subject's own transparency provides the outline. Place the focal point with `focusX` and `focusY`, then move it to the desired vertical position using `faceLevel`. Tune `zoom` after switching subjects.

Adjust `level`, `radius`, `depth`, `size` and `tilt` while checking the space around the eyes. Choose the typefaces, numeric precision, locale and trace colors. Use `opaque` when the background makes the text hard to read. Set `follow` to false to remove pointer parallax. Reduced motion and a zero duration both give immediate changes.

## Example adaptation

Place a transparent recording device in the center and show three measured series for signal strength, playback volume and battery charge. Use short time labels for the shared sampling positions. Give each metric its correct unit. Replace all sample figures before publishing.

## Acceptance check

Click or tap each side chart. Drag through a full turn and check the corners at the halfway positions. Use the keyboard to move between charts and inspect individual readings. Verify the dates, gap handling and displayed amounts against the supplied rows. Repeat at phone width, with a different subject, and with reduced motion.

## Reference

[Autopilot](https://launch.joinautopilot.com/) · [Awwwards](https://www.awwwards.com/sites/autopilot) · Site of the Day · Dec 21, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
