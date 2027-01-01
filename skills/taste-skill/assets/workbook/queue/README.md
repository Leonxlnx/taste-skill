# Working list

Choose `createQueue` for React or a custom renderer. `mount` supplies an accessible HTML table, scoped selection, local search, sorting, page navigation and one reversible in-memory command. It adds no sidebar, metrics or campaign copy.

```js
import { mount } from './queue.mjs'
import './queue.css'
const dispose = mount(document.querySelector('#orders'), {
  rows, // [{ id: '…', destination: '…', minutes: 25, checked: false, locked: false }]
  caption: 'Arrivals', pageSize: 15,
  columns: [
    { key:'id', label:'Reference', value:r=>r.id },
    { key:'place', label:'Destination', value:r=>r.destination },
    { key:'delay', label:'Delay (min)', value:r=>r.minutes, align:'end' },
    { key:'check', label:'Review', value:r=>r.checked ? 'Checked' : 'Open' }
  ],
  eligible: r=>!r.locked && !r.checked,
  action: { label:'Mark checked', update:r=>({...r,checked:true}) },
  open: (row,origin)=>showDetails(row,origin),
  ready: handle=>{ current=handle }
})
```

Pass a stable ID for each flat record. Accessors return a single primitive in consistent units. Sort on raw values. Put localized text in `format` and optional searchable terms in `search`. IDs always participate in search. Missing values sort last in both directions. Omit `action` for a read-only list and `open` when no detail is needed. Customize the labels and CSS variables on `.wq-root`. Supply a contrasting accent and foreground together. Recheck the layout on narrow screens with your longest values.

The top checkbox acts on eligible rows on **this page**. Paging and sorting retain IDs. Filtering deselects rows that leave the result. Name the scope on downloads and pass it to `result('selection')`, `result('page')` or `result('matches')`. A full unfiltered result requires an explicit `'all'`. Call `current.filter(predicate)` for a project filter and pass `resetFilter` to synchronize its control when cleared. Keep status text visible after a change. Save the original ID when closing a detail to restore focus if its button remounted.

```tsx
const model = useMemo(() => createQueue({rows, columns, pageSize: 24}), [rows, columns])
const [state, set] = useState(() => model.snapshot())
useEffect(() => set(model.snapshot()), [model])
// For a controlled table, set(model.toggle(id)) or set(model.sort('delay')).
// Render state.visible using row.id as the key. Keep rows and columns stable.
```

Changes use a synchronous, pure callback on shallow, read-only record copies. Return a new record with the same ID. One undo restores the last batch. Use the model for bounded local data. Remote pages need stable server sorting, permission checks, an explicit action scope and an outcome per record. Refresh counts after the server acknowledges the change. Never apply a local undo on top of a newer server revision. Dispose on unmount.

Sources include [IBM Carbon data table guidance](https://carbondesignsystem.com/components/data-table/usage/) for selection and toolbar hierarchy and [W3C sortable tables](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) for native button and column semantics.
