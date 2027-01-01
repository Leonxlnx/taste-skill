---
name: layer-counter
description: Preview a real choice with a small set of transparent, physically aligned parts. Use where a customer already needs to choose ingredients or materials.
---

# Layer counter

Inspect the [Gelato La Boca flavour grid](https://gelatolaboca.com/flavors/) and the [Cumulus material study](https://www.awwwards.com/sites/cumulus). Keep the label and close-up inseparable. Adapt the disclosure to the buyer's actual decision. Do not expose a materials editor on a page that has no choice to make.

## From an empty host

Import style.css and pass the contents of example.json to mount. Each item needs one view per part. Replace the sample food with the project’s actual variants. Keys must be unique. Place the front part first. Use label for the local part name. Give a plate the same aspect ratio as its peers. Set paper, ink, font and ratio to the host brand. The onChange callback runs on mount and after each choice. Use it to update the rest of the page. A customer should never have to edit colour, layout or motion values.

## Prepare two physical parts

Lock the camera, frame, scale and support. Render each part against transparent film. Leave shadow casters active when hiding an upper part from the camera. This preserves weight and contact in every pairing. Avoid coloured spill from a variant the viewer has not chosen. Existing aligned photographs work too.

Set the same aspect ratio and crop on all plates. Keep their order from back to front in HTML. With two layers and six options this needs twelve plates. Pre-rendering every possible pair would need thirty-six images. Load just the current pair by default. For small compressed sets with frequent switching, pass `preload: true` to prepare up to twelve aligned views when the picker approaches the screen. This skips preloading when the browser signals data saving. Use native dimensions appropriate to the displayed size. Twelve 900 px square layers can still take roughly 37 MiB when decoded. Check response time on a cold load, after warmup and through rapid keyboard changes. Coalesce URL writes during a burst and check that reloading restores the last confirmed choice.

## Connect it

- Each labelled button needs a `data-sample` key. The part selectors need `data-target` with a child `data-name`. Use native buttons with labels and an obvious focus style.
- Give the preview `data-visual` and a meaningful accessible name. Each absolutely aligned `data-layer` contains an ordinary image. Give those images empty alt text when the combined figure already describes the selection. Add a polite status with `data-announcement`.
- Import `mount` from `index.mjs`. Pass `parts`, `items`, the initial keys, a description and a callback. Read `index.d.mts`. URLs are relative to the page. Localize the notice and set `advance` false for tasks where people compare alternatives for just one part.
- Make the selected name available in text and in the final share or order summary. Validate deep links against the items. Leave the offer and prices legible with scripting off.
- Test both layers, fast repeated taps, the same ingredient on both layers, corrupted links, link restore, keyboard selection and a failed image. An old request must never replace a newer image. Use the returned disposer when leaving the route.

## Several selections in one set

Use `assortment` from `assortment.mjs` when someone can combine several individually composed objects. Ladurée separates [choosing the box](https://laduree.com/en/pages/macarons-boxes-to-compose) from filling it. At [Levain](https://levainbakery.com/products/build-your-own-pack) the selected flavours and their remaining places stay visible as the visitor chooses. The example changes one composition at a time. Every position starts with a usable suggestion.

1. Supply the same `items` and `parts` as for `mount`, plus one initial map of part keys to item keys per position. Keep keys stable across languages and use letters, numbers, underscores or hyphens. The order of parts and positions is significant.
2. Render `snapshot()` as real controls with the full selection in text. Keep the product image and the action together. Use an existing angle for every slot or render a different registered set per angle. Never mirror a logotype.
3. When a position opens, call `edit(index, host, options)` to mount the same accessible picker with that selection. Match its opening to the visible position. Its callback previews changes. Only the returned `commit()` updates the set. Call `cancel()` on dismissal or teardown. Restore focus to the initiating control.
4. Save `serialize()` only after a committed change and pass the saved value back on load. The entire value is checked against the catalogue and positions. Unknown keys or a missing position restore the defaults. Revalidate availability and price on a real checkout server.
5. Check quick changes, identical flavours, cancellation by keyboard, invalid links and a saved set after a reload. Show the complete selection and price in a shareable format. Keep preview URLs private.
