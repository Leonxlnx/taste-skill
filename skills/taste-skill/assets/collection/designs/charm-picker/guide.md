---
name: charm-picker
description: "Build a linked product picker from a lead image and a row of cutouts. Let people choose and reorder the pieces, update a set total and export their selection."
---

# Charm picker

## Use the working template

A clasp leads a linked row of cutouts. Pick a piece to hook it onto the chain. The links move together when you drag and each pendant settles under its own weight.

Select pieces to change the set and total. Drag sideways or navigate with the arrow keys. Press Enter or Space to toggle and Shift with Left or Right to reorder.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the lead, surface or any unit image. Auto finish turns dark, single-ink cutouts into enamel and preserves color images. Original shows every upload directly.
- Use Chain for jewelry or Cable for equipment. Supply a link image for a custom connection. Set Motion to zero for a static selection.
- Listen for assemblychange to receive the chosen IDs, order and total. Use assemblyready to get the controller and export a PNG of the selected set. Sample prices and names are editable.

## What to preserve

The observed illustration has a distinct leader and several connected carriers. Their footprints repeat while each load has its own outline. One shared motion can move the group while the individual pieces settle at different rates.

## Implementation

Give the parent a defined height. Start around 540 pixels for a wide picker or 310 pixels on a phone. Keep the connected row on one shallow curve. Fit the lead image by its visible bounds and use the orientation of the curve to place the joint. Compute the anchor of each item from its painted pixels. Cache the cutouts, material and soft shadows before moving the row.

Keep one real button per product. Preserve its accessible name, pressed state and focus when the order changes. The price and name stay in the document. Hide a partial label near the edge until the entire label fits. Reveal a focused piece before handling its next key. Allow vertical page scrolling. Stop the spring simulation at rest and honor reduced motion.

## Brand and content controls

- Supply 1–24 `items`. Give each a unique, stable string `id`, short `name`, image `src`, numeric `price` and starting `selected` state. Use `size` and `angle` to balance neighboring silhouettes. The example uses fictional prices. Each ID represents one selectable piece.
- For enamel, use a dark, single-ink cutout on transparency. The `tone` colors the solid shape and `fill` colors enclosed spaces. Choose `finish` set to `original` for photographs, logos and other finished artwork. `auto` applies enamel only to dark cutouts.
- Set `leadImage`, `leadAngle`, `leadSize` and `showLead` for the first object. Choose `chain` or `cable` for `rail`. An optional `linkImage` replaces the repeated link. The `surfaceImage` blends with `paper` according to `texture`. Use transparent PNG or WebP assets from the same origin or a server allowing cross-origin image reads.
- Adjust `spacing`, `gauge`, `sag`, `shadow`, `metal`, `gloss`, `motion`, `entrance` and `seed` together. Set `motion` to zero for immediate changes.
- Use `selection` set to `multiple` for a bundle or `single` for one variant. Localize `label`, `countLabel`, `previousLabel`, `nextLabel`, `locale` and `currency`. Disable `showPrices` for a project collection.

## Connect a collection page

Register listeners on the mount element before calling `mount`. The bubbling `assemblyready` event supplies a controller. Call `getState()` for the initial selection. Listen for `assemblychange` to receive the new `selectedIds`, full `order`, selected `items`, zero-based `indexes`, `total`, `currency` and change `source`. A direct action also identifies the changed `item` and `index`.

Send a custom `assemblyset` event to the mount element with either or both arrays. The controller also exposes `setSelection(ids)` and `reorder(ids)`. Unlisted items follow the specified order in their previous sequence. Unknown IDs and duplicates are ignored. Reapplying the same state emits no change. Single selection keeps one valid choice.

The example below expects a sized container, an image for a preview and the component stylesheet. Call `restore` with saved IDs, `previewSelection` from your own preview or download action, and `dispose` when the page unmounts.

```js
import { mount } from './index.mjs'

export function connectPicker(root, preview, options, onChange) {
  const events = new AbortController()
  let picker
  let url
  let revision = 0

  function clearPreview() {
    revision++
    if (url) URL.revokeObjectURL(url)
    url = undefined
    preview.removeAttribute('src')
  }

  function update() {
    clearPreview()
    if (picker) onChange(picker.getState())
  }

  root.addEventListener('assemblyready', event => {
    picker = event.detail
    update()
  }, { signal: events.signal })

  root.addEventListener('assemblychange', update, { signal: events.signal })
  const unmount = mount(root, options)

  return {
    restore(selectedIds, order) {
      root.dispatchEvent(new CustomEvent('assemblyset', {
        detail: { selectedIds, order }
      }))
    },
    async previewSelection() {
      if (!picker || !picker.getState().selectedIds.length) return
      const request = ++revision
      const blob = await picker.exportPNG({ width: 1400, transparent: true })
      if (request !== revision) return
      if (url) URL.revokeObjectURL(url)
      url = URL.createObjectURL(blob)
      preview.src = url
      return blob
    },
    dispose() {
      clearPreview()
      events.abort()
      unmount()
      picker = undefined
    }
  }
}
```

For example, the supplied set accepts `restore(['sun', 'strawberry'], ['sun'])` to put the sun first and choose those two pieces. Keep application quantities in your own cart. Use the IDs to look up product records.

`exportPNG()` returns a promise for a PNG Blob. It waits for the images, lays out the selected pieces in order and leaves the picker unchanged. Output omits the controls. Pass `transparent: false` for the textured surface or `showLead: false` to remove the leader. Optional `width` and `height` accept 64–4096 pixels per side, up to 8.4 megapixels. Omit height for automatic sizing. `padding` is a fraction from 0 to 0.3. Disable export for an empty selection.

## Example adaptation

Offer a recording kit with a portable stereo as the lead and original cutouts of a mixer, sampler, dial and camera. Set `leadAngle` to zero, use a warm orange cable over dark cloth and reduce the sag. The connected pieces show what the visitor has included.

## Acceptance check

Check one piece, a long collection, a wide lead, wrapped or translated names and color uploads. Move in both directions after a swipe. Reorder a focused piece with Shift and the horizontal arrows. Verify the selected IDs, total and preview against the same saved set, then clear the selection and release all listeners and object URLs.

## Reference

[Mailchimp](https://mailchimp.com/developer/) · [Mobbin](https://mobbin.com/sites/sections/6bf3d6f6-7a6d-4855-ad33-26bd2da03cb0)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Recording kit

Four cutout instruments hang from the lead cable of a field recorder.

Use photographs with transparent backgrounds for every piece. Start with the one object that gives the collection its identity.

Price the selected accessories individually. Listen for assemblychange to update a bundle summary on the page.

### Choose a mascot

Pick a single sea creature from a row of enamel pendants.

Replace each silhouette with one of your emblems. Keep the two enamel fills distinguishable on the background.

Single selection keeps one emblem active. Use selection events to update a profile preview or an order form.

### Lucky Dip · Auswahl

The real chain holds eight independently selectable pieces. Each change updates the item list, sample total, bag and gift card.

Use variation 3 as the single source of names, prices, images and IDs. Keep selection multiple. Adjust gauge, spacing, size, sag, shadow and motion together. Read assemblyready and assemblychange, dispatch assemblyset for external controls and call exportPNG for the arranged clip.

Build and reorder a clip that remains consistent in the exported files.
