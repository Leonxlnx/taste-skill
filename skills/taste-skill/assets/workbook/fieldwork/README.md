# Fieldwork

Compare repeated counts at three sites on three days. Each petal represents one observation. Its length beyond the round tip is proportional to the count on a shared scale. The center gives the sum of recorded counts. The outlined petal keeps its identity as groups change. A plus marks an unrecorded visit count.

Use this for a small balanced survey with equal sampling effort. Missing sites, unequal durations or a long time series need a different chart. The example uses fictional field notes and keeps edits in memory.

Link `fieldwork.css` and import `mount` from `fieldwork.mjs`. Inside `[data-wb-fieldwork]`, include two buttons with `data-by="day"` and `data-by="habitat"`, a `[data-plot]` containing previous and next buttons with `data-step="-1"` and `data-step="1"`, and a form with a required nonnegative integer input of type number and a submit button. An optional `[data-review]` button selects another discrepancy.

Call `mount(root, { records, scale, start, onSelect })`. Supply one record per day, habitat and species with short text labels, a count or null and an optional tally. Use one to three species. First appearance sets order. The optional scale sets a minimum axis maximum. Start is a zero-based record index. `onSelect(record, { saved, next, by })` receives copies. Set `--fw-0`, `--fw-1`, `--fw-2` and `--fw-ink` for contrasting colors.

Arrow keys move within and between groups. Call the returned cleanup function on unmount.
