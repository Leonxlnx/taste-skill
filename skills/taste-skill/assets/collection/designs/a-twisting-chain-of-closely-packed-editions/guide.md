---
name: a-twisting-chain-of-closely-packed-editions
description: "Build an independent gallery using a twisting chain of closely packed editions. Take several editions of one object and normalize their pivots, thicknesses and face proportions in real units."
---

# A twisting chain of closely packed editions

## Use the working template

A line of nature guides fans from densely packed spines to wide printed faces. Foreshortened pages separate each cover from its binding along a rising curve.

Drag the shelf or use the arrow keys to advance editions. Adjust the curve and twist, change the book proportions or supply new prints and binding colors.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an illustration that can stand on its own at thumbnail size. Set aspect to the true width divided by the height of your printed jacket.
- Keep the gap small on the spine end. A bend over about one tenth of the stage height works well with compact editions.

## What to preserve

A continuous row of cartridges turns across the frame. The pale spines form a long curve while the faces gradually become more visible toward one side. The same row can be seen entering along the edge of the preceding view.

## Implementation

Take several editions of one object and normalize their pivots, thicknesses and face proportions in real units. Define a spine path through space and distribute the objects by accumulated thickness plus a narrow gap. Transport the local axes around bends and add a gradual roll to expose the printed face. Increase the step inside tight turns until neighboring corners clear. Light the row from above so the repeated top edges read as a single rhythm. Leave the opposite corner available to the host.

## Brand and content controls

Control object shape, face and spine imagery, edition order, bend points, roll profile, depth, camera, gutter, light and optional scrub distance.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Display the changing covers of a design journal as a row of clothbound volumes bending toward the newest issue.

## Acceptance check

Check repeated and varying thicknesses, keep labels correctly oriented through turns and make every edition reachable in a flat index.

## Reference

[Analogue](https://www.analogue.co/3d)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
