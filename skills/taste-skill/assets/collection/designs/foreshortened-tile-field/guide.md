---
name: foreshortened-tile-field
description: "Build an independent gallery using foreshortened tile field. Lay equal rounded squares on a plane with gaps of roughly one tenth their side."
---

# Foreshortened tile field

## Use the working template

A movable plane of creative tools. The selected application lifts off its cast shadow while the other badges stay pressed into the plane.

Point, tap or press arrow keys to select a tool. Set each tile coordinate, color, optical size and logo. Change camera angle, plane tilt, corner radius and key height.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each icon its own inset. A wide wordmark typically needs a smaller inset than a filled square. A transparent image can share a tile with a colored surface.
- Use integer column and row positions. Empty cells around the corners create a looser silhouette than filling a rectangle.

## What to preserve

A compact diamond of application tiles recedes across a saturated orange surface. Each white, black or colored tile has a printed symbol, strongly rounded corners and a small directional shadow. A few edges meet the frame.

## Implementation

Lay equal rounded squares on a plane with gaps of roughly one tenth their side. Rotate the layout around its normal by 45 degrees and tilt the full plane until a tile is twice as wide as it is high in projection. Map each graphic into its tile before projecting. Draw contact shadows below the transformed silhouettes with one shared light direction. Offset a few perimeter rows by whole cells to give the field an uneven outline.

## Brand and content controls

Accept monochrome marks, square icons and short wordmarks with separate optical insets. Expose tile pitch, plane tilt, corner width and backdrop. Balance dark tiles across diagonals.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

A game store assembles twelve publisher symbols on porcelain tiles over a tangerine table.

## Acceptance check

Ensure small wordmarks remain readable under compression. Keep at least two complete rows visible and give meaningful partners a text equivalent.

## Reference

[Mural](https://www.mural.co/) · [Mobbin](https://mobbin.com/sites/sections/89bbe2e6-e776-402c-a68e-7458258ce98b)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
