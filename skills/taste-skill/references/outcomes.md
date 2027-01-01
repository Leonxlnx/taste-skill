# Verify the result

Run the main action in a local test on desktop and phone. Change your mind once. Start with a second choice, a time exactly on a boundary or a failed write. Check the visible result and the destination separately. Use an isolated local fixture for sending, booking, payments and destructive work.

When a site ranks choices or announces a handoff, the browser review accepts the observations from your own test. It checks consistency. It cannot observe an external service or infer business rules for you.

```sh
node "<skill>/scripts/review.mjs" http://127.0.0.1:3000/ --out review-final --outcomes results.json
```

Write the array from the test, outside the served folder. Keep names, private data and customer IDs out. Substitute temporary keys. The report keeps only totals, case numbers and fixed findings. A contradiction is a problem. Malformed input stops before screenshots.

## Recommendations

Read the selected item from the page. Independently evaluate **all** options under the active filters, including those off screen. Take values from a separate source of truth. Using the component's comparator or its filtered first page as the test would hide the defect.

```json
[
  {
    "type": "rank",
    "order": "max",
    "picked": "b",
    "rows": [
      {"id":"a","eligible":true,"value":240},
      {"id":"b","eligible":true,"value":260},
      {"id":"c","eligible":false,"value":300}
    ]
  }
]
```

Use one unit throughout, such as total metres ridden on a round trip or total cost in cents including fees. Record the measure the copy actually promises. A weighted recommendation should explain the tradeoff. Use `min` for the smallest value. Equal leaders are valid. If there are no eligible rows, pass `picked: null`. A missing eligible measurement (`value: null`) prevents claiming a definitive winner. Test an exact cutoff, a tie and no match.

## Files, calendars and writes

For individual scheduled events use the [calendar helper](../assets/workbook/calendar/README.md). Select a different event, download again and compare the two UIDs, times and venues. Open each file in an independent reader. A repeated local hour needs a decision from the schedule owner.

```json
[
  {"type":"effect","target":"file","requested":"show-2","confirmed":"show-2","success":true},
  {"type":"effect","target":"calendar","requested":"show-2","confirmed":null,"success":false},
  {"type":"effect","target":"storage","requested":"v4","confirmed":null,"success":false,"discarded":false}
]
```

Here the downloaded file matches the selection. The interface offers a file and makes no claim that an import happened. The final row represents a failed write that kept the draft.

- `target` names the promise under test. Choose `file`, `calendar`, `storage`, `order`, `booking`, `message` or `other`.
- `requested` names the choice **and revision** at the time of the action. Map the destination's observed result back to that key independently. Put this second key in `confirmed`, or use `null` if there is no confirmation. A late reply for an earlier revision must never confirm the current one.
- `success` records whether the page **claims success for this target** through copy, icon, toast or status. A file may be ready while import is unknown. Open the ICS to check event, time zone and date. A calendar provider must acknowledge actual import.
- `discarded` means a cart, draft or edit was lost. Test blocked storage, a failed response and a retry. Reload in a fresh view to check a local save. Never send or purchase anything for a test.

Agent code can import `checkOutcomes(cases)` from `scripts/lib/outcomes.mjs`. Its `failed` field counts contradictory cases. One failed case may have multiple findings.

## Check a local save

On a trusted, self-contained local HTML build, try saving A, change it to B, then fail that write. Can you still see B and retry it? Reopen only after retrying. Check for the **new** item and quantity. A green check or an earlier saved version can conceal a lost edit.

Put the following steps in `retry.json` outside the served folder. Match the selectors and visible words to your page.

```json
[
  ["tap","#choose-small"], ["tap","#save"], ["see","#summary","Small"],
  ["tap","#choose-large"], ["storage","full"], ["tap","#save"],
  ["see","#notice","Try again"], ["see","#current","Large"],
  ["storage","restore"], ["tap","#save"], ["see","#summary","Large"],
  ["reopen"], ["see","#summary","Large"]
]
```

```sh
node "<skill>/scripts/look.mjs" dist/index.html --quick --task retry.json --name retry
```

- `["storage","blocked"]` denies access to localStorage. Put it first in a second task to test startup without stored preferences.
- `["storage","full"]` simulates a quota failure on ordinary localStorage writes. Reads and removals still work. Check that the last good record survives.
- `["storage","restore"]` ends the simulation. The current mode follows `["reopen"]` into the fresh tab. Each task and width starts with separate storage.

Review `task-1.jpg` and the visible error path. These steps exercise localStorage on the top page only. Test sessionStorage, IndexedDB, frames, cross-tab races and server responses separately if used. A task checks only the facts you put in `see`. Use sample data and never connect a test to a real transaction.
