---
name: grab-to-switch
description: "Build a direct manipulation product switcher. A hand lifts a photograph and dragging wipes between finishes at the same camera angle."
---

# Grab to switch

## Use the working template

An illustrated hand takes hold of the product. Dragging it moves a slanted seam between photographs of different finishes. A tap cycles through the same options.

Drag, tap or press the arrow keys to select a finish. Let the page respond to finishchange with a matching name, price or detail.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use transparent photos shot from the same angle for Wipe. For a different subject on each slide, use Fade.
- Change the ink, background and name on each item. For a custom cursor, turn on Original hand and place its tip at the contact point.

## What to preserve

The Intercom illustrations use the fingertip to communicate an action on a particular object. Keep the point of contact legible on a phone. Craft shows a touch gesture acting directly on the media. Canva shows image subjects that can be lifted from their setting. Use the actual product as the touch surface.

## Implementation

Use two or more images that line up when overlaid. The shoe example shares the same camera, geometry and light for each material. The seam between versions should track the drag. Choose Fade if the objects change shape. A visitor can use a short tap or an arrow key instead of dragging. Home and End reach the first and last finish.

Read finishchange on the mount element. Its detail contains index and name. To select a specific version from another control, dispatch setfinish to the mount element with detail containing a zero-based index. An external selection does not echo the event back. The first setting counts from one.

## Brand and content controls

Swap each image, color, name and ink as a group. Use a short name behind the image. Turn off word for a clean cutout. Keep the hand clear of logos. Set contactX and contactY on the frame and tipX and tipY within the pointer graphic. Supply transparent open and closed hands as gestureImage and gripImage. Turn on originalHand to preserve the cursor images' colors. The built-in icons use the two opacity levels in Phosphor’s duotone artwork.

Use lift for the vertical distance at pickup, shadowHeight for depth and travel for the distance between finishes. Set hint to false to skip the first swipe demonstration. A short demonstration ends on the original option. Reduced motion skips the initial hint and moves directly to the chosen option on release.

## Example adaptation

Offer three colors of a shoe. The selected color can drive a detail thumbnail or a product configuration elsewhere on the page. A different campaign could swap full-size cameras or studio equipment on a single photographic background.

## Acceptance check

Compare fit on 320 pixels and desktop. Drag in both directions and tap once on a phone. A single tap advances one item. Try the shortest and longest names, a custom hand and keyboard-only selection.

## Reference

[Intercom](https://www.intercom.com/) · [Mobbin](https://mobbin.com/sites/sections/a97cca39-d727-424a-947b-bb0012b743be)

[Craft touch demonstrations](https://mobbin.com/sites/sections/dec4a079-1166-4ce5-93b3-c8e6adbb7215) · [Canva Magic Grab](https://mobbin.com/sites/sections/c200353a-9c45-4797-9c4d-719011bd9b90)

The rendering, type and direct manipulation are an independent adaptation. [Materials Variants Shoe](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/MaterialsVariantsShoe/README.md) © 2021 Shopify, rendered in Blender with new lighting and camera under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Phosphor hand cursors](https://github.com/phosphor-icons/core) © 2023 Phosphor Icons, MIT. Preserve the supplied notices until those assets are replaced.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Studio gear

Pick between three pieces of equipment against a matching stage.

Match the front views first. Use transparent cutouts with centered artwork and the same amount of margin.

Fade between different shapes. For finishes of the same model, choose Wipe and line up the silhouettes.

### Frame chooser

Swipe through three photos or tap to choose a frame.

Export the photos at a shared aspect ratio. Include a short name per image for keyboard and screen reader feedback.

Set rotation, tilt, throw and lift to zero to crop consistently. Use the transition to scan adjacent frames.
