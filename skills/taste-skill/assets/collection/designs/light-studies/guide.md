---
name: light-studies
description: Turn a related family of supplied masks into glowing contour engravings on a dark textured substrate. Use for feature illustrations or a series of instrument symbols.
---

# Light on textured symbols

## Select the source shapes

Start with three to six consistently weighted symbols. Test each at 40 px in a single flat color. A rocket, ringed planet, satellite and telescope form a small astronomy set. The example uses silhouettes extracted from the alpha channel of [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji). Keep its [MIT notice](https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE) with those assets.

Use transparent rasters with real negative space, or a single ink on a plain light or dark ground. A glossy opaque square leaves only a square contour. Secure a cutout when details in the original silhouette matter. Prefer same-origin assets, uploaded images or embedded image data. This treatment reads individual pixels.

## Draw the reflected contours

1. Compose a low row of four images in a 1088 × 215 host. Reserve about 6% of the smaller panel dimension as separation. The example reflows into two columns on compact devices. Work with the symbol alone. Copy belongs outside the engraving.
2. Fit each input to about 41% of a 412 px scratch canvas. Keep generous room on every side. Threshold the alpha channel at 0.42. For an opaque one-color input, threshold luminance and choose the matching polarity.
3. Compute a signed Euclidean distance field. The nearest point in the opposite class determines distance. Give interior pixels negative values. A small separable blur on this field removes pixel stair steps without diffusing the entire image.
4. Sample the field in three bands. Center the fine warm-white line at zero. Put the saturated blue trace about 8% of the working width outside the silhouette and a quieter slate outline twice as far out. Both holes and outer edges receive the treatment. Reduce spacing if small holes close.
5. The sample uses a `#15171c` substrate, `#424851` rim, `#fffdf8` white filament, `#397ffc` light and `#626c84` distant outline. Use a short bright falloff and a broader reflected pool. Keep the distant outline visible. Apply fine, restrained monochrome grain to the surface and a separate, smaller irregularity to the etched lines.

## Customize

Load `style.css`, import `mount` from the neighboring `index.mjs`, and prepare a sized host. Copy `example.json`, resolve each `items[].src` to an image URL, then use `const dispose = mount(host, options)`. Dispose before swapping the design.

Set the accessible `label` of each symbol. Use `scale` to balance optical area and `angle` to turn a single symbol. A per-symbol `lamp` override can introduce a distinct accent. Choose `mask` as `alpha`, `dark` or `light`. The latter two read ink from an opaque picture. Tune `threshold` to preserve tiny spaces and inspect every contour before adjusting `weight`, `spacing`, `glow`, `grain` and `roughness`.

Set `columns`, `phoneColumns`, `gap`, `size` and horizontal `align`. Colors take six-digit hex. `duration` is measured in milliseconds. Use `interactive` for a selectable series and `onSelect(item, index)` for product integration. Selecting the same item again or pressing Escape clears it.

## Validate

Inspect hard corners, diagonal lines and the narrowest enclosed openings. Compare one symbol with a substitute of very different proportions. Test one and four columns, 390 px and desktop, dim and bright lamp settings, keyboard selection, touch and reduced motion. Verify that every contour clears the panel edge and the entire family shares the same line weight.

## Reference

[Webflow](https://webflow.com/) · Repeated luminous contours on a grainy substrate · [Mobbin section](https://mobbin.com/sites/sections/6ee55e98-0817-43cc-84cd-f875e0fd3f42)

Nested lines surround each symbol in a pool of blue light on a dark textured surface. Four astronomical silhouettes are traced into glowing contours. Select one to intensify the reflected light.
