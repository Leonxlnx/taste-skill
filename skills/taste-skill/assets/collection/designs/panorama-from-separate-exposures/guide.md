---
name: panorama-from-separate-exposures
description: "Build an independent gallery using panorama from separate exposures. Order photographs by heading and register two or more shared features between neighbors."
---

# Panorama from separate exposures

## Use the working template

A horizontal exposure reader derived from an Apollo field panorama with a calibrated film strip. Every frame supports an independent replacement or a crop of the shared scan.

Scrub through the row, select a frame on the index, or navigate by keyboard. Set an exposure offset per frame and replace the master scan or individual images.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The sample is [NASA’s Station 9a Pan](https://commons.wikimedia.org/wiki/File:Station_9a_Pan.webp) by Dave Scott and Jim Irwin. Its own stitched edges remain visible. The viewer divides the scan into equal inspection windows.
- For a new sequence, replace each frame’s src and align the horizon beforehand. Set panWidth to the combined width divided by the common height. Keep wrap off for an open sequence.
- With alignedPanels on, the central strip fills the mount. A click, drag or arrow enlarges one frame. Select it again or press Escape to return to the complete set. The other frames stay visible. Use two to five subjects when they need close inspection.
- For single subjects in wide photographs enter centres as a comma-separated row of horizontal percentages. 70,40,50 keeps the first subject, at 70 percent of its image, near the center of the first frame. Use bias zero for untreated color and one separate src per panel.
- Send exposure:seek with detail.index and optional detail.expanded. Listen to exposure:change with detail.index, detail.expanded and detail.name for an outside caption or record. Indexes start at zero. The normal view still uses the original strip, project name and credits.
- Turn on alignedPanels and onePanorama to move a single window over one uninterrupted picture. Supply one wide image with no image per item. Order the centres from left to right as percentages, one number for each place. The viewport covers the mount at its natural aspect ratio. Use magnification to control how much of the surrounding scene stays visible.
- Give registered items the same src and set motionBand to compare motion trails. Per-image trail is a fraction of image width from 0 to .22. Set bandTop, bandBottom, slope and feather in image fractions. Optional stationary ranges such as "0.12:0.14,0.42:0.45" keep foreground features fixed. No blur is applied by default.

## What to preserve

Adjacent photographs meet along the lunar horizon. Their vertical boundaries, slight exposure differences and individual details stay visible during a lateral pan. A ruled contact strip groups the source frames below.

## Implementation

Order photographs by heading and register two or more shared features between neighbors. Project each onto a cylinder using its field of view, then choose a vertical cut inside each overlap. Preserve each exposure’s slight color cast. Pan the camera around the cylinder center. Build the contact strip from the same heading intervals and allow direct movement to each frame.

## Brand and content controls

Supply ordered photographs, focal lengths, hand-adjusted horizon offsets, captions and optional chapter boundaries. Limit rotation to the available arc for a partial panorama.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Combine eight handmade darkroom prints of a harbor into a 170° survey.

## Acceptance check

Check that a building crossing a seam appears once and the horizon remains level. Provide arrow controls, meaningful captions and a flat image sequence for assistive access.

## Reference

[21 Hrs On The Moon](https://www.21hrs.space/) · [Awwwards](https://www.awwwards.com/sites/21-hrs-on-the-moon) · [Recording](https://www.awwwards.com/inspiration/panorama-gallery-21-hrs-on-the-moon) · Site of the Day · Jul 10, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Monet · Three winter views

Three canvases share a common height. The broadest view follows the passage from blue hills to a yellow horizon.

Use separate images in aligned panels. Locate the centres of the three stacks at 33, 38 and 35 percent. Leave every exposure bias at zero. Widen the selected view on a phone to keep the near face legible.

Send exposure:seek with an index and expanded true. Read exposure:change when the visitor picks a panel. Stop the scripted changes after a choice and carry the selected object number to the full view.

### Nordkai · Inselpanorama

One coastal photograph gives four stops distinct locations. The view moves across the same shoreline, including in the detail view.

For one long scene, set alignedPanels and onePanorama, supply only the image field and leave the individual image addresses empty. Enter centers as left-to-right percentages in centres. Adjust magnification to keep landmarks in frame.

Put important information like walking times into HTML. Connect each stop through exposure:seek and exposure:change with a zero-based index. Escape backs out. Check the first and last stops on a narrow phone.

### Falcon 9 · Anflug

Four frames of the first approach share the width of one photograph. The wide frame follows the stage down to the deck.

Measure the vehicle’s horizontal position as a percentage in each source. List those numbers in centres. Select the corresponding frame using exposure:seek when its caption appears.

Narrow neighbouring photos retain the same subject while the wide one shows the surrounding horizon.

### Sucher · Belichtungszeit

A train stretches into a streak above the street. Three aligned panels share one shot, the bridge and poles remain fixed.

Enable motionBand. Mark the top, bottom and slope of the train in normalised coordinates. Enter stationary strips for pillars. Assign a short, medium and long trail to the same image, then link exposure:seek and exposure:change to the proof sheet.

The stationary street gives a reference for the distance a moving object travels during one exposure.

### Dorothea Lange · Bakersfield

The camera travels across a single 1940 scan, keeping the visible vertical join between the two views of the camp.

Use one image, alignedPanels and onePanorama, three items without src, zero gap and bias, and centres in percentages. Set first to the middle position. Set magnification and duration for the close view. On exposure:seek send the zero-based index and expanded. Return to the unaltered image on the full-view action.

Let the reader compare the two sides of the actual seam without inventing a wider landscape or moving the original join.
