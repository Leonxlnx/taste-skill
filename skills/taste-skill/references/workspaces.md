# Dashboards and tools

Start from one decision the person makes regularly. Name the user, the record, the reason it needs attention and what changes when the user acts. Open directly on that work. A sales page for an app is a separate brief.

Use the product’s own design system, field names, access rules, dates and units. For a concept use deterministic fixtures that exercise the hard cases. Keep real customer information out of previews. Do not invent actions, delivery confirmations or access to a service. Include a short disclosure at the decision when someone might otherwise act on sample data. Keep build notes in the handoff.

## Choose a surface

| Actual job | Give most space to | Keep attached | Example check |
| --- | --- | --- | --- |
| Triage or hand off work | A list sorted by the cost of waiting | Active filters, eligibility and owner | Select one duplicate name, then sort. Verify the changed ID. |
| Follow up on a proposal | Stages for moving work or a due list for calls | Client, project, owner, fee and next step | Move one project, then check both stage counts and the other projects for this client. |
| Check physical locations | A map and a ranked list of sites | Same site ID, observation time, available quantity and next action | Select overlapping points. Recheck priority with a stale reading and a zero. |
| Investigate a change | One aligned comparison and its source records | Unit, population, dates, selection | Recalculate a point from the records. Try an incomplete period. |
| Review or approve work | A source-sized preview with a narrow thread | Exact version, who, evidence and decision | Resize, switch versions, return from a note. |
| Log project hours | A dated week with the work in rows | Calendar date, duration format and day total | Paste across a locked day, then try a rejected submission |
| Count or adjust stock | Editable quantities by item and location | Unit, accepted value and pending edits | Paste after sorting and hiding a field. Check a locked lot, then undo once. |
| Find a shared opening | Dated columns or a common time axis | All occupied resources and proposed interval | Change one time and check the same event on every row. |
| Answer a case | One readable conversation with a draft | Actual recipient, evidence and status | Return from a different thread with the same sender name. |
| Create or convert a file | The input and working result | Small file controls, real export and recovery | Replace an input, undo and reopen the saved file. |
| Change a rule | The currently effective value and its scope | Default, overrides, conflicts and save state | Restore a default while retaining an unrelated change. |

Use a permanent side rail only for destinations people revisit across tasks. A focused tool can use a shallow header. For repeated work show the first useful rows high in the first view. For visual review keep a large uninterrupted canvas. Do not standardize these into one shell with four scorecards.

## Build from a short request

Run `request.mjs`, `workbook.mjs dashboard brief.json` and `parts.mjs --brief dashboard --file brief.json` in the project as described in the skill. A workbook row can represent a state, a side panel, or the outcome of an action. Show simultaneous panes only when they help the same decision. Skip full-screen campaign sections, decorative entrances, animated totals, artificial navigation and a marketing footer.

```json
{
  "offer": "Assign the late shipments on the current shift",
  "reader": "A dispatcher checking the next arrivals",
  "proof": "Sort the deliveries by delay and reassign two eligible shipments together",
  "action": "Assign owner",
  "title": "Late deliveries",
  "media": "data",
  "views": 2,
  "motion": "calm",
  "carry": ["Shipment ID and planned arrival",0,1,2],
  "sections": [
    ["workspace","Filter by destination and select deliveries","data",1],
    ["action","Inspect the selected IDs, then apply or undo the change","ui",1]
  ]
}
```

Look for the behavior in the new workbook folder. The same choice appears in the shortlist JSON under `workspace`. These are working controls, independent of optional visual studies. Each includes plain ES modules, declarations, CSS and an integration note. Import the pure state model in React and render your own markup, or mount the HTML controls inside a ref in an effect and return the disposer. Keep rows and data sets stable between renders.

