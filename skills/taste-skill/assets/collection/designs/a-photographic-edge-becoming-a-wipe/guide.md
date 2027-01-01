---
name: a-photographic-edge-becoming-a-wipe
description: "Build an independent effect using a photographic edge becoming a wipe. Separate a recognizable boundary from the photograph, using an alpha matte rather than a generic noise strip."
---

# A photographic edge becoming a wipe

## Use the working template

A strip of snow and trees separates from the sky, hanging above a journal title. The silhouette comes from the actual photograph or a registered mask.

Scrub through the wipe or play it automatically. Set the travel direction, image orientation, silhouette height, key color and incoming text.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a photo with a clear horizon or a white-on-black matte of the same size. Horizon centers the narrow band where automatic sky detection operates.
- Mirror flips the photo and its matte vertically. Sample only preserves the hanging forest and keeps replacement images upright. Choose On or Off to set the orientation explicitly.
- Reverse changes which edge opens and places the title on that side. The image keeps its chosen orientation.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.
- With divide turned on, a complementary pair of masks opens on the actual skyline. The sky and ground move in opposite directions and never duplicate a landmark. Set horizon to the vertical location of the strongest silhouette after cropping. Use Bright sky for a dark skyline. For a registered matte, keep both uploads the same shape.

## What to preserve

The lower part of a dark forest begins to give way to a light ground. Small openings appear between branches. Near the end only a fringe of treetops remains above the new text.

## Implementation

Separate a recognizable boundary from the photograph, using an alpha matte rather than a generic noise strip. Compute a field of distance from that boundary. Combine it with a broad directional ramp so fine details open locally as the front moves upward. Preserve the edge silhouette for a brief interval, then move it out of the way. Put the incoming content on its own stable layer.

## Brand and content controls

Allow old and new artwork, silhouette matte, travel direction, threshold softness, edge hold time, progress input, surface and remaining fringe height. Support reversing by using a single continuous progress value.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Use the uneven skyline of warehouse roofs to reveal the opening dates of an arts district behind the brickwork.

## Acceptance check

Check high-contrast cutouts and the first and last frame at multiple crops. Keep the final text area completely clear and provide a direct switch for reduced motion.

## Reference

[IRONHILL](https://ironhill.au/) · [Awwwards](https://www.awwwards.com/sites/ironhill) · [Recording](https://www.awwwards.com/inspiration/image-transition-ironhill) · Site of the Day · Jan 22, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### nachbild · Am Wasser

The dune line of the long shot lifts as the eye of the white horse enters the spread.

Choose a monochrome landscape with a bright horizon. Move the threshold to the lightest area of the dunes, then place the horizon over their ridge.

Keep the near and far shots visible in the reduced-motion view. Match the mask to the same crop as the photograph.

### Monet · The ridge

The painted horizon holds the name above the field. The first scroll returns the summer sky to its place.

Choose a landscape with a clear ridge. In the studio, start with Bright sky. For a painted edge, use Matte and a black sky above a white foreground. Keep the two files at identical proportions. Leave the image upright, remove the grain and use the downward direction.

The example locates the first sustained dark stroke below the pale sky and filters out individual flecks. Match the crop in the next frame, set follow and speed to zero, then send image:seek with x moving from about 0.33 to 0. Keep live lettering outside the canvas.

### Wolken · Über Gåseberg

The real threshold of the Gåseberg photograph opens onto the three height ranges.

Enable divide. Crop at the ground, choose Bright sky, locate the dark silhouettes at the bottom of the photograph and drive image:seek from the pinned height scene. Leave the paper transparent for a live layer beneath.

Each pixel belongs to one of two complementary masks. The treetops drop while the cloud cover rises and the cirrus photograph appears through the gap.

### Fern · Baumgrenze

Separate snow and sky in the photograph to introduce the recordings and their sources.

Use a bright sky above a dark tree line. Choose the separation profile and inspect a crop before setting horizon, focusY, threshold and softness. Drive altitude with image:seek and provide an unmasked fallback. For a single image enable follow and returnHome.

Reveal the recording credits using an edge in the existing photograph.
