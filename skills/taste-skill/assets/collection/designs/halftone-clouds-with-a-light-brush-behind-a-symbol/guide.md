---
name: halftone-clouds-with-a-light-brush-behind-a-symbol
description: "Build an independent background using halftone clouds with a light brush behind a symbol. Sample a low-frequency grayscale sky through a dot screen whose radius follows local luminance."
---

# Halftone clouds with a light brush behind a symbol

## Use the working template

Smoke passes across a fine diagonal dot screen. A mint wake spreads across it without shifting a single dot. Text or an emblem can be placed above the entire surface.

Trace a path through the field. Change the print angle, halftone pitch, value range, wake spread and fade time.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The screen uses an ink pair, a pale cloud color and two glow colors. Increase pitch when exporting a large banner.
- The foreground belongs to the host. A transparent image placed over this surface stays sharp at every size.

## What to preserve

Large grayscale clouds break up into small repeated dots. A bright mint trace crosses the screen behind a pale mark, leaving a diffuse glow that fades along the path. The symbol stays distinct as its profile narrows.

## Implementation

Sample a low-frequency grayscale sky through a dot screen whose radius follows local luminance. Layer a separate low-resolution light buffer over the screen. Deposit smooth brush samples at a fixed distance along pointer motion and decay them by elapsed time. Soften just the glow, then composite the supplied foreground mark above it. Let the host provide the foreground separately.

## Brand and content controls

Expose source texture, dot pitch, ink range, threshold curve, brush color, glow radius, trail life, motion strength and an optional symbol mask.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Light a halftone view of a snowy ridge with a narrow apricot stroke behind an outdoor festival title.

## Acceptance check

Test diagonal movement and slow touch drags. Prevent the light buffer from blooming over the symbol, reduce dot density on small displays and disable motion on request.

## Reference

[Aspen Search](https://www.aspensearch.com/) · [Awwwards](https://www.awwwards.com/sites/aspen-search) · [Recording](https://www.awwwards.com/inspiration/logo-aspen-search) · Site of the Day · Sep 15, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Wolken · Notizpapier

Blue halftone light moves behind the preview of the saved observation.

Set drift but keep pointer following off. Place this quiet ink screen behind the paper only. Use enough spacing to keep its dots distinct. Export the separate document canvas at 1440 × 1800 pixels.

The halftone uses colours from the cloud photographs. The saved field record remains free of the moving layer and retains the actual photo credit.

### Taste · Druck

Repeat a printed halftone cloud rather than a hard transition. Keep the selected pigment for the drifting light.

Select a paper and ink ramp. Scale the dots with pitch and the broad patches with cloudScale. Drift moves the cloud, follow and brush enable a local response when the surface has room for a pointer.

Introduce a soft edge beside the much more regular blocks.