- [Pipeline](../assets/workbook/pipeline/README.md) connects stage moves and a due list. Use an account lookup or a sales breakdown for different questions.
- [Queue](../assets/workbook/queue/README.md) handles sorting, searching, scope, page selection, eligibility and a reversible batch. Keep a custom detail layer keyed by the same ID.
- [Operating locations](../assets/workbook/locations/README.md) links map points and rows by ID. Include units, date, data age and source. Keep a working list when a point or map image is unavailable.
- [Timesheet](../assets/workbook/timesheet/README.md) reconciles projects, work dates and the whole week in minutes. Enter durations here. Use capacity for planned work and a separate review queue for managers.
- [Service monitor](../assets/workbook/monitor/README.md) connects latency, errors and source rows at the same timestamp. Use it when investigating a spike in a service.
- [Breakdown](../assets/workbook/breakdown/README.md) pairs readings by date and group. Compare additive changes and inspect gaps at the source.
- [Cohort](../assets/workbook/cohort/README.md) gives a time cursor, grouped counts and their underlying values. Choose a comparable origin and fixed eligible population per group. Use an ordinary table for exact lookup.
- [Proofing](../assets/workbook/proofing/README.md) connects a revision, source point and note across resizes. A resolution is local to that note.
- [Worksheet](../assets/workbook/worksheet/README.md) stages whole counts, checks a rectangular paste and returns a keyed patch. Use a domain view for lots, decimal units or multiple field types.
- [Capacity](../assets/workbook/capacity/README.md) checks linked bookings, adjacent slots and the next available time. Use the pure functions with a custom time axis or mount the dated matrix.
- [Inbox](../assets/workbook/inbox/README.md) keeps replies keyed by thread and recipient while search and status change. Evidence can be mounted in the conversation.
- Existing patterns include [partial retries](../assets/workbook/retry/README.md), [record comparison](../assets/workbook/records/README.md), [time intervals](../assets/workbook/interval/README.md) and [local sorting](../assets/workbook/sorting/README.md). Select only the behavior supported by the real input.

## Inspect a network of locations

Check that location matters to the decision. A list can tell a dispatcher which site is empty. A map can show nearby sources for a refill. Use a single selection across both. Keep the priority rule with the list. State what the pin numbers mean. Keep the active record easy to read on a phone without an overlay covering the next target.

Use real geometry and attribution. Prefer an accurate list alone when no map can be verified. Preserve entries without coordinates. Make grouped locations reachable by name. When an observation expires, show the last update and exclude it from current rankings. Keep planned changes separate from readings and recalculate any load in visit order. Reversing two stops can change the required starting load even with the same totals.

## Investigate service performance

Decide what contributed to the spike. A time axis shared by latency and failures lets the reader compare signals with different units. Mark the same instant on both and show the routes behind that reading. A short list ordered by failed requests answers a different question from a ranking by failure rate. Include both counts and denominators before assigning blame. A coincident deployment is context, not proof of cause.

Keep an engineer's selected interval fixed during refresh. Distinguish an interval with no requests, a healthy interval with traffic and zero failures, and a gap in reporting. Break the line at gaps. Handle repeated hours with explicit offsets. Give touch and keyboard users a time selector that reaches every sample. Recheck a recorded incident by comparing the plot, source rows and raw aggregate at the same time and scope.

