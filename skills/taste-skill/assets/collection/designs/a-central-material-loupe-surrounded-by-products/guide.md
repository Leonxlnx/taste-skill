---
name: a-central-material-loupe-surrounded-by-products
description: "Build an independent gallery using a central material loupe surrounded by products. Associate every cutout with a separate detail photograph and an optional registration point."
---

# A central material loupe surrounded by products

## Use the working template

A still square loupe magnifies an area of painted glaze. The original ceramics sit beyond the edges of the sample mat with soft shadows and a point for each detail.

Select a material, change its inspection coordinates, fit transparent cutouts and choose the perimeter radius and magnification.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Hover or tap a dish to inspect its glaze. Focus X and Focus Y identify a point on the full photograph. A separate detail image can replace the close crop.
- Set radius to zero for a transparent object. The item's x and y crop the original round plate. Orbit moves the products away from the inspection area.
- Choose fontWeight for the item name. Use loupe:seek with a zero-based detail.index to select an item from outside the canvas. Listen to loupe:change for the current index and name.

## What to preserve

A square close-up of embroidered details sits in a clear central space. Individually cut garments lie around it at different scales and turns. Some silhouettes extend beyond the edges of the green ground.

## Implementation

Associate every cutout with a separate detail photograph and an optional registration point. Pack the cutouts into a loose perimeter around a permanent square inspection area. Use their actual visible bounds and a reserved margin around the center. Keep the inspection frame still when a different object is chosen. Start the new image near its matched detail, then resolve the full crop. Use restrained contact shadows and a single tabletop tint sampled from the collection.

## Brand and content controls

Accept full and detail pairs, colors, sizes, borders, item rotations, density, inspection aspect, order, captions and edge overscan.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Scatter ceramic vessels around a fixed square showing the crackle, glaze and maker’s mark on each object.

## Acceptance check

Check the chosen item remains apparent without hover. Keep each object reachable on touchscreens, show a clear focus outline and use an honest full-image fallback when no macro exists.

## Reference

[Shopify Supply \| Performance Pack](https://shopify.supply/collections/performance-pack) · [Awwwards](https://www.awwwards.com/sites/shopify-supply-performance-pack) · Site of the Day · Dec 12, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Saum · Glasuren

Die Mitte zeigt eine vergrößerte Stelle aus der gewählten Glasur. Die vier kleinen Stücke bleiben zum Vergleichen sichtbar.

Lege den Ausschnitt innerhalb der glasierten Fläche fest. Für Olive und Pflaume eignet sich der Übergang vom Schalenboden zur Wand.

Die Namen unter der Aufnahme und die Stücke selbst wählen die Glasur aus. Der folgende Link übernimmt sie für das ganze Gedeck.
