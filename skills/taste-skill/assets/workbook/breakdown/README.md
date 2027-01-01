# Matched comparison

Use this for one additive measure in a common unit. It answers “Which locations explain the change?” Keep the definition, reporting dates and coverage with the result. A count of unique visitors, a running balance or a rate generally cannot be summed across dates. For rates compare the underlying counts with [cohort](../cohort/README.md).

```js
import {breakdown,mount} from './breakdown.mjs'

const data = {
  periods: [
    {id:'m',current:'Mon 8',previous:'Mon 1'},
    {id:'t',current:'Tue 9',previous:'Tue 2'},
    {id:'w',current:'Wed 10',previous:'Wed 3',unfinished:true}
  ],
  groups: [
    {id:'hill',name:'Hill',current:[925,0,180],previous:[900,55,500]},
    {id:'park',name:'Park',current:[720,620,450],previous:[680,null,900]}
  ]
}
const model = breakdown(data)
const {change, matched, expected} = model.inspect()  // +10 across 3 of 6 pairs
const tuesday = model.inspect(1)                   // −55 from Hill
const park = model.series(['park'])                // one value and two gaps
const skipped = model.gaps()                       // two unfinished, one missing

// Optional HTML view. Load breakdown.css once in the document.
const dispose = mount(document.querySelector('main'),{
  ...data,title:'Copies sold',currentLabel:'8–10 March',previousLabel:'1–3 March',
  labels:{group:'Shop',coverage:(n,total)=>n+' of '+total+' shop days matched'}
})
```

- Supply one ordered entry per equally spaced date pair. Decide how to align weekdays, hours, time zones and special opening days first. A shared `unfinished` flag excludes the entire pair. For a single group with a partial upload use `null` in that group. A reported zero counts. Missing readings stay missing. A row is excluded on **both** sides of its pair when either amount is missing.
- Both arrays use signed safe integers, such as cents. Totals and differences must also fit. Provide `format` to convert minor units to display text, including the sign on negatives. Provide a compact `tick` for larger scales. The view adds the plus sign on positive changes. The model exposes relative change as a fraction only for a positive base. A zero base has an absolute change.
- `inspect(index, ids)` returns each signed row that contributes to the total. `series(ids)` uses that same selection at every point. `gaps(index, ids)` identifies omitted values and why. Use `null` for all dates. Omit IDs for all groups. Passing an empty list selects none. Keys must be unique. For a fixed panel of locations across all days, pass the same prevalidated complete IDs to each call. The default pairs available observations on each date, so membership can vary.
- In the HTML view, choose the date pair with the selector or click a point. Repeat the click to reset. Dots below the plot mark incomplete dates. Open the disclosure for omitted comparisons. Pass `onPoint(detail)` to reflect a change outside the table or `onGroup(row,detail)` to open underlying records. Set `index` for initial selection. `ready(api)` supplies `at()` and `select(index)`. The returned disposer removes only this view. In a framework effect return it as cleanup.
- Customize `--wd-ink`, `--wd-paper`, `--wd-accent`, locale and visible strings. See the [types](./breakdown.d.mts). Keep line styles distinguishable without color. For a narrow column or large currency amounts, test the actual values. Use the pure model for a different composition or a virtualized table.

Verify with one zero, one missing reading and one incomplete day. Recompute the signed differences from the source records before relying on a ranking. Check that the selected dates and any excluded groups travel with a download.
