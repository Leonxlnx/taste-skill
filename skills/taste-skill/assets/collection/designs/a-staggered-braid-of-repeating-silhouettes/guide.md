---
name: a-staggered-braid-of-repeating-silhouettes
description: "Build an independent background using a staggered braid of repeating silhouettes. Trace or import an original shape with a projecting front and a recessed back."
---

# A staggered braid of repeating silhouettes

## Use the working template

A small reef fish leads a turning school. Its alpha channel supplies the flat shapes behind it. The original highlights and facial detail are reserved for the leading figure.

Choose a transparent figure with an identifiable profile. Set the direction and spacing, choose a leading row, then stagger its neighbors and recolor the silhouettes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The color cycle is offset on neighboring rows. Three or more inks keep touching silhouettes distinct.
- Upload a subject facing left. Reverse flips the school, including the detailed lead image.
- Solid lead extends the colored repeat to both edges without a photographic subject. For a print following your scroll position set Speed 0 and dispatch silhouette:travel to the root, with detail.progress from 0 to 1.

## What to preserve

Two offset rows of repeated silhouettes run behind a larger profile. The profile shapes interlock, with successive columns in contrasting flat colors. The rows have different starting positions and the entire repeat ends in one clear figure.

## Implementation

Trace or import an original shape with a projecting front and a recessed back. Calculate a horizontal overlap that lets these features nest. Duplicate it on alternating rows at a half-pitch, painting from the trailing end toward the leading one. Solve the palette as a small adjacency graph so neighboring shapes separate. End with the detailed, full-color version of the lead subject and its own clear margin.

## Brand and content controls

Expose the original silhouette and detail image, row count, pitch, offset, adjacency colors, leading side, terminal crop and optional phase.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Use a row of interleaving hiking-boots behind the detailed photo of a new trail shoe.

## Acceptance check

Inspect both ends with odd repeat counts. Test the narrowest crop and keep the lead subject distinct from the nearest repeat.

## Reference

[GitHub Universe](https://githubuniverse.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### schnute · Stoffmuster

A simple piece of the identity becomes a printed repeat surrounding a candid photograph.

Supply the one-color mark and turn on solidLead. Mask the outer group rather than tinting the photograph as well. Choose pitch to keep two or three visible rows near the corners.

Set speed to zero. Send silhouette:travel with detail.progress from zero to one as the picture crosses the screen. Keep the repeated marks hidden from assistive technology.
