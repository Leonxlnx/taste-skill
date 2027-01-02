---
name: logo-globe-to-rows
description: "Build a rotatable logo globe that settles into one or more labeled rows. Keep the active item visible and reachable throughout the change."
---

# Logo globe to rows

## Use the working template

A rotating globe of full-color logos settles into a named collection. The selected tool stays visible in a separate caption while the rows reflow to the available width.

Drag the globe or choose a mark to bring it forward. Select View all or press the active mark for named rows. Press it again to return. Arrow keys move the selection, and Home and End reach the first and last marks.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use transparent marks. Set each scale near one to balance narrow wordmarks against square symbols.
- Give every entry a name and a short category. The name doubles as a fallback if the image is unavailable.
- Use the rows as the initial view when visitors need a complete directory. Longer collections scroll inside the available space.

## What to preserve

The source gives small marks a position on a sphere and a second position in a horizontal formation. Keep the identity of every mark through the transition. Place the selected name and category outside the moving field so a logo can never cross its own caption.

## Implementation

Sample equal areas of the sphere. Rotate the marks and the supporting surface together. Use screen coordinates for dragging so a gesture at either pole has the same effect as a gesture across the middle. Bring the nearest point to the front on release. Keep the images upright. Use depth to change scale and opacity and leave enough space between projected outlines for square artwork.

Preserve input order independently of draw order. Give a short collection a single row when the width allows. Balance fuller rows, center a short final row and keep the labels on separate lines under their marks. Let a dense directory scroll vertically. Follow the active item into view after switching layouts or using the keyboard. Leave the external caption and layout control in place while each mark settles.

Use one native button per mark with the current one in the tab order. Put the layout control next. Pressing the selected mark uses the same layout action. Support arrow keys, Home and End inside the collection. Under reduced motion make the view change immediately. Release captures and listeners during teardown.

## Brand and content controls

Supply 2–36 entries in `items`. Each entry accepts `name`, `category`, `src` and `scale`. Trim excess transparent margins. Keep the full name in the data even when a short mark carries the identity. Initials cover a missing image. Set `first` using one-based order and `view` to `globe` or `rows`. Translate the two layout labels and the accessible group label. Set `dots` to zero for a smooth globe. Adjust `turn` to change the travel per gesture.

Listen on the mount root for `logochange` and `layoutchange`. Both events bubble with a zero-based `index`, `name`, `category` and `view` in their detail. Use that identity to update linked content elsewhere on the page.

## Example adaptation

A studio can group its suppliers by discipline. Use the globe for discovery, label every supplier in the directory and make a nearby case study follow the selected name. Use marks you have permission to publish.

## Acceptance check

Compare a five-mark row, a phone-sized collection and a list longer than its slot. Try a wide wordmark, a missing image and long organization names. Rotate from the top and the bottom, switch views, resize, then confirm that the active label and image still agree. Check keyboard focus, touch scrolling and reduced motion.

## Reference

[Seventeen](https://www.seventeenagency.com/) · [Awwwards](https://www.awwwards.com/sites/seventeen) · [Recording](https://www.awwwards.com/inspiration/sphere-interaction-seventeen) · Site of the Day · Dec 10, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Additional variant

Use **surface.mjs** to turn a set of monochrome SVG paths into the surface of an interactive globe. The default example still supports colored PNG and WebP logos.

```js
import { globe } from './designs/logo-globe-to-rows/surface.mjs'
const view = globe(canvas, paths, { units: 24, ink: '#101a15', columns: 8, cue: i => select(i) })
view.grid(true)
view.pause(true)
view.destroy()
```

Pass trusted inline path strings with the same square viewBox, one per icon. The CSS size of the canvas is independent of its pixel buffer. Set touch-action to pan-y and expose the same choices as labelled HTML controls. Respect reduced motion and connect a pause or grid control for sustained rotation. The sphere slows while a pointer inspects a glyph. Use `onHighlight(index)` to hold a matching caption until the index returns to `-1`. The transparent corners and gaps stay active. An explicit `pause(true)` survives a change in motion preference. In Umstieg a tap on a glyph brings its original path into the catalog.
