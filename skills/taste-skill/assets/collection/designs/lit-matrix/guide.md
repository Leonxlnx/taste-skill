---
name: lit-matrix
description: Build a staggered field of individually backlit symbols with a raised central brand emblem. Use for a collection of integrations, instruments or visual tools that belong around one anchor.
---

# Illuminated icon matrix

## Start with the emblem

Choose a single, unmistakable central silhouette. Obtain the customer's transparent mark and a coherent set of secondary icons, with permission for the chosen color treatment. The supplied set uses [Devicon](https://github.com/devicons/devicon). Keep the original media credits and review any trademark requirements before publication. A textured square icon usually looks like a solid block when masked. Preserve its colors or obtain a transparent version with open counters.

Write down the one relationship the picture should explain. A language and its tools, a camera and its functions, or an instrument and its patches give the center and satellites distinct roles. Leave titles, descriptions and page actions to the surrounding layout.

## Construct the light

1. Place an even four by ten field in a 1110 × 450 host. Compute pitch from available width and height, then make each body 70% of that pitch with a 25.5% corner radius. Slide consecutive rows by ±9.5% of a pitch. Repack for a square host and transpose long fields in portrait.
2. Start the backplate at `#080809` and satellite resin at `#202126`. Use a broad, low-opacity tint on the body, a finer top rim and a black lower bevel. Apply a radial tint beneath the glyph. The pigment on a glyph and the glow behind it should come from the same two colors.
3. For each mask use a gradient with two related endpoints. The sample pairs `#6eece6` with `#8094fc` for cool light and `#fed874` with `#ff5e76` for warm light. Balance optical mass around 46% of each tile. Test the smallest inner gaps after rasterization.
4. Fade the two sides with a fourth power of horizontal distance. Attenuate the bottom row more strongly than the top. Add contact shadow under the four cells nearest the center. A swappable 1.55× emblem should cast a deeper shadow and catch a soft reflection across its upper face. The sample centers a warm `#ef4a16` enamel tile with a lighter relief.
5. Keep the matrix quiet at rest. For selection, raise nearby light immediately and launch a short brightness pulse with delay proportional to distance. Changing the central glyph, color and accessible name together makes the selection legible.

## Wire the artwork

Copy the adjacent `style.css`, `index.mjs`, `index.d.mts` and `example.json`. Load the CSS and call `const dispose = mount(host, options)` on a sized element. Supply resolved image URLs in `center.src` and `items[].src`. Use `preserveColor` per image and `scale` for optical compensation. `items` repeats in row order. Pick a sequence length different from the number of columns to avoid identical vertical stripes.

Set `rows`, `columns`, `fill`, `stagger`, `radius`, `centerSize`, `material`, `light` and `falloff` before tuning `duration` in milliseconds. Use six-digit hex colors. Enable `interactive` for selection and bind `onSelect(mark, index)` if the surrounding product needs the active tool. Index −1 restores the emblem. Call `dispose()` before replacing a mount.

## Check the result

- Test 1110 × 450, 390 × 218 and a tall host. Verify that thin silhouettes, whitespace inside letters and the outer rim survive. Avoid placing crucial information on the shaded outer rows.
- Try a new transparent file, a multicolor original, and a short list of combined items. Check each resulting center face for contrast.
- Tab into the group, move by arrow keys, press Enter, then Escape. Home focuses the center. End focuses the last visible tool. Page Up and Page Down step through the complete list in reading order. Tap a second tool and reset with the center. Reduced motion should update without a wave.
- Mount two independent instances, resize each, then dispose during a selection.

## Reference

[Linear](https://linear.app/) · Staggered rows of backlit feature symbols · [Mobbin section](https://mobbin.com/sites/sections/c5db0cc6-cd72-4388-b14e-2c7ae294bd0e)

The captured matrix frames a raised emblem with four fading rows of illuminated keys. A vermilion Rust key anchors a collection of developer tools. Choose a tool to bring it to the center or press the center to reset.

## Showing a real list

Use `repeat: false` for an inventory. Supply each mark once. The field reserves the center, keeps the same mark selected on resize and adjusts both axes to fit the list. In this mode rows and columns are automatic. Limit the list to a comfortable number for the smallest touch screen. Put a longer roster in HTML. Translate `resetLabel` with the rest of the interface. Check that the selected mark is named out loud and keyboard arrows still reach the edges.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Orbit Night Shift

A ringed planet anchors the controls for a night of astrophotography.

The cobalt planet stands above a grid of midnight blue keys. Amber picks out daylight, cloud cover and power controls. The tight corners echo the stepped edges of the pixel icons.

Replace the planet with a transparent mark and leave preserveColor off for the white relief. Start thin pixel icons at scale 1.15 and solid silhouettes at 0.9. Select each new key to check the white mark against its second gradient color, which becomes the center face.

### Pollinator Almanac

A honeybee medallion brings together the plants and insects of a pollinator garden.

Round keys give the garden index the look of a tray of illuminated specimens. The honeybee sits on a larger amber disc with a deeper shadow. Green foliage separates the apricot and rose flowers.

Use line art on a transparent background and leave preserveColor off so the light shows through the gaps. Start thin stems at scale 1.2 and broad blooms at 1.05. Keep eleven symbols for ten columns to move each flower one place to the right in the next row.

### Relay samples

A collection of miniature marks with a larger selected key.

Use transparent artwork with a readable silhouette. Give each mark a short label and keep its colored face separate from the artwork.

Relay uses the selection callback to update the favicon proof. Connect it to a local destination when embedding this selector.

### Stackprint · Paketsymbole

Select a symbol to move it to the larger position and read its package name. A local file replaces the catalog with its own icons and initials.

Give center and each item a label, src, face, scale and preserveColor. Set repeat to false and bound the icons to the available space. Adjust fill, centerSize, stagger, radius and duration. Use resetLabel and onSelect to keep the accompanying name synchronized.

Identify the symbols used by this project, including initials for packages with no supplied icon.

## Additional variant

Use **light-grid.mjs** when an existing list already has interactive buttons. Preserve their labels, focus and selection state. The animation uses the distance from the active item after each reflow.

```js
import { lightGrid } from './designs/lit-matrix/light-grid.mjs'
const lights = lightGrid(list, { selector: 'button', duration: 480 })
lights.clear() // before replacing filtered items
lights.destroy() // on unmount
```

Give the icon inside each button a data-light attribute. Use var(--light-near, 0) as a 0 to 1 level for the color of neighboring tiles. The buttons retain their dimensions when the artwork moves. Motion stops when the reduced motion setting changes.
