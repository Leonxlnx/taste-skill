---
name: aerial-hotspots-with-moving-cloud-cover
description: "Build an independent gallery using aerial hotspots with moving cloud cover. Anchor locations in source-image units."
---

# Aerial hotspots with moving cloud cover

## Use the working template

A coastal location explorer with a moving cloud layer. The camera briefly shifts the map to frame the selected white marker and its associated photograph together.

Change the map, markers, zoom, cloud density, drift rate and the photographs. Arrow keys move the focus without a mouse.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each location a name, image and x and y as fractions of the uncropped map. The camera computes the crop and a safe position for the photograph.
- Tap a marker to zoom and Escape to reset. These images illustrate the pattern. Replace the sample locations together with the map.
- Sky only removes the map controls and the inset photographs. Enable Clear sky to lay moving clouds over your own image or film. The second swatch tints them. Travel controls lateral movement as a fraction of the short edge.

## What to preserve

White location markers sit on an aerial view of wooded terrain. Loose cloud banks obscure a few edges. Focusing on a place reveals a label, and the map shifts to leave room for a corresponding photograph.

## Implementation

Anchor locations in source-image units. Give the map a single camera transform covering scale and pan. Project the markers through that transform but draw them at constant screen size. Float one or two independently masked atmosphere layers over the edges. When a point opens a photograph, compute a safe camera center inside the remaining visible area and animate toward it. Restore the earlier camera when closing.

## Brand and content controls

Take map image, location data, detail views, cloud masks, opacity, edge distance, initial crop, zoom bounds and focus order. Provide a selectable list below the image when space is limited.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Explore outdoor sculpture sites from a drone photo with low ground mist and a detail photograph per stop.

## Acceptance check

Check every marker at minimum zoom and on narrow screens. Keep labels and touch targets above the moving atmosphere and support a motionless map.

## Reference

[Explore Primland](https://explore.ownprimland.com/) · [Awwwards](https://www.awwwards.com/sites/explore-primland) · [Recording](https://www.awwwards.com/inspiration/interactive-map-explore-primland) · Site of the Day · Feb 4, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Fern · Wolkenzug

A moving bank of fog on the mountain, independent of the chosen photograph. No markers or hidden map controls.

Turn on skyOnly to isolate the cloud pass. Use clearSky on top of a photograph that the page already owns. With a self-contained background set heroImage and leave clearSky off. Tune cloud, travel, speed and seed before mounting at the final aspect ratio.

Let scenery change without moving any location controls into the opening layer.
