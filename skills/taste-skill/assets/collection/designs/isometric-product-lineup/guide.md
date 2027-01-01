---
name: isometric-product-lineup
description: "Build an independent gallery using isometric product lineup. Render each object with one orthographic camera, a shared material family and broad overhead lights."
---

# Isometric product lineup

## Use the working template

A ceramic glaze lineup on a shared axonometric plane. Each photographed piece sits on a low disk and lifts into view from its footprint.

Select a piece to lift it, or drag horizontally to browse. Position and scale the individual cutouts. Set row spacing, plane angle, rise, plinth height and shadows.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The profile field identifies a built-in crop of a specific museum photo. For custom transparent images set profile to an empty string. The component preserves the aspect ratio.
- Rows and columns can use fractional coordinates to create staggered groupings. Taller pieces generally work best at the back. A plinth height of zero hides the base.

## What to preserve

Black speakers and headphones stand in three parallel diagonal rows on a bright ground. Tall boxes occupy the back row. Smaller vertical pieces fill one end of the middle row while long bars extend along the front. Foot shadows fix every object to one plane.

## Implementation

Render each object with one orthographic camera, a shared material family and broad overhead lights. Measure footprints in common units. Pack taller items along the rear axis in increasing height order. Lay elongated objects parallel to that axis, then slot short products into the remaining middle spaces. Keep front silhouettes clear by testing projected bounds before rendering shadows.

## Brand and content controls

Expose meshes or matched transparent renders, real dimensions, preferred grouping, row spacing, yaw, elevation and finish. Keep size relationships stable when reflowing rows.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Compare twelve dark stoneware serving pieces in three rows, from low trays to tall pitchers.

## Acceptance check

Render the ground explicitly beneath transparent assets. Check that similar finishes remain distinguishable and pair the image with a labeled inventory.

## Reference

[Sonos](https://www.sonos.com/en-us/shop/era-300)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
