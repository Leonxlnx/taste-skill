---
name: interwoven-light-tracks
description: "Build an independent background using interwoven light tracks. Draw three open cubic paths extending beyond the crop."
---

# Interwoven light tracks

## Use the working template

Three bands of ivory and bronze fibers cross at different depths. The moving highlight follows distance along the upper strand. A supplied object turns to match that path.

Edit the knots of each path, reorder the crossings and set the pigment and filament count. Add a transparent overhead image to the foremost lane.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each lane uses points in proportions of the viewport. Extend a start and end point beyond the frame to avoid a visible cut.
- The last lane carries the subject. Supply a transparent image facing right or correct the direction with orientation.

## What to preserve

Broad ivory tracks bend across deep black. Hundreds of parallel hairlines carry around each curve. A small aerial subject casts a separate sharp shadow on a brighter foreground bend.

## Implementation

Draw three open cubic paths extending beyond the crop. Sample each by arc length and build a wide strip on its local normals, keeping the tightest radius larger than the half-width. Fill with a crosswise gradient. Layer many hairline offsets with seeded variations in opacity and thickness. Group complete strips into back and front passes, dim the lower one near crossings and leave small black pockets between turns. Place the subject tangent to one path with a short directional shadow clipped to that strip.

## Brand and content controls

Expose centerlines, crossing order, filament spacing, edge falloff and an optional isolated overhead image.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Thread champagne satin bands around a tiny overhead spool for a textile studio.

## Acceptance check

Ensure edges stay continuous through turns. Reduce filament count before rasterizing small versions to avoid interference patterns.

## Reference

[Porsche](https://www.porsche.com/stories/design/top-ten-porsche-artists-to-watch/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Goldberg · Hände

Two fans cross in opposite directions beneath the leaps in Variation 5.

Draw two opposite paths in lanes, each with a separate width and light value. Set one high point and one low point on either side. Match the travelling excerpts to the two bands outside the component.

The registers exchange places while the name stays readable at the centre.

### Raycast · Suchziele

The three Quicklink destinations run through one search field. Light travels along the selected branch and changes when the search service changes.

Put the same first point in each lane. Fan out the control points to align with the named destinations, then set active for the selected branch. Save the strongest light for that branch.

One query can open in several search services. The handoff page updates the example address before offering a working link.
