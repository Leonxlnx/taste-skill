---
name: emissive-dot-scoreboard
description: "Build an independent data using emissive dot scoreboard. Rasterize a complete reading and its optional symbol to a low resolution monochrome buffer."
---

# Emissive dot scoreboard

## Use the working template

The arena readout shifts one line at a time through a warm two-tone lamp matrix. Each luminous bead has its own dark surround, core and bloom. The blank frame is a physical border.

Add readings and an optional monochrome symbol per frame. Set the density, illumination, text weight and change interval, or tap to advance manually.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Short values make the strongest silhouettes. Use an image with a transparent background for a separate icon.
- A single frame behaves as a non-interactive readout. Use Speed 0 with one frame when the parent is already updating the displayed value.

## What to preserve

An amber matrix alternates between large numeric readings, tiny secondary values, a compact symbol and a wordmark. Even inactive points are faintly visible through the dark housing.

## Implementation

Rasterize a complete reading and its optional symbol to a low resolution monochrome buffer. Sample once per cell and use an antialiased circle for its emitter. Add a smaller bright core and a low gain, downsampled blur for light spill. Scroll the source buffer by whole columns or dissolve rows in place when changing values.

## Brand and content controls

Allow formatted numbers, headings, icons, calendar strings, cell pitch, bezel depth, substrate color and persistence. Budget enough columns for the widest localized reading before choosing the secondary row.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Rotate a train's arrival time, destination and accessible boarding symbol on a warm white station display.

## Acceptance check

Check punctuation at one device pixel per dot, preserve the current reading in text and stop automatic rotation for reduced motion.

## Reference

[Shopify Live Globe 2025](https://bfcm.shop/) · [Awwwards](https://www.awwwards.com/sites/shopify-live-globe-2025) · [Recording](https://www.awwwards.com/inspiration/dot-matrix-display-shader-shopify-live-globe-2025) · Site of the Day · Jan 19, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Satzball · Points

One reading stays beside its two names until somebody scores.

Make the number of columns match the smallest width and use a low glow for the paper-colored dots. Give this board one frame and keep Speed at zero.

Pass each update to one pairing by its stable key. Keep input separate from the display, with a text equivalent available to assistive technology.

### Takt · Titelanzeige

An amber matrix carries each loop title and its tempo across a dark panel.

Match the name, label and note to a media item. Drive a single frame from the current title or use an ordered demo sequence.

Transport state belongs beside the keys. A separate native live region announces the same status.

## Additional variant

Use **stencil.mjs** to preview a vector symbol on a matrix of real display cells. One draw call samples an SVG path. A second selection sweeps from the old stencil to the new one. There is no timer.

```js
import { sign } from './designs/emissive-dot-scoreboard/stencil.mjs'
const display = sign(canvas, firstPath, { units: 24, cols: 72, entry: true, entryDuration: 1050, duration: 540 })
display.show(nextPath)
display.destroy()
```

Supply trusted path data, the viewBox side in units, an explicit CSS size for the canvas and a text alternative. Adjust cols to keep the narrowest stroke at least one full lamp across at the intended viewing distance. The default palette suits a dark display.

For a display below the fold, enable `entry` and give the lamps time to warm up.
The first path is visible at low power until 60% of the screen (or of its
visible capacity for a large surface) is in view in the foreground. An update
before that point changes the preview. The entrance uses the latest path
once. Set `entryDuration` in milliseconds to tune the warm-up independently
of `duration` for direct changes. It defaults to `duration`.

Keep the destination label in real text. Change the label immediately, then
call `show` for the symbol. Fast changes continue from the current lamp
strengths. A reduced-motion preference shows the final symbol immediately.
Call `destroy` when you remove the display.
