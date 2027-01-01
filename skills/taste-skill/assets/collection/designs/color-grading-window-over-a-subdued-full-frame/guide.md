---
name: color-grading-window-over-a-subdued-full-frame
description: "Build an independent effect using color grading window over a subdued full frame. Use one photograph or synchronized source with two grade functions."
---

# Color grading window over a subdued full frame

## Use the working template

A colorist’s proof over a cool valley. The left print emphasizes shadows while the other concentrates warmth in direct sunlight, with a matching scene in the surround.

Move across the frame to compare the two looks. Set exposure, white balance and chroma per look, then set the window size and surround exposure.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an ungraded source. For a subtle proof, set both exposures close to zero and vary just one other property.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

The same hillside extends beyond a bright rectangular window into a dark, low-contrast surround. A vertical division within the window separates two grades. Its position differs between the two captures.

## Implementation

Use one photograph or synchronized source with two grade functions. Calculate a single cover transform from scene dimensions before cutting out the viewing aperture. Outside the mask reduce exposure and chroma gradually toward the page. Inside it, composite both grades at a draggable boundary. Clamp the control position in window coordinates without changing the crop. Put the divider and handles outside all color processing.

## Brand and content controls

Expose a source or matched pair, grade settings, focal coordinates, aperture, edge softness, backdrop falloff, split position, caption face and handle styling. Provide an accessible slider and named preset positions.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Compare a wet print and a scanned negative with the whole contact sheet visible in low light around them.

## Acceptance check

Drag across a feature at both resolutions and look for position drift. Offer both views separately to screen readers and preserve the original color profile where possible.

## Reference

[DJI](https://www.dji.com/de/osmo-pocket-3)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Shoal · Zeichnung und Farbe

Black and white passes over the original photograph without moving its markings. Switch among the stripes, comb rows and fringe.

Set leftSaturation to zero and rightSaturation to one. Keep both exposures and cast at zero. Use the entire aperture with inset, divider and radius at zero. The same zoom, focusX and focusY govern both views. Bind image:seek to entry, the two full-frame choices and a horizontal sweep on the image.

Check whether a marking is still visible when a change of light takes away its colour.
