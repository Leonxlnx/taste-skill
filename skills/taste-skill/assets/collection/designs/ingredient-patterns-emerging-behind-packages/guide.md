---
name: ingredient-patterns-emerging-behind-packages
description: "Build an independent effect using ingredient patterns emerging behind packages. Pair each transparent product cutout with a simplified ingredient stamp."
---

# Ingredient patterns emerging behind packages

## Use the working template

A shelf of preserves uses a real glass render with editable pigment, type and artwork. Every fruit is cut from its own photograph and drives both the product label and the opening pattern behind the chosen jar.

Hover, tap or press an arrow key to open one print at a time. Add a variety, recolor its label, choose a new fruit and crop, or give the row a complete transparent product image.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each item has an ingredient photo, crop center and radius in fractions of the source. Product image overrides the jar and printed name while preserving the motion.
- For precomposed labels, export your packages on transparent film with the bottom at the same height. On phones the shelf centers the selected product and keeps neighboring edges in reach.
- Disable followHover when choosing a slot changes a purchase, form or recipe. Send shelf:select with detail.index (zero based). Listen for shelf:change on the mount point for index and name. The initial selection emits once on mount.
- Floating removes floor shadows from transparent product art. Set fill to control how much of each label color is mixed into the slot. Point productImage to a transparent PNG or WebP of your own. The original photograph stays in the pattern.
- With real links or buttons over the shelf, disable controls and set equalSlots to true. Each item occupies exactly 1/n of the available width. Use shelf:select to synchronize hover, keyboard focus or a choice. Retain the links on small screens.

## What to preserve

Each jar has a plain backdrop at rest. The selected jar tips slightly as a cluster of flat fruit marks spreads across just its own background. Fruit shapes and colors match the variety.

## Implementation

Pair each transparent product cutout with a simplified ingredient stamp. Pack the stamp on a lightly shuffled grid, clipping a few copies across the edges. Leave more empty space around the main silhouette. Set the transform origin near the base of the object. Animate stamps from behind it to the outer cells before bringing it upright again on release.

## Brand and content controls

Expose product alpha, stamp path or image, spacing, density, rotation range, stamp palette, tilt and preferred anchor. Scope all clipping and pointer events to the host.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Have different climbing shoe soles leave their tread shapes behind a pair of chalk bags.

## Acceptance check

Test wide, tall and nearly transparent products and pointer movement between adjacent items. Avoid reflected lettering, invisible outlines and motion on devices requesting a still image.

## Reference

[Agrumea Farm](https://www.agrumeafarm.it/en) · [Awwwards](https://www.awwwards.com/sites/agrumea-farm) · [Recording](https://www.awwwards.com/inspiration/hover-agrumea-farm) · Site of the Day · Nov 5, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Zisch · Eistheke

Three moulded ice pops rest above the labels. Citrus slices spring from the chosen fruit.

Give each item its own cut, two colours and productImage. Set equalSlots true and controls false to align with ordinary anchor links. Dispatch shelf:select with detail.index.

The name and the product have one link, including on narrow screens.

### Klickzoo · Nächstes Tier

Selecting a build in the closing index sends matching loose pieces out from its portrait. Each figure returns to the last step reached with that animal.

Pair each productImage with a separate transparent brick in src. Set equalSlots, lift and travel to leave the adjacent faces visible. Leave image empty when there is no shared jar or pack.

The scattered brick matches the current animal. In the complete guide, returning to it reopens the most recent construction step.

## Additional variant

Use the field alone behind a physical package, a label, a printed insert or a gallery item in normal HTML. Keep your foreground content positioned above it. Changes in the selected item can drive the reveal.

```js
import { ingredientField } from './designs/ingredient-patterns-emerging-behind-packages/ingredient.mjs'
const field=ingredientField(document.querySelector('.product'), {
  src:'/fruit.jpg', focus:[.61,.3], radius:.13,
  count:12, size:.18, spread:.44, open:false
})
field.set(true)  // open when the actual product becomes current
// field.destroy() before changing the source or leaving the page.
```

Position the parent with relative or absolute positioning. Keep the cropped subject recognizable at phone size. Supply a local image or a trusted asset URL. This layer is decorative. Put the variety name, unit, price, destination and accessible description in the visible HTML.
