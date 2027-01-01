# A basket for exact variants

Let the visitor compare items, edit quantities and keep the selection locally. Follow the [item summary at DoorDash](https://mobbin.com/screens/ed892ac4-7dc4-4b98-9ab2-81a4a978fac3?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) and [side panel at Dollar Shave Club](https://mobbin.com/screens/3aed7cc2-770a-4668-9a57-9ea3eb9c9536?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) for the relationship between the product, its variant and the running subtotal. Keep the typography and photography of the current shop. Skip unrelated offers.

The model is independent of the view. Give every purchasable combination a stable ID. A second size, binding or glaze gets a different ID even if the price is the same. Prices are safe integers in the smallest currency unit. Convert once when importing prices from another system. The stock picker uses major units. Keep the two units straight.

```js
import { createBasket, mount } from './basket.mjs'

const items = [
  { id: 'mug-s', label: 'Mug', variant: 'Small, ash', price: 2400, stock: 6 },
  { id: 'mug-l', label: 'Mug', variant: 'Large, ash', price: 3200, stock: 4 }
]
const basket = createBasket(items, { key: 'your-shop:selection:v1' })
const badge = document.querySelector('#bag-count')
const add = document.querySelector('#add')
const item = items[0]
const count = () => {
  const state = basket.read()
  badge.textContent = String(state.quantity)
  const line = state.lines.find(x => x.id === item.id)
  add.disabled = (line?.quantity ?? 0) >= item.stock
}
const panel = mount(document.querySelector('#bag-body'), {
  basket, currency: 'JPY', locale: 'en-US', onChange: count
})
count()
add.addEventListener('click', () => {
  basket.add([{ id: item.id }])
  count()
  panel.refresh()
})
```

Link `basket.css` only for this optional view. Supply a heading, variant and total in the customer's language. Set `labels` for the actions and messages. Supply `image(line)` to return a fresh image element for the exact item. Reserve its aspect ratio. Keep all labels as text. Manage dialog focus and return focus in the host. Call `panel.destroy()` on unmount. If you're building a custom view, render the result of `read()` from your own framework.

## Changes and saves

- `add([{ id, quantity }])` adds one piece by default. A set is one edit. An invalid line or an excess quantity rejects the whole change with RangeError. Never reserve a partial set silently.
- `set(id, n)` replaces the count. Zero removes the row. `undo()` rolls back the most recent edit. `read()` returns separate lines, total unit count, subtotal and persistence state. The saved record never supplies prices.
- Omit `key` for memory only. With a distinct key, the model reads the saved list on creation. It only writes when you call `save()`. A save is a local list of IDs and quantities. It never submits payment, reserves stock or contacts a store.
- `saved` means the current list matched storage at the latest check. Inspect `issue` before announcing success. Unavailable or unconfirmed writes keep the current selection. Retry or offer a download. When the saved list changed elsewhere, protect both versions and offer a deliberate choice. `check()` rechecks a key, for example on a storage event. `load()` explicitly replaces the working selection with a valid saved version. An unknown ID or count outside today's stock returns `invalid` without deleting the original.
- The model checks the last read. Use transactional persistence when concurrent writers must agree. For a live shop recheck prices, inventory and totals at the server. Keep personal details and payment information out of this store.

Test two sizes with the same name, a set with one unavailable piece, removal followed by undo, a refused write, a successful retry and a fresh tab. Confirm the exact variant and count after reopening. Try a price change by recreating the model with the same IDs and a fresh catalog.
