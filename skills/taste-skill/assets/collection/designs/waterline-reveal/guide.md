---
name: waterline-reveal
description: "Lift a product cutout, brand mark or short word through a liquid surface. Set the opening, colors, refraction and motion. Let a visitor drag, tap or press a key to see the full subject."
---

# Waterline reveal

## Use the working template

A product, logo or short word rises between two layers of liquid. The foreground bends and reflects the submerged part of the subject. At full exposure the liquid clears the actual silhouette.

Drag horizontally across the artwork to change the water level. Tap or press Space to lift the subject clear or lower it again. The arrow keys adjust exposure. Home and End take you to the two extremes.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply a product cutout or a transparent mark in Image, or set Mode to type and enter a word. Media accepts a background photo.
- Set Progress to 1 to frame the entire subject, then lower it to find a good opening. Tune wave height, absorption and refraction separately.
- The four swatches tint the depths, far surface, foreground and highlights. Set Speed to zero and choose Phase for a still.
- Screen print uses solid inks and tapered water reflections. The four swatches set the middle layer, far surface, foreground and highlights. Use Hatches for density. Open sky leaves space for live text or scenery behind the image.

## What to preserve

The source sets its emblem between a distant bank and a nearer one. Its identifying features stay in the opening. Keep this order and the protected opening. Let a real product, logo or word determine the contour that the foreground has to clear.

## Choose a subject

- In `auto` mode, set `image` to a transparent PNG or WebP of the product. Empty margins are trimmed. Use `label` for a useful accessible name. Leave `tint` off to preserve the original colors.
- For a logo, enable `tint` for a single ink. On a solid background, select `dark` for dark strokes on light paper or `light` for the reverse. Raise `threshold` to remove faint marks. Check the thinnest stroke at phone width.
- For type, leave `image` empty or choose `type`. A short name works best. Load the selected `font` in the page and tune `weight` and `tracking`. Use a separate heading in the page for any essential copy.
- `media` is an optional photograph behind everything. Keep its highest contrast away from the important detail in the subject. Adjust `backdropX` and `backdropY` for the crop, then `backdropOpacity`. Serve readable local or CORS-enabled images so the renderer can sample their pixels.

For a product on the right, pass the page's cutout URL and product name when mounting the component.

```js
const dispose = mount(root, {
  image: product.cutoutUrl,
  label: product.name,
  fit: 0.84,
  centerX: 0.74,
  rotation: 29,
  progress: 0.70
})
```

## Compose the reveal

Frame the open state first. Set `progress` to 1, position the subject with `centerX` and `centerY`, then adjust `rotation` in degrees and `fit`. The bounds include rotation. Try `centerX` near 0.74 for a product beside page copy on wide screens. Check the narrowest container before placing copy in the same area.

Choose the initial `progress` by eye. A value near 0.62 works for a product with detail near the top. Start around 0.75 for type. Progress controls the position of the opening. The exact area in view depends on the silhouette. Use `rise` for vertical travel, `front` for wave height, `back` for distance between banks and `tilt` for the slope.

Choose four colors in order for the depths, far surface, nearby liquid and reflections. Keep `ink` readable against `paper`. `scale` controls wavelength. Set `angle` for the light, `shine` for highlights, `refraction` for bending and `absorption` for the color of submerged pixels. Lower absorption to keep more of a submerged label visible. Use `phase` and `seed` to select a repeatable profile.

## Interaction and still output

Dragging horizontally anywhere in the artwork adjusts the opening. Vertical page scrolling stays available. A tap, Space or Enter toggles the full reveal. Arrow keys move in small steps and Shift makes larger steps. Home lowers the subject, End lifts it, and Escape restores the initial pose and speed. Localize `actionLabel` and `instructions` alongside the subject label.

Use `duration` in seconds for a full lift, `wake` for pointer ripples and `speed` for optional continuous motion. Manual adjustments pause continuous motion. Reduced motion skips the transition and ripples and holds the waves still.

For a page-controlled reveal, dispatch `waterlineset` on the mount element. Listen for `waterlinechange` on the same element. Its `detail` contains `progress` and `open` after a direct adjustment or completed transition.

```js
root.dispatchEvent(new CustomEvent('waterlineset', {
  detail: { progress: 1, animate: true }
}))
```

For an export or a noninteractive panel, use `interactive: false` and `speed: 0`. Choose the exact `progress` and `phase` before exporting. Use `grain: 0` when matching the original colors matters. Call the disposer returned by `mount` when removing the panel.

## Acceptance check

Compare the partially submerged and fully exposed versions at 320 pixels and at the final landing page width. Inspect the counters in a logo, product edges and descenders in type. Confirm that the foreground clears all of them at full lift. Test one tap in an empty corner, a drag, keyboard focus and the reduced motion setting.

## Reference

[Headspace](https://www.headspace.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Clip at night

An angled metal clip sits to one side with enough space on the left for a short heading.

Start with a transparent image. Set the center and rotation, then choose the progress where the object first meets the surface.

Leave breathing room around the product at phone width. Use the keyboard to compare the dry silhouette with the immersed version.

### Honey glass

A clear glass bottle moves through translucent amber waves.

Use a cutout that keeps the edges of the glass. Match the lightest liquid color to the reflections in the glass.

Set rotation before fine-tuning the height of the bottle. Check the label at full exposure.

### Bird in flight

A dark silhouette from a photograph rises through two layers of warm color.

Choose a subject against a much lighter background. Adjust the threshold for a clear wing edge.

Set ink for the subject, then test in a narrow host. The outline should read clearly during the reveal.

### Nordkai · Insel im Siebdruck

An island sits between three layers of water. Its paper sky comes from the surrounding page. The moving foreground cuts through the print and carries a broken reflection.

Provide a transparent image that includes the full shoreline and a landmark above it. Set screenPrint for solid ink and vary hatches and shine for the surface. Set fit and centerY after checking the landmark at phone size.

Let the scene paint its own sky in a standalone use. Set openSky when a title, sky or sun should show through. Send waterlineset with a progress value and preserveCurrent to keep the surface moving while visitors scroll.
