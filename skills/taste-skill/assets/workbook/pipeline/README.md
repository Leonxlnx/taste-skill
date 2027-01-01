# Sales opportunities

Use the model when a project changes stage and the team needs a next step. A contact, an organization and an opportunity are different identities. A returning client can have a signed project and another still awaiting a price.

## Try it locally

Load `pipeline.css`, provide an empty `<div id="work"></div>` and run the module with your own records. Dates in the example are fixed so the order is reproducible.

```js
import {mount} from './pipeline.mjs'

const dispose = mount(document.querySelector('#work'), {
  title: 'Studio opportunities',
  locale: 'en-GB',
  today: '2028-04-04',
  currency: 'GBP',
  stages: [
    {id:'brief', name:'Brief'},
    {id:'quote', name:'Proposal'},
    {id:'won', name:'Signed', outcome:'won'},
    {id:'lost', name:'Passed', outcome:'lost'}
  ],
  deals: [
    {id:'a', stage:'brief', account:'Field Press', name:'Atlas',
      owner:'Lina', amount:null, due:'2028-04-03', next:'Confirm page count'},
    {id:'b', stage:'quote', account:'Field Press', name:'Almanac',
      owner:'Sam', amount:620000, due:'2028-04-04', next:'Check delivery'},
    {id:'c', stage:'won', account:'North Hall', name:'Festival',
      owner:'Lina', amount:840000, locked:true}
  ]
})

// Call dispose() before discarding the view.
```

Open an opportunity, select its new stage, then choose Move. The same action works with a keyboard and touch. Desktop browsers also allow dragging. Set `drag:false` to disable dragging. The control opens in a list inside a narrow container. Set `view:'board'` or `view:'list'` for a specific first view. Switching views keeps the current search, filter and expanded item.

## Use the model separately

`createPipeline({stages,deals,currency,today})` needs no DOM. See [the types](pipeline.d.mts).

- `inspect(id)` reads one immutable opportunity. `move(id,to,from)` checks the previous stage when supplied, then returns the change or null for a no-op. Unknown keys, stale stages and locked deals throw before mutation. `undo()` reverses the most recent local move, including a move outside the current filter.
- `snapshot(query,filter)` returns matching rows in follow-up order, ordered columns and filtered open totals. The filters are `all`, `open`, `due` (overdue and today), `unscheduled` and `unquoted`. Search matches all entered terms against project, account, owner, ID and next action. View filters leave the stored records alone.
- `today` is the business date in the team's time zone. Refresh it at the next local midnight. A dated task needs a next action. Undated open work stays visible between today's work and later dates. Mark terminal stages with `outcome`. Their old dates never create active reminders.
- Supply amounts in integer minor units of one currency. Use null for a missing quote. Zero is a known fee. Display the unquoted count alongside the sum. Never add amounts across currencies. This control reports nominal fees only.
- Set `labels` and `formatAmount` for local copy and number display. Use `--wl-ink`, `--wl-paper`, `--wl-action`, `--wl-on` and `--wl-late` on the host. Return a fresh, decorative node from `mark(row,doc)` if there is relevant artwork. Put record-specific information in `detail(row,doc)`. Use trusted elements and text content. Both callbacks run on render.
- `onChange(change,action)` observes local moves and undo. `ready({snapshot})` provides the current filtered view. This is a local model. Use your own backend for persistence, concurrency, permissions, stage prerequisites and scheduling. Recheck the record version and allowed transition there. Remount with authoritative data after a conflict. Avoid telling anyone they contacted a client just by moving a card.

## Check the result

Search for a returning account. Move its unsigned project to a closed stage from the Due filter. Verify both column totals, the open amount, the visible count, the hidden-project notice and keyboard focus. Undo. Repeat with an unquoted project and one with a zero fee. Check at phone width, with long accounts and with the real locale.

[Design references and how to choose between the board and list](../../../references/workspaces.md#follow-sales-opportunities)
