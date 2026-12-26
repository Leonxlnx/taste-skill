# Stock

Use this picker for one product with two choices, such as a rug sold in three weaves and three sizes. A material change reveals the next textile across the surface. A size change scales the preview around its center. Sold-out combinations stay visible so shoppers can compare them.

Use a gallery for products with different camera angles. This effect needs aligned layers with identical silhouettes. The preview shows relative scale.

## Markup

Link `stock.css` and use a `form[data-wb-stock]`. Inside two fieldsets, wrap native radios named `material` and `size` in labels within `[data-choices]`. Check one per group. Each size can set `data-scale`.

Place equally sized images or SVGs inside `[data-stock-art]`. Give each a `data-layer` matching a material value and an accessible name. Add `[data-stock-price]`, `[data-stock-count]` in a live region and a submit button with `data-stock-add`.

## Behavior

Import `mount` from `stock.mjs`. Call `mount(form, { variants, locale, currency, onChange })`. Each row has string `material` and `size`, numeric `price` in major units and integer `stock`. Defaults use USD and browser locale. Translate with `empty` and `remaining(count)`. Missing rows are unavailable.

Dispatch `stockupdate` after changing inventory or setting radios through code. `onChange(row)` runs on every refresh and receives `undefined` for missing rows. Handle valid submissions in your application and verify inventory on the server. The demo bag lasts until reload.

Call the returned cleanup on unmount. It removes listeners, restores radio descriptions and leaves the rendered preview in place.
