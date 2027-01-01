---
name: a-portrait-pieced-together-from-related-works
description: "Build an independent artwork using a portrait pieced together from related works. Use a small collection of authorized portraits of the same subject."
---

# A portrait pieced together from related works

## Use the working template

One self-portrait sits among three other paintings by Vincent van Gogh. A blue print of the same portrait meets the original along the cheek and jaw. Two pupil landmarks hold both impressions in register while the surrounding paintings extend in steps.

Select a fragment to see its complete, unaltered source painting. Select again or press Escape to return. Arrow keys move between the original works.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set Master to the key of a Portrait. Give each related portrait two pupil locations, measured from the left and top of the original as fractions. Both pupils share the master angle and separation.
- Each Painting has a top-left position and a width on an 800 by 510 sheet. Its original aspect ratio is preserved. Keep important details well within the block edges. The credit appears in the accessible name of the original.
- Regions stack from back to front. Set Work to the source key, then choose Natural, Proof, Indigo or Ochre. Shift X and Shift Y move a seam in the alternate arrangement. The portrait stays fixed underneath.

## What to preserve

A central face is assembled from several rectangular fragments. The eyes and chin stay in register despite shifts of hue and texture at the seams. Additional pieces of surrounding foliage and clothing extend the outer silhouette in steps.

## Implementation

Use a small collection of authorized portraits of the same subject. Mark matching landmarks such as pupils, nose tip and jaw corners. Fit each image to one master coordinate system with a similarity transform. Cut a few large rectangular regions through areas of contrast change. Assign related images to separate regions, keeping both eyes together unless the match is exact. Offset a few peripheral fragments beyond the main outline. Retain the original color differences between works.

## Brand and content controls

Allow source works and credits, landmarks, master image, seam locations, block assignments, frame offsets, exposed edges and optional alternating arrangements.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Combine four portraits taken of one musician during a tour, aligning the face while separating the costume and lighting into different planes.

## Acceptance check

Inspect the eyes at full resolution, preserve source attribution and provide an unaltered view of each work. Avoid distorting facial features to make a poor match fit.

## Reference

[Tate](https://www.tate.org.uk/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
