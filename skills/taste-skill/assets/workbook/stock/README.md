# Stock

Bind material and size choices to one product’s availability, price and preview. Load `stock.css`. Use aligned, equally sized images or SVGs with the same silhouette. Check one radio per group.

```html
<form data-wb-stock>
  <div data-stock-art>
    <img data-layer="linen" src="linen.jpg" alt="Linen cushion">
    <img data-layer="wool" src="wool.jpg" alt="Wool cushion">
  </div>
  <fieldset>
    <legend>Material</legend>
    <div data-choices>
      <label><input type="radio" name="material" value="linen" checked>Linen</label>
      <label><input type="radio" name="material" value="wool">Wool</label>
    </div>
  </fieldset>
  <fieldset>
    <legend>Size</legend>
    <div data-choices>
      <label><input type="radio" name="size" value="S" data-scale=".8" checked>Small</label>
      <label><input type="radio" name="size" value="L">Large</label>
    </div>
  </fieldset>
  <p role="status"><span data-stock-price></span> <span data-stock-count></span></p>
  <button type="submit" data-stock-add>Add to bag</button>
</form>
```

```js
import { mount } from './stock.mjs'
const form = document.querySelector('[data-wb-stock]')
const variants = [
  { material: 'linen', size: 'S', price: 32, stock: 5 },
  { material: 'linen', size: 'L', price: 45, stock: 0 },
  { material: 'wool', size: 'L', price: 58, stock: 2 }
]
const dispose = mount(form, { variants, currency: 'USD' })
```

Match `data-layer` to the material value. Size scale defaults to 1. Prices use major currency units and stock uses whole quantities. Defaults are USD and browser locale. Translate with `locale`, `empty` and `remaining(count)`.

`onChange(row)` runs on mount and each refresh. Missing rows yield `undefined`. After updating the supplied array or setting radios in code, call `form.dispatchEvent(new Event('stockupdate'))`.

Unavailable combinations stay visible and block submission. Handle valid submissions in the application and verify inventory on the server. Call `dispose()` to restore radio descriptions and remove listeners, leaving the preview in place.
