# Calendar files

Use this for timed, one-off events. The import belongs to the visitor’s calendar. A generated file is no proof of an import, ticket, booking or room reservation.

```js
import {venueClock, calendarFile, mount} from './calendar.mjs'

const timeZone='Europe/Berlin'
const atVenue=venueClock(timeZone)
const start=atVenue('2028-07-14T20:30')
const events=[{
  uid:'house-a-show-2084@example.org', title:'Night screening',
  location:'Cinema, room A', description:'Introduction included.',
  start, end:start+105*60000
}]
// With your own UI, use calendarFile([selectedEvent]) to make a Blob.
// Or load calendar.css once and mount a short list inside an empty element.
const dispose=mount(document.querySelector('#showtimes'),{
  events,timeZone,heading:'Choose a screening',locale:'en-GB'
})
```

- Give each occurrence a stable global UID from your system. Feed absolute, whole-second millisecond timestamps from the schedule. The end is exclusive. When you only have a venue date and wall time, use a named IANA zone with `venueClock`. A skipped time throws. In a repeated hour it throws until you specify `'earlier'` or `'later'` as the second argument. Resolve that with the organiser. Use the actual instant from the service when available.
- `calendar(events, stamp?)` returns UTF-8-ready text for one or more events. `calendarFile` returns the same calendar as a Blob. The optional creation stamp is also in milliseconds. Use a visible download link and revoke stale object URLs when a selection changes or a view closes. The file records absolute times in UTC. A visitor abroad may see their own local time in the calendar.
- The HTML picker accepts a starting `selected` UID, `downloadLabel`, `onSelect(event)` and `ready({current,select})`. Return the disposer from a framework effect. Filter inactive shows before mounting. For longer programmes build a date view first and pass its actual selection into the file helper.
- Test the last choice after changing dates. Read the downloaded file with an independent calendar reader. Check title, location, start, end, UID, non-ASCII text, a late finish and both time changes. Supply venue details in the file. Keep personal notes and customer data out unless the visitor specifically asks.

For all-day events, invitations, recurrence or updates to an external calendar, use the product’s calendar adapter. See [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545.html) for event fields, text escaping and line folding, and [Google Calendar import](https://support.google.com/calendar/answer/37118?hl=en) for the separate import step.
