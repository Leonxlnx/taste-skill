---
name: a-halftone-reveal-that-holds-the-subject-in-light
description: "Build an independent effect using a halftone reveal that holds the subject in light. Prepare two registered renderings of the same view plus a mask of the object that should stand out."
---

# A halftone reveal that holds the subject in light

## Use the working template

A warm halftone screen gives way to a sunlit portrait in two passes. The jacket and face separate first and retain their yellow ink as the surrounding trees change.

Change the print angle and dot pitch. Move through the exposure with the pointer. Replace the portrait and its foreground mask separately.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an opaque cutout on a transparent ground as the mask. It shares the main image geometry. If you enter an outline instead, use intrinsic coordinates and enter the drawing width and height.

## What to preserve

A phone, a hand and a steering wheel appear with sharply defined fields of dots. A near-monochrome frame gives way to full color. The wheel stays bright inside its silhouette as the surroundings regain detail.

## Implementation

Prepare two registered renderings of the same view plus a mask of the object that should stand out. Compute a dot radius from linear luminance on a stationary grid. Animate the threshold for returning color to the surroundings separately from the one inside the mask. Give the subject a brief solid ink phase and draw a few shrinking dots along its edge during release. Keep the screen anchored to the image even as the host resizes.

## Brand and content controls

Expose stills or muted frames, subject masks, grid angle, pitch, dot profile, ink and highlight colors, phase lengths and the input progress value.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Transition from a printed halftone bicycle photograph to a full-color studio view with the frame briefly picked out in sky blue.

## Acceptance check

Inspect the mask at every quarter of the transition. Guard against flashing, aliasing and visible seams at different pixel densities.

## Reference

[Autopilot](https://launch.joinautopilot.com/) · [Awwwards](https://www.awwwards.com/sites/autopilot) · Site of the Day · Dec 21, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### laufwerk · Im Plattenfach

A grainy print of the sleeve develops into the complete photograph of a CD rack.

Draw the closed sleeve in the original coordinates of the photograph. Align the screen and exposed versions with matching crops and focus.

Set the first exposure over the printed cover. Sweep away the dot layer as the visitor enters the page.
