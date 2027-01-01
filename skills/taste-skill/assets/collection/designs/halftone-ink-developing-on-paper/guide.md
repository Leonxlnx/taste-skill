---
name: halftone-ink-developing-on-paper
description: "Build an independent effect using halftone ink developing on paper. Prepare a transparent ink layer above a lightly textured paper ground."
---

# Halftone ink developing on paper

## Use the working template

A nineteenth-century landscape develops from wet dots into an engraved two-color print. The screen only breaks up the leading edge and leaves previously printed areas intact.

Move across the print to control the advance of the ink. Adjust the paper, ink pair, dot density, diffusion and contrast. The seed fixes the shape of the wet edge.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an illustration or photo with detail at several scales. The native colors are discarded, so adjust level before the ink tint.

## What to preserve

A black-and-white illustrated panel emerges through cloudy gaps. At the boundary, small regularly spaced white dots break up the ink. The caption appears intact above the developing print, and the previous illustration stays solid.

## Implementation

Prepare a transparent ink layer above a lightly textured paper ground. Build a reveal field from broad, low-frequency noise and a directional ramp. Within a narrow transition band, compare the field to distance from the center of a repeating dot cell. Reduce the radius of missing white circles as progress increases until the ink is continuous. Distort the field slightly for irregular islands while keeping the dot lattice stable.

## Brand and content controls

Expose screen angle, dot size, edge spread, paper tint, ink colors and transition direction. Keep captions on a separate layer with accessible text.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Develop a botanical expedition sketch in sepia over warm paper, using a six-pixel screen angled at 30 degrees.

## Acceptance check

Verify complete coverage at the end and clean paper at the start. Give reduced-motion readers a direct panel change.

## Reference

[Ten Years Away](https://ten.375.studio/) · [Awwwards](https://www.awwwards.com/sites/ten-years-away) · Site of the Day · Jun 26, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Ofen Drei · Bakery bag

Develop the print on the paper bag that holds the house loaf.

Keep the bag at the same focal point throughout the developing print. The dark mark follows the three scores in the loaf.

Set the three colors from paper to dark ink and tune the dot size for the smallest bag. The bakery reveals the original photograph before the list.

### Goldberg · Autograph

Ink flows into the actual facsimile of the Aria and resolves into both unretouched pages.

Use one good two-page photograph, keep the page edges and set pitch high enough to resolve the ink. For a chapter send image:seek with x, y and pressure. Let the original image replace the wet ink at the end.

The handwriting gradually resolves into the opening notes. The page keeps the whole scan available at its original proportions.

### Lesbar · Irisdruck

Ein Rasterdruck in Irisblau und das farbige Gemälde teilen sich denselben Bildausschnitt. Eine Lesekante bewegt sich über die Blüten.

Provide the photograph in image. Set pitch to the print size, colors to two related inks, then adjust focusX, focusY, zoom, level and dye. For the page, lay the unaltered image under this view and move the crop boundary over the same detail.

Show the transition from a color artwork to a two-ink sample, so the first gesture suggests selection.
