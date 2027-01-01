---
name: product-pairing
description: "Pair independent sets of product images with colored edge lighting, grounded reflections and adjustable placement."
---

# Product pairing

## Use the working template

Two photographs share a studio floor. Color from each image blends into its own light and reflects along its lower edge. Switch either object while keeping the other in view.

Move the light with the pointer or arrow keys. Tap an object or use its arrows to change that side of the pairing. Home restores the starting light.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose a left and a right collection. Each can hold one to eight images. One item stays fixed and hides the arrows on that side.
- X and Y locate the center within each side. Size and angle control the pose. Use exposure to balance light and dark objects.
- Set match to zero to use the exact light colors. Raise it to sample the photographs. Rim affects the edges of transparent cutouts.

## What to preserve

The Discord Nitro reference uses colored reflections to connect two different sets of objects. Match their apparent weight and keep a common ambient tone. Give each side a distinct light. Its color should show along the actual object edge and on the surface beneath it.

## Implementation

Use the visible bounds of each image. Project its rotated silhouette onto the ground for the shadow and mirror the lower portion into a fading reflection. Sample colored midtones for the floor light, preserving the original highlights. Place one movable light across both sides so visitors can compare finishes.

Keep each selection independent. Use side-by-side views on a wide host, then stack them on a phone. Make room for controls next to the objects in short views. Support pointer movement, touch swipes and keyboard selection. Under reduced motion change both the object and the light position immediately. Release the prepared textures, listeners and frame callbacks when unmounted.

## Brand and content controls

Supply 1–8 records per side in `left` and `right`. Use a transparent `src` to light the cutout edges or a complete photograph to retain its frame. For color sampling use local assets or uploads that allow pixel access. Supply a short `name` and descriptive `alt` for each record.

Set `x` and `y` between 0 and 1 within the available area. The renderer keeps rotated bounds inside each side, so reduce `size` to allow more movement. A positive `angle` turns clockwise in degrees. Use `exposure` to balance different sources. The initial indexes start at zero.

Choose `leftLight`, `rightLight` and `keyLight`. Increase `match` to favor colors from the media. Neutral images fall back to the chosen light. Control rim, gloss, shadow and reflection separately. Change paper and ink together for readable captions.

## Example adaptation

Keep one product fixed by supplying a single record on the left. Supply several accessories on the right. The arrows switch only the accessory. Read the selected zero-based indexes from `pairchange` on the parent. For two fixed photographs, use a single record on each side.

## Acceptance check

Compare the silhouettes with intensity set to zero. Test the darkest and lightest surfaces, a tall replacement photo, a rotated cutout, a fixed side and a phone swipe. Check that the selected names and accessible descriptions still correspond to the visible images.

## Reference

[Discord Nitro](https://discord.com/nitro)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
