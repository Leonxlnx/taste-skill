---
name: engraved-finish-selector
description: "Build a finish picker with independently shaped satin samples and a recessed brand mark. Wire the selected finish into a product preview."
---

# Engraved finish selector

## Use the working template

A set of satin resin samples with individual profiles, inset seams and recessed marks. The selected finish slides out of the fan and reports its name and color.

Select a plate, swipe across the samples or press the arrow keys. Home and End reach the outer samples. Move the pointer to shift the reflection.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set the shared Mark Image or upload a different mark on an individual sample. An empty image uses the engraved code. Choose Alpha for transparent artwork and Dark for black ink on white.
- Set Radius to −1 to inherit Rounding. Each plate can also have its own rake, taper, width, length and angle adjustment. Set Seams to zero for a plain face.
- Listen for swatchchange on the parent element to apply a finish to your own product. The detail object contains index, name, code and color.

## What to preserve

The observed fan has oversized, soft-edged surfaces, dark overlap and two fine lines that stay sharp as the reflection broadens. Keep the distinction between the reflected light, thick edge, recessed mark and thin inset seam. Let a portrait crop reveal the common pivot.

## Implementation

Use the supplied `mount` and stylesheet in a sized container. Provide two to eight objects in `items`, ordered from back left to front right. Start with a landscape region near 3∶2 or a portrait region near 4∶5. A selected sample rises along its axis and opens space on each side. The hit test uses the same rounded, rotated outline as the painted face.

Set the one-based `first` value to the finish shown by the product on load. The component emits a bubbling `swatchchange` only when the choice changes. Its zero-based `index` locates your item and `color` contains the unlit pigment. For example, connect the finish to a product preview with a CSS custom property.

```js
function connectFinish(root, options, product, caption) {
  const setFinish = ({ color, name, code }) => {
    product.style.setProperty('--finish', color)
    caption.textContent = [name, code].filter(Boolean).join(' · ')
  }
  const picked = event => setFinish(event.detail)
  const start = Math.min(options.items.length, Math.max(1, options.first ?? 1))
  setFinish(options.items[start - 1])
  root.addEventListener('swatchchange', picked)
  const release = mount(root, options)
  return () => {
    root.removeEventListener('swatchchange', picked)
    release()
  }
}
```

## Brand and content controls

- Each item owns `color`, `name`, `code`, `height`, `reach`, `radius`, `rake`, `taper`, `angle`, `seams`, `mark` and `markImage`. Copy a complete row when adding a sample. Use short engraved codes and show longer catalog names in your product caption.
- Heights, widths and corner radii are fractions of the shared design size. A negative radius inherits `rounding`. Zero gives a crisp corner. `rake` slopes the top edge between −0.3 and 0.3. Positive `taper` narrows the base. `angle` adds degrees to the distributed fan. Keep the adjustment small enough for adjacent faces to remain selectable.
- Set `seams` from zero to three. `engrave` and `spacing` set the inset and gap as fractions of the half-width. Tune `stroke`, `depth`, `reflection`, `grain` and `seed` together under the same paper and shadow colors.
- Upload a tightly cropped transparent PNG for `markImage`. The item image takes priority over the shared one. Empty slots fall back to the code. A disabled `mark` omits both code and image. `showNames` acts separately. Choose `Dark` for dark ink on white or `Light` for the reverse. All marks use the same mask mode. Serve custom images locally or with permission for canvas pixel reads.
- `follow` controls the reflected light and the subtle spread response. Selection still works when tracking is off. Set `duration` and `lag` to zero for direct changes. Reduced motion also skips tracking and easing.

## Example adaptation

For a tile manufacturer, give each sample its glaze color, a short finish code and a corner profile. Apply a shared studio monogram, then override one sample with the maker’s own stamp. Use the change event to update the selected tile in a room photo.

## Acceptance check

Choose each visible face by touch and with the arrow keys. Check that the product and caption update together. Confirm the shared mask, an overridden mark and a plain sample in one set. Check the end samples after changing the span or adding rows. Keep names short enough to read at the intended size. For small phones, three or four samples give the largest targets.

## Reference

[Cohere](https://cohere.com/) · [Mobbin](https://mobbin.com/sites/sections/b740d7ac-8fe3-4ff5-bc03-a749247619ee)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Panel finishes

Four material swatches sampled from the stereo.

The four swatches separate the enclosure, trim, indicator and dial. Use the colors as on-screen matches only.

In a real product picker, let the selected surface change a matching image. Deliver a transparent mark to engrave a logo.
