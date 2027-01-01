---
name: symbols-in-a-variable-dot-field
description: "Build an independent effect using symbols in a variable dot field. Rasterize each supplied symbol as a coverage mask on the same square grid."
---

# Symbols in a variable dot field

## Use the working template

An unbroken dot grid changes area to resolve a sequence of brand marks. The reveal travels out from the center with a small deterministic delay per point.

Move across to select a mark and move vertically to vary the delay. Control the dot pitch, background density, foreground ink and roster of files or letters.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply transparent cutouts and keep the original silhouette legible at a grid only 20 dots high. If you enter a glyph, clear its image first.
- Use minRadius to keep the grid barely visible away from the focal mark.

## What to preserve

A fixed lattice of dots across the footer develops a darker shape in its center. The image passes through a spread of tiny points before resolving as another symbol.

## Implementation

Rasterize each supplied symbol as a coverage mask on the same square grid. Keep a minimum dot diameter across the full width. Increase the area of dots with stronger coverage. Transition between masks by sweeping a distance band from the current center, applying a short deterministic delay at each dot. Keep coordinates stable in the margins.

## Brand and content controls

Provide clean brand silhouettes, spacing, minimum and maximum ink coverage, the point of origin and the sequence. Choose enough columns for the narrowest gap inside an icon.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Use a seed library's sunflower, leaf and bean marks in dark umber on unbleached paper with a 10 pixel pitch.

## Acceptance check

At phone width check that individual symbols can still be distinguished in one color. With reduced motion render the active symbol directly.

## Reference

[Fourmula AI](https://fourmula.ai/) · [Awwwards](https://www.awwwards.com/sites/fourmula-ai) · [Recording](https://www.awwwards.com/inspiration/interactive-footer-fourmula-ai) · Site of the Day · May 2, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Dot test

Four icon silhouettes translated into a dot matrix.

Compare the tiny gaps between a petal, a wing, and a leaf. Lower the number of columns until the shapes just start to collapse.

The regular sampling grid makes sense for a favicon study. Set the palette to match your own application.
