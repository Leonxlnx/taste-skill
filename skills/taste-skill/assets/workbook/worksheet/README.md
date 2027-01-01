# Count worksheet

Use for whole units counted across products and locations. For one shop visitor choosing a variant, see the stock control. For sorting and assigning a work list, see the queue.

## Attach to a custom view

```js
import {createSheet,applySheet} from './worksheet.mjs'

const data = {
  columns: [{id:'n',label:'North'},{id:'s',label:'South',max:240}],
  rows: [
    {id:'T80',label:'Chalk', cells:{n:21,s:null}},
    {id:'T82',label:'Pine',  cells:{n:11,s:18}},
    {id:'T84',label:'Chalk', cells:{n:4,s:0},locked:['n']}
  ]
}
const sheet=createSheet(data)
const view={rows:['T82','T80'],columns:['s','n']}
const paste=sheet.paste('T82','s','12\t20\n0\t30',view)
if(paste.ok) {
  console.log(sheet.value('T80','s')) // 0
  console.log(sheet.changes()) // Four keyed differences in source order
  sheet.undo() // The whole paste. T80 · South is uncounted again.
}
const single=sheet.edit([{row:'T80',column:'n',value:15}])
const checked=applySheet(data,sheet.changes())
```

Always pass the visible order after sorting, filtering or reordering columns. A paste starts at the given key and moves through those arrays. The default order is the supplied data order. A bad block fails as one unit. No partial paste, hidden column edits or wraparound. Empty text is invalid. A zero is an observed count. `null` is a prior unknown. Store counts in the smallest agreed whole unit. Change the parser and the display together for decimals, money, signs or different grouping rules.

Use unique string IDs on each axis. Show the key with similar labels. Keep the unit, location and row identifiable during edits. Mark locks and pending changes in text. Review edits hidden by filters before any write. Every return value is detached. A successful edit reports that operation. `changes()` reports the outstanding difference from the accepted data. One edit or paste is one undo step. Up to 100 operations are retained. The per-operation limit is 5,000 cells. Limit larger sheets to a sensible viewport.

`applySheet(latest,patch)` validates a patch against current IDs, old values, locks and ranges. It returns a checked list of changes. It never writes. Treat a stale value as a conflict. Retain the draft and compare the old, proposed and current count. Validate identity, access and versions again within the actual storage transaction. After success, rebuild the sheet from the accepted records. Never imply a server write in a local tool.

## Working table

Load `worksheet.css`, then attach it to an empty element. Return the cleanup function from a framework effect. Supply your own localized labels and domain controls. For a branded surface set `--ws-paper`, `--ws-ink` and `--ws-accent` on the host.

```js
import {mount} from './worksheet.mjs'

const dispose=mount(document.querySelector('main'),{
  ...data, label:'Boxes by showroom',lang:'en',
  onChange(patch){ /* Reconcile this list in your own review step. */ }
})
```

The example edits in memory. Arrow keys move between counts. Enter, F2, a digit or a click opens a cell. Escape cancels. Tab exits the grid. Paste a plain tab-separated rectangle. Keep keyboard and touch equally usable at narrow widths. Test a repeated label, a locked destination, stale evidence and a zero.

## Interaction references

- [Shopify bulk inventory](https://help.shopify.com/en/manual/inventory-and-locations/adjusting-inventory/bulk-editing-inventory) informed per-location columns and adjacent cell operations.
- [WAI-ARIA grid interaction](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) informs movement and the switch between navigation and editing. Verify the actual result with assistive technology before release.
- [Shopify catalog inputs](https://mobbin.com/screens/0a7b552d-5351-449e-aa91-f5ef1b2a6d97?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keep pending work visible while the user changes records.
- [Airtable grid](https://mobbin.com/screens/d09eb34e-44ab-4eb2-9b74-db6b988ff023?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps operations near a common field axis.
