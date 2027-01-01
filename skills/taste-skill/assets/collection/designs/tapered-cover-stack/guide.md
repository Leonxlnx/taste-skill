---
name: tapered-cover-stack
description: "Build an independent gallery using tapered cover stack. Center a square of side S."
---

# Tapered cover stack

## Use the working template

A stepped run of illustrated conservation posters set over repeating type. The stairs taper in width and height independently.

Select a print to bring it to the front, or drag across the spines. Change the taper, poster ratio, distance between layers, shadow and background lettering.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an odd item count for a balanced silhouette. A square aspect makes album covers and vertical posters fit the same component.
- A single short word behind the covers is enough. An empty string disables the lettering.

## What to preserve

One square cover faces the viewer. Two mirrored sequences of smaller upright covers extend behind it. Each successive strip narrows toward the outside. The upper and lower edges form a symmetrical staircase, with a small shadow under each overlap.

## Implementation

Center a square of side S. On each side use about six more squares with sides near 0.8, 0.7, 0.6, 0.5, 0.4 and 0.3 times S. Advance their outside edges by roughly one third of the next square’s side. Anchor vertical centers, paint outside pairs first and scale corner radius and contact shadows with each cover.

## Brand and content controls

Expose an ordered asset list, lead index, visible depth, reveal fraction and radius. Solve S from the available width after summing both sets of revealed strips.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Arrange original botanical seed packets around a full cover of the season’s featured cultivar.

## Acceptance check

Drop outside pairs on narrow screens until visible strips have enough detail. Keep the selected image wholly unobscured and provide an equivalent ordered list.

## Reference

[Spotify](https://newsroom.spotify.com/2026-04-23/spotify-20-most-streamed-music-podcasts-audiobooks/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
