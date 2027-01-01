---
name: kinetic-wordmark
description: "Build a kinetic wordmark from stacked letters and a supplied mark. Fit the lowest line to a baseline and pass a ripple through the letters it supports."
---

# Kinetic wordmark

## Use the working template

Stack letters against a straight edge. The next line follows the painted outlines below it. A moving impulse lifts the letters and carries the supported marks with them.

Type a word on each line. Use the token to place a brand mark. Click, tap or press Enter to send a wave through the lettering. Press Space to pause or resume the loop.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the asterisk with an uploaded mark or add a path in a 100 × 100 drawing area. Transparent backgrounds follow the outline of the mark.
- Display fit stretches the letters to fill a wide or narrow band. Original fit keeps their proportions. Uploaded marks keep their proportions in both modes.
- Set Speed to zero for a stationary wordmark. Disable Interactive for placement behind other content.

## What to preserve

The observed edge is made from flat shapes in contact. The bottom silhouettes rest on one line. The ones above settle into spaces between them.

## Implementation

Use the lettering as the actual content of a compact masthead, footer or cover. Start with one or two short lines. Leave room above the letters for their movement. Reserve space for neighboring content with `inset`, `safeTop` and `baseline`, all expressed as fractions of the container.

Split the text into graphemes and measure each painted outline after rotation. Rest the bottom row on the baseline. Pack the next row against the upper contours of all the pieces beneath it. Record the clearance at each contact so that a rising piece can lift its neighbors. Draw the original lettering and artwork at output resolution. Recompute the profiles when the typeface or image becomes ready.

## Brand and content controls

- Set `text` with line breaks. The template reads up to six nonempty lines and forty graphemes per line. Use a font that includes the required characters. For joined scripts or an exact logo, supply the whole mark as an image.
- Place the `token` wherever a mark belongs. A transparent `image` takes priority over `path`, which accepts filled SVG path data in a 100 × 100 drawing area. Without either asset the token itself prints. Clear the token to treat every character alike.
- Use `fit` set to `original` for faithful proportions and close contour packing. In `display`, the letters stretch to fill the band and each custom mark keeps its proportions inside a reserved box.
- Choose one to twelve `colors`. Change `colorBy` for a single ink, alternating rows or alternating letters. The token uses the third ink, cycling through shorter palettes. Turn on `tint` to print the image in that ink. Transparent output omits the paper.
- Tune `weight`, `gap`, `wordSpace`, `variation`, `markSize`, `scale` and `seed` together. The maximum applied tilt is 39 degrees. Set `angle` and `variation` to zero for a level arrangement.
- Set `speed` to zero to stop the loop. Click, tap or press Enter for one impulse. Space pauses or resumes a running loop. Reduced motion gives a new still arrangement on activation. Disable `interactive` for static placement and supply `label` for the readable identity.

## Example adaptation

Use two short lines for a music series and put the venue’s own mark at the end of the second line. Export a transparent still with the same seed for a printed program.

## Acceptance check

Compare the narrow and wide layouts with an asymmetrical upload. Check its proportions and the baseline in a transparent export. Change the typeface after the initial render, test a one-color palette and check keyboard focus against the background.

## Reference

[Google Labs](https://labs.google/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
