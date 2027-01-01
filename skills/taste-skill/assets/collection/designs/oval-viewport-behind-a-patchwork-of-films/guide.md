---
name: oval-viewport-behind-a-patchwork-of-films
description: "Build an independent gallery using oval viewport behind a patchwork of films. Measure the final oval first and use it as the anchor for a rectangular grid with unequal spans."
---

# Oval viewport behind a patchwork of films

## Use the working template

A changing group of jellyfish stills collects around an oval. Each patch settles into the matching portion of a final photograph and reveals the continuous edges of the plate.

Select a patch, navigate with the arrow keys or drag the sequence. Adjust each patch position and span, the wireframe, frame ratio and pace. Set speed to zero to compose with phase.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Positions use the viewport center as their origin. Width and height are fractions of the shared long dimension. The photograph selected for the final oval also fills each patch as it docks.
- Choose frames with related lighting. The separate patches can overlap, but keep a gap wide enough to see the central wireframe.
- To use a contact sheet, set Album columns and Album rows then give each item an optional cell number from 1, row by row. Leave cell empty or zero to use the whole image.
- To resolve the patches into one photograph on scroll, turn Controls off, set Speed to zero and dispatch image:seek with detail.x from 0 to 1. Send null to return to the internal clock. Set Wire false for an unruled photograph.

## What to preserve

A wireframe oval is gradually covered by offset rectangles of moving imagery. A circular surface remains visible through the gaps. The last composition resolves into a single tall elliptical frame.

## Implementation

Measure the final oval first and use it as the anchor for a rectangular grid with unequal spans. Fill a few cells from different image sources, leaving shared corridors of empty space. Animate each rectangle toward its matching region in the final picture. Interpolate crop coordinates before collapsing the outer cells into the ellipse.

## Brand and content controls

Select the final aspect, cell boundaries, media order, corner radii, wire density and travel time. Use one focal point per still and allow the sequence to run without video.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Introduce an independent design archive with cropped details of printing plates that assemble into an oval portrait of one press.

## Acceptance check

Check the intermediate gaps on small screens and verify the final crop after a resize. Use a single static portrait when motion is disabled.

## Reference

[G. Colombel — Portfolio 2026](https://guillaumecolombel.fr/) · [Awwwards](https://www.awwwards.com/sites/g-colombel-portfolio-2026) · [Recording](https://www.awwwards.com/inspiration/preloader-g-colombel-portfolio-2026) · Site of the Day · Oct 28, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### schnute · Pflege auf Zeit

One person and a dog take the place of four fragments of a family album.

Set albumColumns and albumRows to match the contact sheet. Number the auxiliary frames starting at one. Use zero for the final full-frame portrait. Set the oval's proportions to protect both faces.

Leave controls off, set speed to zero and send image:seek with detail.x from zero to one. In reduced motion keep the portrait intact. Carry the identity into the photograph with a physical collar tag.