[WRITER](https://mobbin.com/screens/32414e6a-da6f-44d3-bf38-bcf415fb544f?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps the window and units with usage. [ElevenLabs](https://mobbin.com/screens/17bfb444-4520-487d-9cf1-d1cc6584be43?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) pairs latency and success over time with the underlying paths.

## Follow sales opportunities

Use a board when the team often advances work through stages. Use a list ordered by the next activity when the question is who needs a reply. A studio can identify a commission by the brief cover, a supplier by the part number and customer. Skip decorative identities. For a narrow column show the project, owner and next step together. Let the title's parent take a definite share of the row. A container with only intrinsic content and inline-size containment can collapse.

Keep the account, contact and opportunity keys separate. A customer can have several open proposals and one completed project. Keep the active filters when opening a brief and returning to it. Do not lose the next action when switching views. Offer an explicit stage choice for keyboard users and narrow screens, even when cards can be dragged.

Count the visible opportunities. Keep amounts in one currency, show missing quotes separately and exclude closed work from the open total. A move changes two stage counts. If a filter hides the moved project, name the destination and offer undo. Keep local moves separate from sent messages and service confirmations.

**References.** The stage totals and next activity on [Pipedrive](https://mobbin.com/screens/2ff3c977-7902-48b5-8361-0c89710e5c2e?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) informed the ordering. Its [priority guide](https://support.pipedrive.com/en/article/how-are-deals-ordered-in-the-pipeline-view) explains the signal behind the sort. [Attio](https://mobbin.com/screens/51026c49-e8a1-4a9e-accb-29f8aee634cc?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) and [its board guide](https://attio.com/help/reference/managing-your-data/views/create-and-manage-kanban-views) show how the status field controls grouping. [HubSpot](https://mobbin.com/screens/d0daba10-b459-4c3a-9634-5a03122476cc?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) and [its record guide](https://knowledge.hubspot.com/records/manage-records-in-board-view) informed the check of both column totals after a move. The included control uses unweighted, quoted amounts.

## Explain a change

Start with the amount that changed, its unit and the two dated windows. Put the finding beside its source. For a regional manager this may be one trend with a short ranked list of locations. For someone reconciling records a table may deserve the whole width. Compare the same values at the same scale. Directly name each line and retain its meaning without color.

Choose the denominator deliberately. A closed shop reporting zero, a missing upload and a day still in progress have different meanings. If only matched days count, show how many were compared and which were left out. A figure for the entire network may also be useful. Label it separately if its population differs. Verify the total and the leading contributors independently. Keep the date choice, filters, unit and coverage attached when opening a record or sharing results.

## Set density with the real content

Design the central task at the intended laptop width before allocating space to navigation. Compare two genuinely different arrangements, such as a persistent inspector and a row opened in place. Time how long it takes to find an exception and return. A compact screen that hides the decisive value is a poor trade.

Start with one readable UI family. Check its tabular digits, narrow glyphs, currency symbols, minus sign and the actual names. Try a 22–28 px view title, 14–16 px primary values and 40–52 px single-line rows. Allow room for zoom, translations, large controls and wrapped content. Measure the rendered result. Use restrained weight changes. Use optical alignment in the icon set. A selected item needs a visible state separate from hover. Reserve stronger color for meaning, keep targets distinguishable without color and test dark and forced-color modes where supported.

Keep one level of navigation visible at a time. Avoid nesting cards or rounding every field into the same shape. Align the first text column with the local toolbar and the last number with its unit. Put labels on axes. Place exact values beside a chart. Reserve badges for states people need to scan repeatedly. Prefer a comparable date or time to vague recency. A dot alone is ambiguous.

## Distinguish planning from a calendar and replies from a queue

For a shared schedule, compare a day matrix with a continuous timeline using the same real jobs. The matrix makes a week easy to scan. On it, a booked cell is not evidence that the whole day is occupied. List start and end times. For tight handoffs align time to a continuous horizontal scale and use that scale across every row. Use a single selection cue on every instance of the booking. Keep row and day labels visible. Put keyboard editing on an actual booking and provide an alternative to drag.

A booking can block a room and equipment simultaneously. Check the full interval on each required resource. An adjacent start may equal a previous end. Name the conflict and offer an alternative only if it fits. Show when the day has no later opening. For a live service, validate and apply the linked change together on the server. On a conflict, retain the input, fetch current availability and let the user choose.

For a reply, put the identifying subject and last relevant message in reading order. Show the person and destination by the field. A third pane earns its width when a person refers to a product, evidence or contract while typing. A permanent second sidebar for actions accessed once can be removed. On narrow screens retain the current thread and the list position on return.

Draft, internal note and sent message have different audiences. Label the destination before any irreversible action. Keep edits by stable conversation and recipient identity. Status, sort order and display name can all change while a reply is open. Retain new input if an earlier save finishes late. Expose actual copy or save failures and restore text focus. Use a small, meaningful change on the affected record. Avoid animating the list on each keypress.

## Work across records

Reach for a native table when people mostly read, compare, sort or open details. A spreadsheet earns its extra keyboard rules when people repeatedly move between editable cells. In a count sheet keep the product and location legible while the user scrolls. A fixed count, an uncounted location and an observed zero are different states. Product names can repeat. Show the code and, when needed, the lot. Use the actual unit in a heading. Use product media when it helps distinguish similar records. Keep display format separate from the stored value.

Preserve identity through sort, filter and column changes. Show a compact account of edits above the working area. Name any changes outside the current view before a write. In a grid, arrow keys move the active cell. Enter or F2 opens an editor. The field keeps its own cursor keys. Escape returns without a change. Provide a visible touch route. Check that the first and last cells stay clear of pinned labels and the on-screen keyboard.

Apply a paste to the visible order. Reject a block that crosses a locked record, exceeds the available area or contains invalid values. Identify the first problem and preserve the original data. Undo the whole operation in one step. Review a stale edit from another session against its source value. Confirm successful persistence before showing a saved state. Do not lose a draft when storage or a request fails.

## List defaults

1. Decide what one row means. Use an immutable key, a meaningful first column, aligned numerical values and a stable tiebreaker. Store numbers in their real units. Format only on display. Distinguish zero, missing, pending and withheld.
2. Keep the table native for read-mostly work. Provide a caption, column headers, sort buttons and `aria-sort` on the active heading. Use a grid only if you implement its full two-dimensional keyboard behavior. Keep the field header visible while scanning.
3. Filter within the dataset the user sees. Preserve search focus and the selected IDs on sorting. When filters exclude selected rows, remove them from the operation or disclose the remaining hidden selection before any change. Label page-wide and result-wide actions separately.
4. Put the operation beside the selection and say which count it will affect. Keep disabled or read-only records out of the eligible count. Preview irreversible changes. Preserve successful changes on partial failure, explain conflicts and allow a retry for affected records only.
5. For a remote source, track filtering, ordering, page cursor and revision together. Discard stale responses. Keep an existing result in place during refresh with an accurate status. Do not imply that one local page represents all rows. Use server checks for access and updates.
6. Retain the selected record, reading position and focus when closing a detail. If an edited item leaves the view, name the reason, update totals and move focus to a sensible neighbor. Reopen any export in an independent reader. Check the ID set and the values against the chosen scope.

## Inspect without a mouse

Run the full task with Tab, Enter or Space and Escape. Restore focus after a dialog. Keep keyboard response immediate. Do not change data on hover. Keep charts inspectable by touch and keyboard with a precise text alternative. Scope single-key shortcuts to the right control and let people type undisturbed.

At 1280 × 912, a short laptop and 390 × 844 check the actual question a person must answer. On a narrow browser, group related fields by record or keep horizontal scroll inside a named region when column comparison matters. Show how to reach additional columns. Recheck sticky intersections and long, unbroken IDs at 200% zoom. This is responsive web behavior.

Try many records, one record, an empty account, an empty filter, missing data, a long translated label, limited rights and an interrupted request. Keep the variants relevant to this product. Test a normal outcome, a repair and a second run from the same view. Document what still depends on real services.

Use `node <skill>/scripts/review.mjs http://127.0.0.1:3000/ --focused --out private-review` on a trusted local copy with sample records. Use a new folder. One visible main landmark is sufficient. Pass `--selectors panels.json` with an array of CSS selectors to inspect specific regions. Side-by-side panes share vertical space. The table check counts rendered rows, checks sort announcements and flags clipped columns. Totals can differ from the full dataset under pagination or virtualization. A canvas grid still needs a manual check.

Keep the report private. It includes screenshots. Inspect a filtered view, a selected row and the outcome yourself. The review does not change records.

## References

[Shopify sales](https://mobbin.com/screens/7483aa3e-31eb-470c-bbe2-477a81106422?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) pairs the comparison with the same point in time. [Plausible](https://mobbin.com/screens/2a04cbd4-48bb-40bb-af58-1c5dc4545054?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) lets the reader match weekdays. [Stripe](https://mobbin.com/screens/ed214911-d939-4369-b40a-2ebd4c0be155?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps account scope visible next to the reporting window. Confirm the [measure definition](https://help.shopify.com/en/manual/reports-and-analytics/shopify-reports/report-types/default-reports/finances-report) and [time alignment](https://plausible.io/docs/compare-stats) with the actual data source.

[Shopify catalog](https://mobbin.com/screens/0a7b552d-5351-449e-aa91-f5ef1b2a6d97?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps unsaved changes near the working list. [Airtable](https://mobbin.com/screens/d09eb34e-44ab-4eb2-9b74-db6b988ff023?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps field controls close to the data. See [bulk editing](https://help.shopify.com/en/manual/inventory-and-locations/adjusting-inventory/bulk-editing-inventory) and the [WAI-ARIA grid interaction](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) for navigation and editing.

[Asana workload](https://mobbin.com/screens/ba3b9250-52c4-47d1-988c-7969c4e8aedf?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps a time scale aligned with assignments. [Deputy schedule](https://mobbin.com/screens/a0e97f81-c13c-4ca3-ba74-1e00efd1ad19?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) groups a week by person and day. Compare those structures with [Asana’s capacity guide](https://help.asana.com/s/article/portfolio-workload-and-universal-workload) and [Google Calendar room conflicts](https://support.google.com/calendar/answer/16107253?hl=en) before choosing the scheduling model.

[Plain conversations](https://mobbin.com/screens/4466bdeb-e7c0-4953-8a92-bd9e11afe69b?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) puts the response within a thread and related information alongside it. [Klaviyo helpdesk](https://mobbin.com/screens/60f81417-34b0-4bf4-9afe-f2a681c0572d?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps assignment events separate from customer messages. Review [Front’s draft visibility](https://help.front.com/en/articles/2216) and [comment behavior](https://help.front.com/en/articles/2256) when specifying who can read a note. These examples inform decisions. Supply your own data, visual language and assets.

[IBM Carbon](https://carbondesignsystem.com/components/data-table/usage/) connects selection and actions. [W3C’s sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) shows native sort semantics. [YouTube’s audience retention guide](https://support.google.com/youtube/answer/9314415?hl=en) demonstrates interpreting a change in context. [Acrobat callouts](https://helpx.adobe.com/acrobat/using/commenting-pdfs.html) show how evidence relates to a note. Study your actual product and a peer at working size before transferring a pattern.
