# Enter a week of work

Use this when the person owns the entries. A project and a work date identify one duration. For assigning rooms or staff in time use the capacity planner. For an approval queue across people keep the person, dated week, changes and decision together in a queue.

[Toggl Track](https://mobbin.com/screens/cad6ff66-d185-499a-a07d-657e6e267b67?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) aligns editable durations with project names and daily totals. [ClickUp](https://mobbin.com/screens/64ec3e1f-3b62-4737-8a24-ff2391971511?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) gives each date a capacity context. [Bonsai](https://mobbin.com/screens/1e2899a2-ee42-4bcd-8db9-50d7050c9743?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) lets teams decide which dates are in scope. Use the actual work calendar. Keep filled dates visible even if a weekend falls outside the usual week. The [Toggl review](https://mobbin.com/screens/79c40b97-ee41-4051-ac7f-f24ea8a9cdfb?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) and [Jobber approval](https://mobbin.com/screens/052830f9-c2fb-4b99-a16a-5b40047a1303?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) separate a submitted period from a manager's decision. Never imply that a submission is approved.

## Mount just the table

Load `timesheet.css` beside the host styles. Choose the inherited working typeface, set `--wh-ink`, `--wh-paper`, `--wh-action`, `--wh-on` and optionally `--wh-error` on a parent, and keep the label unique. The columns follow the width of the parent. Under 48rem the selected work date sits between each project and its weekly total.

~~~js
import {mount} from './timesheet.mjs'

const options = {
  id: 'mika-2026-12-28',
  revision: 'v3',
  label: 'Mika Sato',
  lang: 'en',
  start: '2026-12-28',
  selected: '2026-12-29',
  projects: [
    {id:'pr46', name:'Wayfinding', client:'Harbour Museum',
      minutes:[90,150,60,120,null,null,null], locked:['2026-12-28']},
    {id:'pr52', name:'Spring catalogue', client:'Studio',
      minutes:[270,120,0,90,null,null,null]}
  ]
}
const dispose = mount(document.querySelector('main'), options)
// Call dispose() when leaving this work surface.
~~~

In React, mount in an effect after the host exists and return the cleanup function. Keep the options stable while editing. For controlled cells or a long virtualized list, call `createWeek(options)` directly. Both interfaces are typed in `timesheet.d.mts`. No dependencies, storage or outbound requests.

## Keep the record exact

- Supply one to seven consecutive calendar dates beginning at `start` in YYYY-MM-DD. Use the team's local work dates. The table keeps these date labels through a timezone change. Choose the start day from the product.
- Stored amounts are whole minutes. `null` is a blank and `0` is an explicit zero. A locked date cannot be pasted over or cleared. Set `dayLimit` for the whole column, including locked entries. It defaults to 1440 minutes and supports up to 1500 for a longer clock-change day. A working target such as 8 hours is a separate policy.
- Type `1:30`, `1.5`, `1,5`, `1h 30m` or `90 min`. A bare number is hours. A colon separates hours and minutes. A decimal fraction is a fraction of an hour. `parseHours` returns undefined on invalid input or fractions of a minute. Tab moves across entries, Enter and Shift+Enter move along the project list, Escape restores the current amount.
- `edit([{project,date,text}])` applies a single change or a complete group. `paste(id,date,tsv,order)` stages one rectangle. A custom sort or filter must pass its visible project IDs and ISO dates in `order.projects` and `order.dates`. Reject the entire paste on an invalid, missing, repeated or locked coordinate. Undo and redo operate on entire groups.
- The mounted table keeps drafts in memory. Persist accepted edits with `onChange(snapshot)` when required. An invalid field stays editable and blocks handoff. Preserve a previous draft if storage fails. Avoid putting private timesheets in screenshots, tracking or public URLs.

## Review and handoff

The default action downloads a local CSV with integer minutes, including blanks, explicit zeroes and project IDs. It never submits. The spreadsheet text guard adds a leading apostrophe to formula-like labels. For a live service, pass `onSubmit` to mount or `await week.submit(send)` to the model. The adapter receives a copy of the exact reviewed week and must return `{id, revision, reference}` after a confirmed write. Echo the submitted ID and base revision. Use the server receipt as the nonempty reference.

Validate authorization, dates, locks, totals and the base revision on the server. Use an idempotency key scoped to the reviewed payload so retries cannot double-submit. The view locks during handoff. A rejection or mismatched receipt leaves the week editable. After an ambiguous network failure, check the authoritative status before retrying. Reopening or approving requires its own permission and a new authoritative revision.

Test a week crossing New Year, a paste across a locked date, a transfer between two rows at the day limit and a rejected submission. Check the same totals with touch, keyboard and a narrow container. Localize the two label sets and duration examples to the product.
