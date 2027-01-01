---
name: a-fine-point-mesh-folding-over-the-page
description: "Build an independent background using a fine point mesh folding over the page. Sample a regular two-dimensional grid at a fixed world pitch."
---

# A fine point mesh folding over the page

## Use the working template

Fine graphite points lift into a rolling sheet on warm white. At shallow angles the points overlap to describe each break in the wave. The same field can read as a faint watermark or a dense mesh.

Change grid resolution along each axis and move a protected rectangle across the folds. Tune crest height, camera tilt and spacing.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the first color for distant points and the second for the nearest ones. No lines are drawn.
- The clear region is fixed in page space when you change the camera.

## What to preserve

An almost white background carries thousands of fine gray points. They follow many rows on a shallow undulating surface. At the crests the points gather into darker lines while the rest of the sheet remains almost invisible.

## Implementation

Sample a regular two-dimensional grid at a fixed world pitch. Displace its height with two long traveling waves whose axes differ slightly. Project at a low angle so the folds become denser at their silhouette without increasing particle size. Keep sample positions stable and fade the far rows, attenuating opacity by local point density. Use a separate clear zone around the foreground.

## Brand and content controls

Allow wave lengths, heights and speeds, grid size, perspective, tilt, ink and paper colors, fog distance, frame rate and protected rectangle.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Create a pale topographic backdrop for a climate research studio using a broad rolling fold behind its project name.

## Acceptance check

Check high and low pixel ratios. Reduce the number of columns before lowering contrast, and cache a stationary pose when idle.

## Reference

[Vercel Fluid](https://vercel.com/fluid)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Nebenzeit · Zeitlinien

A field of converging points runs behind the calendar action. The clear region stays with the meeting text.

Keep the text and download button above the mesh. Use the actual word and button rectangles to locate the clear area. Set speed to zero under reduced motion.

Test the longest subject on a phone and check that all fields remain readable.

### Grok · Silver print

A fine grey screen anticipates the change to the bright photography studio. It fades out around the production note.

Sample the exhibition wall for the paper and the edge of the camera for the dots. Shorten the pitch to increase the number of folds. Check the lettering area at the highest crest.

Keep the moving dots out of the darkest parts of the photograph. Position the copy inside the clear field or fade the component behind it.
