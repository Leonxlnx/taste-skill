---
name: numbered-instrument-diagram
description: "Build an independent data using numbered instrument diagram. Trace the device in a single SVG coordinate system."
---

# Numbered instrument diagram

## Use the working template

A five-point guide to a tabletop sampler. A waveform window, sixteen pads and a pair of faders replace the original keyboard. A custom device view can take the place of the entire drawing.

Select a point or step through the parts with arrows, Home and End. Edit the image, marker positions, colors, descriptions, typography and outline scale.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Register a replacement photo to its full natural dimensions. Marker x and y values are fractions from its top left.
- The audio controls are an annotated illustration. Keep notes short enough to follow on a phone.
- With Legend off, the annotated image takes the entire area. Use a matching aspect ratio and write the text next to each detail in HTML. With Controls off, each image carries the active part as its accessible description. Send product:seek with detail { index } starting at zero. An interactive version emits product:part with the same index on a change.
- Optional for repeated static images, supply a resolveImage(src) callback at mount. Return a ready image element or a prepared canvas with src, naturalWidth and naturalHeight. Return undefined for a normal image load. Keep the function out of JSON.

## What to preserve

The upper casing of a compact instrument is opaque white. Fine pale outlines describe the controls below on black. Red and yellow numbered markers pick out individual knobs and pads, and the current number matches a description at right.

## Implementation

Trace the device in a single SVG coordinate system. Group repeated keys and vent slots with reusable symbols. Fill the outer shell selectively to distinguish its silhouette from the wiring-like outlines. Anchor each numbered dot to the control center plus a measured offset. Highlight the selected number and update a single linked explanation by ID.

## Brand and content controls

Supply an orthographic reference, part names, descriptions, marker positions and functional groups. Use separate inks for groups and preserve the device outline at every scale.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Explain the exposure dials and film transport on an analog camera with eight indexed points.

## Acceptance check

Enlarge hit areas independently of dots. Provide a synchronized keyboard list and move explanations below the drawing on narrow displays.

## Reference

[Telepathic Instruments](https://telepathicinstruments.com/) · [Awwwards](https://www.awwwards.com/sites/telepathic-instruments) · [Recording](https://www.awwwards.com/inspiration/instrument-explorer-telepathic-instruments) · Site of the Day · Mar 28, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Umweg · Taschendetails

Step through four actual fittings on a single photograph of a crossbody bag.

Map the two zipper pulls, adjuster and buckle as coordinates within the image. Keep the second line brief enough to read on a phone.

A matching front photograph can be substituted for an alternate fabric. The four points remain anchored to the same hardware.

### Takt · Draufsicht

A still overhead view locates the aluminium edges, arrow cluster and USB-C cable as close-ups approach.

Use a top view and set the pin positions as fractions of its width and height. Show controls for pointer navigation or feed product:seek from captions.

A numbered locator preserves the size and position of small hardware features between changes of scale.
