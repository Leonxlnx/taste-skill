---
name: a-thumbnail-grid-unfurling-into-a-curved-ribbon
description: "Build an independent gallery using a thumbnail grid unfurling into a curved ribbon. Measure thumbnail bounds and pair them to positions along one thin ribbon."
---

# A thumbnail grid unfurling into a curved ribbon

## Use the working template

A grid of fashion and street photographs expands into a darkroom ribbon. The center print remains planar and the others wrap around both edges.

Move between the contact sheet and a single, curved row. Choose grid density, curve, print proportions and light falloff.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Tap the center print or press Escape to return to the grid. Pick a thumbnail to open that frame. Arrow keys move the ribbon.
- The same crop stays in view as a flat thumbnail becomes a projected print. Use a smaller arc to flatten the outer prints.

## What to preserve

Small pictures sit in evenly spaced columns on a light field. A group opens into a dark, curling strip of large prints. The center frame becomes a flat photograph while the pictures to its sides remain dimmed.

## Implementation

Measure thumbnail bounds and pair them to positions along one thin ribbon. Collapse unused rows toward the nearest edge and expand the active row around its selected item. Subdivide each plane horizontally and bend the outer columns in depth. Ease the selected plane flat without changing its crop. Reuse the same image textures and keys for the reverse transition.

## Brand and content controls

Supply grouped photos, active row, fit mode, opening width, curve amount, gutter, light and dark colors, and selection callback. Preserve a list of image descriptions.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Expand the frames of a single film roll from a photographer's contact sheet into a curved negative strip.

## Acceptance check

Resize during a transition and verify the chosen frame remains central. Use a straight rail when motion is reduced and restore focus to the original thumbnail.

## Reference

[Takamitsu Motoyoshi](https://photoyoshi.com/) · [Awwwards](https://www.awwwards.com/sites/takamitsu-motoyoshi) · [Recording](https://www.awwwards.com/inspiration/gallery-takamitsu-motoyoshi) · Site of the Day · Feb 19, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
