---
name: expanding-thumbnail-branches
description: "Build an independent gallery using expanding thumbnail branches. Store a sequence of projects, each containing several images."
---

# Expanding thumbnail branches

## Use the working template

A film editor’s project strip with a four-image branching study opening above and below the current number. The subject name and frame numbers travel with it.

Select a thumbnail, drag the strip or press the arrow keys. Replace each series independently. Choose how tightly the strip folds up and how far its images spread.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each project contains a cover and an ordered frames list. Use three or four supporting images per project for a compact spread. The selected case is centered even on the first or last item.
- Allow two landscape images on the upper branch and one portrait toward the lower edge. Keep names brief when the strip is narrower than a tablet.
- To link two galleries of the same samples, dispatch sample:seek on the mount with detail.index (zero-based). Read sample:change, with detail.index and detail.name, from the mount. Match by ID when your views have different sort orders.
- Disable pageNumbers and showTitle to keep the image field entirely photographic and draw a description in the surrounding page.

## What to preserve

A dense line of miniature images runs across the midpoint. Near the selected project, its images peel out of that row at different scales and rise or fall into a loose branching arrangement. Distant thumbnails remain compact.

## Implementation

Store a sequence of projects, each containing several images. Reserve a single narrow baseline slot for every thumbnail. Around the active project, map distance from the active index to scale using a smooth falloff. Offset successive members alternately upward and downward and give the largest images additional horizontal room. Draw in ascending scale order. Animate between measured positions when selection changes and reuse the original slot centers on collapse.

## Brand and content controls

Expose project boundaries, preview spread, maximum zoom, focal points and overlap. On small screens, limit expansion to the nearest two neighbors.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Browse a furniture archive by expanding a chair’s prototype, joinery and finished silhouette from one contact sheet.

## Acceptance check

Keep the current project anchored through resize and keyboard changes. Expose a conventional image list for nonvisual browsing.

## Reference

[Maria Vasilyeva Portfolio](https://www.mariavasilyeva.com/) · [Awwwards](https://www.awwwards.com/sites/maria-vasilyeva-portfolio) · Site of the Day · Oct 9, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Sucher · Negative

Seven photographs spread into related pictures at the end of the course. The photographer’s name opens the current original.

Give each lead photograph three neighbours in frames. Keep showTitle and pageNumbers off. Use sample:seek and sample:change to bind the active exposure to the photographer’s link.

The class closes with the source material at its unaltered settings and individual credits.
