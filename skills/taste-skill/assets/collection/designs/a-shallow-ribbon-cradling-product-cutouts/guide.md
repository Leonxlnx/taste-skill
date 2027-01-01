---
name: a-shallow-ribbon-cradling-product-cutouts
description: "Build an independent artwork using a shallow ribbon cradling product cutouts. Define a baseline curve with a broad flat tangent under the subjects."
---

# A shallow ribbon cradling product cutouts

## Use the working template

Two antique glass bottles sit at the low point of a woven champagne ribbon. Fine lengthwise threads change brightness across the twists.

Move the pointer or press the arrow keys to roll the ribbon at either end. The contact points stay fixed as the fabric catches the light.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- A transparent WebP or PNG works best. Outer transparent pixels are measured once at load time. Keep real contact shadows out of the source image.
- The profile field selects a fitted vessel outline. Clear it for a transparent replacement. Height is relative to the tallest item, contact locates its foot vertically and foot sets the width of its cast shadow.
- Set the two lift values independently to match the surrounding layout. The ribbon levels out at the projected footprint.
- Optional for repeated static images, supply a resolveImage(src) callback at mount. Return a ready image element or a prepared canvas with src, naturalWidth and naturalHeight. Return undefined for a normal image load. Keep the function out of JSON.

## What to preserve

A pale band enters at one side, folds under two upright rings and thins toward the opposite edge. The two objects have separate contact points and a soft shadow pools under the bend.

## Implementation

Define a baseline curve with a broad flat tangent under the subjects. Draw its upper and lower boundaries from the same spine, varying width and roll along arc length. Place each object by an explicit contact marker inside its image. Use local tangent and occlusion masks to give each a contact shadow, limiting the darkest part to the near plane. Keep the band quieter than the product silhouettes.

## Brand and content controls

Take transparent product images, contact markers, spacing, center height, curve controls, material texture, edge opacity, roll and shadow width. Permit a matching light or dark ground.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Support three folded wallets on a wide strip of uncut leather that narrows from left to right.

## Acceptance check

Trim transparent margins before placement. Confirm no object floats or sinks when the center rises, the strip twists or the screen becomes narrow.

## Reference

[Oura](https://ouraring.com/de)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Umweg · Maße und Pflege

Rest the active bag on a shallow sweep of webbing before the measurements.

Cut out the complete bag including the strap. Keep the lower seam in contact with the moving band.

Move the ends of the band with scroll. In reduced motion, keep the same framing on a single curve.
