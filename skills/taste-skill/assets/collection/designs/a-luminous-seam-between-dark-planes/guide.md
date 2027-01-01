---
name: a-luminous-seam-between-dark-planes
description: "Build an independent background using a luminous seam between dark planes. Define the two endpoints of a seam in normalized host coordinates."
---

# A luminous seam between dark planes

## Use the working template

Two raking planes of colored light face each other across a dark center. Each plane has its own point of origin, edge and falloff. The opposing pair can collapse to one seam.

Vary the seam angle, light direction, surface bias and fading distance. Place the bands by editing their individual heights.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- A negative `reach` puts light above the seam.
- `hotEnd` moves the point of greatest luminance between zero and one across the image.

## What to preserve

One continuous sloping edge runs across each dark field. The line starts almost unlit at the left, grows bright at the far end and casts a colored wash below it. Adjacent edges move from blue to violet to amber.

## Implementation

Define the two endpoints of a seam in normalized host coordinates. Measure normal distance below it and the fractional position along it. Use the latter to grow both the width and strength of the wash. Immediately under the edge, mix a small amount of white into the chosen hue. Roll off the color in linear light and clip everything above the cut. Derive the next seam from the same boundary, keeping the angle invariant through host resizing.

## Brand and content controls

Expose edge height, slope, direction, sequence of colors, hot end, wash depth, host color, repeat count, spacing, grain and corner masking.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Separate three dark product photographs with short bands of light sampled from each lens coating, reversing the brightest side for the center image.

## Acceptance check

Check ultrawide and portrait hosts for sharp endpoints, clipped seams, visible banding and insufficient foreground contrast. Reduce the angle before narrowing the content.

## Reference

[PlayStation](https://www.playstation.com/en-us/ps5/ps5-pro/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Webb-Atlas · Messbereiche

Ein warmer und ein kühler Lichtsaum trennen die beiden Aufnahmebereiche neben dem Ausschnitt von NGC 5068.

Define two seams with opposite reach, then set hotEnd and height to give each source a different origin. Keep the colors against paper, tune strength and let speed stay low enough to read the adjacent labels.

Separate two spectral ranges visually. The labels carry the actual wavelengths.

### Raycast · Schreibtisch

Place the photo and editable note on a dark desktop. Opposite red seams frame the two windows as their proportions change.

Use the seams collection to place warm and cool highlights at opposite edges. Make sure a short note and a tall photograph can share a neutral centre even with uneven window widths.

The active document remains the focus. The background keeps its lighting as the example switches from an even split to a narrow strip.
