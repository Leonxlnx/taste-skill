# A schedule with shared resources

Import `mount` and the stylesheet, or take the two pure functions into a different board. Use one booking per event. Its list of resource IDs covers everything it needs for the whole interval.

```js
import { mount } from './capacity.mjs'

const dispose = mount(document.querySelector('main'), {
  title: 'Rehearsals', open: 8*60, close: 20*60,
  days: [{id:'2027-01-04',label:'Mon 4'}, {id:'2027-01-05',label:'Tue 5'}],
  resources: [{id:'room',label:'Hall 2'}, {id:'kit',label:'Sound kit'}],
  bookings: [{id:'r-2',day:'2027-01-04',title:'Choir',start:570,end:650,resources:['room','kit']}],
  onChange(rows, action) { /* detached local snapshots */ }
})
```

All items share an operating day and clock convention. Express time in whole civil minutes, from 0 to 1440. Start is included and end is excluded. Split overnight work into linked day records in the host. For elapsed-time, zone or daylight-saving calculations use a zone-aware host model. Use unique, stable IDs on the rendered board.

- `conflicts(rows, candidate, ignoreId?)` returns the overlapping source records for any requested resource. Only pass an ID when editing that same existing record.
- `nextSlot(rows, candidate, limit=1440, ignoreId?)` returns the earliest feasible start minute on that day at or after the proposed start, preserving duration. A return value of zero means midnight. A null result means no fit.
- `mount` requires consistent starting bookings. It validates each proposed change, applies it to every affected row in one operation and supports one undo. The compact view shows one day at a time. Return focus to the changed reservation.

This is local, exclusive-resource planning. For pooled capacity, quantities or multiple writers use a transactional scheduling service. Recheck availability and the original revision on that service before publishing. Don't imply a reservation has been confirmed remotely without that response. Do not treat demo IDs as database keys.

The CSS exposes `--wk-paper`, `--wk-ink`, `--wk-accent` and `--wk-on`. See `capacity.d.mts` for translations and callback signatures. Call the returned cleanup function when unmounting.
