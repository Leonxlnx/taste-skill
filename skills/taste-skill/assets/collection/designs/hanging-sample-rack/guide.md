---
name: hanging-sample-rack
description: "Build an independent gallery using hanging sample rack. Define a rail in perspective and distribute hang points by arc length."
---

# Hanging sample rack

## Use the working template

A bent metal rail displays photographs of thread, dye and looms. Small metal bulldog clips pivot independently and each material shows a printed registration number near the edge.

Change hook length, rail arc, depth gap, image set and amount of swing. Switch the serial labels off for finished artwork.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Drag the rail horizontally to swing the clips. Select a swatch or use the arrow keys to pull a new one to the front.
- The width of a printed piece is foreshortened around the jaw, independently of the depth of the rail. Use the same lighting across all sample images.
- To link two galleries of the same samples, dispatch sample:seek on the mount with detail.index (zero-based). Read sample:change, with detail.index and detail.name, from the mount. Match by ID when your views have different sort orders.

## What to preserve

Printed samples hang from metal hooks on a shallow curved rail. The pieces on the far left are almost edge-on. The rightmost sample faces the viewer, with just enough overlap to reveal a sequence of different finishes.

## Implementation

Define a rail in perspective and distribute hang points by arc length. Place the jaw of each clip a fixed distance below its point and rotate the material about that jaw. Turn the foremost swatch toward the viewer. Reduce the exposed area of distant swatches while leaving one identifiable strip per sample. If dragged, damp the lateral swing around each hook independently, keeping the attachment fixed.

## Brand and content controls

Accept swatch images, clip geometry, exposed widths, cable profile, card size, camera, selected item, finish, shadow softness and damping.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Arrange a library of denim washes on wooden hangers, with the selected fabric displaying its weave at full size.

## Acceptance check

Test portrait and landscape textures, one sample and a dense collection. Verify that every swatch stays attached and can be selected by name.

## Reference

[Cash App](https://cash.app/card)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Kante · Musterbügel

Metal clips suspend six real samples from a single rail. The active fabric swings forward into the open space.

Use repeatable front scans, turn off the stamp and send sample:change to the caption and gallery. Accept sample:seek from the six named choices below the rail.

The user can choose by surface or by name. Both paths lead to one swatch.
