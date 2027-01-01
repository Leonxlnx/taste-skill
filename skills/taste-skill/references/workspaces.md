# Dashboards and tools

Start from one decision the person makes regularly. Name the user, the record, the reason it needs attention and what changes when the user acts. Open directly on that work. A sales page for an app is a separate brief.

Use the product’s own design system, field names, access rules, dates and units. For a concept use deterministic fixtures that exercise the hard cases. Keep real customer information out of previews. Do not invent actions, delivery confirmations or access to a service. Include a short disclosure at the decision when someone might otherwise act on sample data. Keep build notes in the handoff.

## Choose a surface

| Actual job | Give most space to | Keep attached | Example check |
| --- | --- | --- | --- |
| Triage or hand off work | A list sorted by the cost of waiting | Active filters, eligibility and owner | Select one duplicate name, then sort. Verify the changed ID. |
| Investigate a change | One aligned comparison and its source records | Unit, population, dates, selection | Recalculate a point from the records. Try an incomplete period. |
| Review or approve work | A source-sized preview with a narrow thread | Exact version, who, evidence and decision | Resize, switch versions, return from a note. |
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

- [Queue](../assets/workbook/queue/README.md) handles sorting, searching, scope, page selection, eligibility and a reversible batch. Keep a custom detail layer keyed by the same ID.
- [Cohort](../assets/workbook/cohort/README.md) gives a time cursor, grouped counts and their underlying values. Choose a comparable origin and fixed eligible population per group. Use an ordinary table for exact lookup.
- [Proofing](../assets/workbook/proofing/README.md) connects a revision, source point and note across resizes. A resolution is local to that note.
- Existing patterns include [partial retries](../assets/workbook/retry/README.md), [record comparison](../assets/workbook/records/README.md), [time intervals](../assets/workbook/interval/README.md) and [local sorting](../assets/workbook/sorting/README.md). Select only the behavior supported by the real input.

## Set density with the real content

Design the central task at the intended laptop width before allocating space to navigation. Compare two genuinely different arrangements, such as a persistent inspector and a row opened in place. Time how long it takes to find an exception and return. A compact screen that hides the decisive value is a poor trade.

Start with one readable UI family. Check its tabular digits, narrow glyphs, currency symbols, minus sign and the actual names. Try a 22–28 px view title, 14–16 px primary values and 40–52 px single-line rows. Allow room for zoom, translations, large controls and wrapped content. Measure the rendered result. Use restrained weight changes. Use optical alignment in the icon set. A selected item needs a visible state separate from hover. Reserve stronger color for meaning, keep targets distinguishable without color and test dark and forced-color modes where supported.

Keep one level of navigation visible at a time. Avoid nesting cards or rounding every field into the same shape. Align the first text column with the local toolbar and the last number with its unit. Put labels on axes. Place exact values beside a chart. Reserve badges for states people need to scan repeatedly. Prefer a comparable date or time to vague recency. A dot alone is ambiguous.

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

[IBM Carbon](https://carbondesignsystem.com/components/data-table/usage/) connects selection and actions. [W3C’s sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) shows native sort semantics. [YouTube’s audience retention guide](https://support.google.com/youtube/answer/9314415?hl=en) demonstrates interpreting a change in context. [Acrobat callouts](https://helpx.adobe.com/acrobat/using/commenting-pdfs.html) show how evidence relates to a note. Study your actual product and a peer at working size before transferring a pattern.
