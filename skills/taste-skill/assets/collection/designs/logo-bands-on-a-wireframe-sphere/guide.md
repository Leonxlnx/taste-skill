---
name: logo-bands-on-a-wireframe-sphere
description: "Build an independent artwork using logo bands on a wireframe sphere. Generate a sphere from latitude and longitude coordinates."
---

# Logo bands on a wireframe sphere

## Use the working template

A rolling globe carries type knocked out of halftone belts. The mesh rotates independently, and each row accepts a name or an alpha logo.

Replace the names with your own brands or upload transparent marks. Each belt has a phase, spacing and direction. Scrub longitude, change wire count and choose the dot pitch and crop.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Keep two to five marks on screen for legibility. A positive drift moves a belt to the right. For an image with a solid background remove its matte before upload.

## What to preserve

A giant wireframe sphere carries four wide belts of white points. Wordmarks appear as dark cutouts within each belt, visibly compressing at the far edges. Thin meridians cross the empty gaps. The bottom wordmark shifts left while the upper marks stay in place.

## Implementation

Generate a sphere from latitude and longitude coordinates. Give each belt a UV texture comprising a row of equally weighted monochrome marks cut from a matrix of dots. Use the latitude’s circumference to calculate tile count so the central marks retain their natural aspect. Leave narrow empty bands between rows, and draw sparse meridians just inside the surface. Cull back-facing points, soften the outer silhouette and offset one belt’s texture along longitude over time. Reserve an uninterrupted side for legible marks.

## Brand and content controls

Provide vector marks, optical size corrections, row heights, longitude offsets, sphere tilt and point spacing. Increase the dot pitch and simplify fine strokes on a low-density display.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

A festival could wrap four bands of venue names around a plum sphere in cream dots with one wider row for headliners.

## Acceptance check

Test side compression and moiré at phone width. Supply a separate readable list of partners. Provide pause and honor reduced motion.

## Reference

[Neon](https://neon.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
