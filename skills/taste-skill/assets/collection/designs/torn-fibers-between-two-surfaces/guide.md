---
name: torn-fibers-between-two-surfaces
description: "Build an independent effect using torn fibers between two surfaces. Generate a seeded height profile from a few low-frequency spans."
---

# Torn fibers between two surfaces

## Use the working template

A woodblock wave opens into an underwater photograph. A coarse deckle and short loose fibers are registered to the same edge throughout the gesture.

Pull across the image or adjust the resting point. Tune the slope, paper stock color, tear depth, loose fiber count, and the number of folds.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Change broad first to set the largest folds. Roughness changes how much structure survives in the shorter fibers. Use two well-separated tones for a convincing paper edge.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

A light, irregular paper edge cuts across a dark painting. Coarse changes in height run across the width. Small bright fibers and speckled gaps continue beyond the main tear. The reverse transition is visible at a second boundary.

## Implementation

Generate a seeded height profile from a few low-frequency spans. Subdivide the intervals at decreasing amplitudes until reaching screen density. Use the same profile to mask both sides of the seam. Add a narrow pulp layer with variable thickness and sparse short threads aligned with the tear normal. Scale the detailed texture in physical pixels separately from the broad contours.

## Brand and content controls

Provide both surfaces, direction, edge depth, roughness at three scales, paper and fiber colors, tear seed and content clearance.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Move from a monochrome rehearsal photograph to an uncoated stock program note with an edge sampled from the theater poster.

## Acceptance check

Test reversed tones, transparent layers and wide screens. Confirm no shared edge exposes the page underneath.

## Reference

[Shopify Editions](https://www.shopify.com/editions/winter2026)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Zisch · Einfüllen

The edge of one photograph crosses the other, from juicing the fruit to filling the tray.

Use two shots with a common tile counter, the same hand and a clear point of interest near the centre. Set speed to zero, follow to false and drive image:seek with the scroll position.

The torn edge follows the pouring direction without a draggable divider.

### Stride · Gerissener Abzug

The lower edge of the sunset tears open to its own rose screenprint. The same rider on both sides stays exactly registered.

Set image and backImage to the original and the identically sized impression. Keep zoom, rearZoom, focusX and rearX aligned. Set depth, angle, seed, roughness, threads and width. Use follow false and speed zero. Bind image:seek to the cover entrance and exit. Match the 1680 × 1219 plane in site.css to both the photo and the rider cut path.

Show the transition from photograph to printed wallpaper without moving the skater independently.
