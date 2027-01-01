---
name: sticker-sets
description: Design related sets of editorial stickers from an approved illustration family. Use for a visual sequence that needs scattered stamps, a connected process and a larger overlapping print.
---

# Modular sticker sets

## Choose one subject and three readings

Start with a small visual vocabulary that can explain different ideas by changing its arrangement. The garden example uses a collection of pollinators, a growth sequence and an enlarged botanical print. The imagery comes from [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) in the High Contrast style with the [MIT notice](https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE). For another brand, collect authorized line art or transparent stamps with matching terminals and optical weight.

Write a title and an accessible name for each set and each stamp. Sketch the largest dark shape on every board first. Use the same motifs in at least two sets so the relationship reads without captions.

## Arrange the illustration

Each board is a 100 × 100 local coordinate system. The upper-left point sets the position of each square stamp. At desktop size the example fits three boards in 1224 × 425 with a 0.16-board gap and a narrow outer margin.

- **Collect.** Lay out 8–12 stamps from roughly 14 to 35 units wide. Let two larger specimens carry visual weight near the bottom. Use isolated checker texture, a square or two turned slightly off-axis and a visible path of negative space between clusters. A small card with a heavy silhouette often needs extra padding.
- **Connect.** Choose four simple stages. Start near the upper left and travel clockwise with unequal offsets so the links bend. Empty frames with small white corner pins expose the background. A single solid block anchors the sequence. Route each link to the moving edge of its own sticker. Use zero-based indices under `links` and preserve the intended order when rearranging the list.
- **Overprint.** Enlarge two silhouettes until they overlap. Give them a narrow ink keyline. Add one broad patterned substrate and one or two crisp specimens in front. Keep the important contour of each silhouette visible. The example reserves nearly two thirds of the board for its largest cutout.

## Set the print treatment

Use one ink such as `#141016`, a pale lilac sheet at `#dac5ec`, clear green `#0ba962`, orange `#ff7027`, acidic yellow `#f8f45e` and a cool blue `#4645ef`. Rotate those colors through the three boards. Printed grain should be faint at normal viewing size. Match pattern pitch to the board size to keep checks, stripes and dots readable on phones.

Use `kind` values `stamp`, `frame`, `block` and `cutout` for paper, pinned frames, outlined labels and free silhouettes. Use `pattern` values `none`, `dots`, `stripe` or `check`. `paper` tints the backing, `ink` tints the transparent silhouette, and `preserveColor` keeps original pigments. Tune `padding`, `angle`, `size`, `x` and `y` per piece. Later entries sit above earlier ones.

## Integrate and verify

Import `mount` from the adjacent `index.mjs` and load `style.css`. Resolve the images in `example.json`, then call `const dispose = mount(host, options)` on a sized element. Supply the board list in `groups`. Set `line` in board units and `spacing` in board widths. Adjust `texture`, `patternSize` and `phoneSize` after inspecting real images.

For a fixed illustration use `interactive: false`. In interactive mode, drag a sticker, tap to turn it by `step` degrees, or press an arrow key to nudge it. Hold Shift for larger steps. Home or Escape restores a single piece. Capture edits in `onChange(groupIndex, itemIndex, sticker)` and dispose before remounting. Boards scroll horizontally in a narrow host.

Check the first impression from a distance. Distinct masses should survive, even when individual details recede. At 390 px, scroll all boards into view, use touch and keyboard movement, and verify links after dragging a connected piece. Test new artwork with narrow and broad silhouettes, a missing link, reduced motion and a second independent mount.

## Reference

[Figma](https://www.figma.com/) · Three illustrations assembled from one visual language · [Mobbin section](https://mobbin.com/sites/sections/b8bece4e-001d-4a3a-9e31-fd631b6f72cd)

The reference groups small stamps, connected elements and overlapping shapes into three related illustrations. Botanical stamps become a field collection, a growing sequence and an overprinted bouquet. Move, turn or replace each piece independently.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Night Walk Lab

A night photography club turns its field kit into a moonlit print.

The lemon camera ties the scouting kit to the photo walk and the final exposure. A crescent, a cloud and a striped blue card form a night sky from the same pixel grid.

Choose transparent icons with the same step size as the camera. Keep the four middle stickers in map, moon, camera and print order so the links trace the walk. Place the cloud after the moon in the last list and overlap its lower right edge with the camera.

### Shoal Survey Club

A marine field club pairs specimen stamps with a reef food chain.

A red crab and sea-green coral share the final print. The small shrimp on its yellow badge also starts the feeding sequence, followed by a fish, a squid and a shark.

Use transparent side views for the fish and overhead silhouettes for the crustaceans. Allow at least 8 percent padding on framed images to protect fins and claws. Keep the coral behind the crab and check the three links after reordering the four middle stickers.

### Klickzoo · Stickerbogen

All twelve cutouts can move and rotate. Their angles, positions and stacking order carry through to the saved sticker sheet.

Give each cutout an accurate silhouette and a default place in its group. Adjust margin and phoneSize with the narrow view open. Keep one empty area for the first move and provide links only between pieces that should move together.

The page carries the stacking order, angles and positions into a printable sheet. The transparent shapes remain easy to select around the edges.

### Ofen Drei · Open sandwich

Rearrange three open sandwiches, each with a slice and two cutouts photographed from the same angle.

Leave more visible crust than garnish. The bread occupies 82 of 100 units and sits behind the topping.

Edit the source, size and angle of each ingredient together. The site opens one group at a time to match the selected loaf. Each item has a spoken label and supports the arrow keys.

### Zisch · Saftpresse

One set of two-colour prints shows the fruit, the measure and the filling tray.

Load each part of the sheet as a separate cutout. Keep preserveColor on, leave dragging off and match the three clusters to three ordered instructions.

The same print colours and plate shapes appear on the A4 recipe and the labels.

### Lucky Dip · Stickerbogen

The visitor can drag, rotate, reset and save the original eight cutouts as transparent stickers.

Use square boards with four stickers each. Keep kind cutout, preserveColor true and padding zero. Set x, y and size in board units, angle in degrees and step for tap rotation. Feed onChange into the PNG renderer so every adjusted sticker is saved at its visible position.

Give the visitor both an individual transparent image and an editable eight-piece sticker sheet.

## Additional variant

Keep the real logo, piece of type or product photo in the center. Set two short lines on a round or elliptical rim. Each call adds one decorative inline SVG to an existing element, so it fits alongside functional links and buttons. Put essential words in the accessible name or adjacent copy.

```html
<div class="seal" role="img" aria-label="Ridge, orchard apples, autumn harvest">
  <img src="./logo.svg" alt="">
</div>
<style>
.seal { position:relative; display:grid; place-items:center; aspect-ratio:1.55;
  width:clamp(135px,24vw,310px); border-radius:50%; color:#122e19;
  background:#e9dfbe; transform:rotate(-8deg) }
.seal img { position:relative; width:64%; height:auto }
</style>
```
```js
import { printLabel } from './designs/sticker-sets/label.mjs'
const dispose = printLabel(document.querySelector('.seal'), {
  top:'ORCHARD APPLES', bottom:'AUTUMN HARVEST', gap:2.1, size:27
})
// Call dispose() before swapping data or on unmount.
```

All color, type, data and materials come from the host brand. For a circle, set the element to aspect-ratio 1 and pass `shape:'round'`. If either line needs a paragraph, move that information into the page.
