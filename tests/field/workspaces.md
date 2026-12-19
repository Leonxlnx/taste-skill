# What stays in view during a decision?

Three tasks for a fresh build. Give the brief and inputs to a new builder. Keep the checks separate. Try the task with a keyboard and at 390 and 320 CSS pixels. A heading and a set of totals can fit perfectly and still leave a user unable to decide.

## Which group changed?

An editor sees more finished reads and a lower finish rate. Let them choose dates, match weekdays, narrow traffic sources and inspect one story. They need a way back to the same comparison. A finish is a start that reached the end of the story. These are sample counts for two Thursdays.

| Source | Earlier starts | Earlier finishes | Later starts | Later finishes |
| --- | ---: | ---: | ---: | ---: |
| Newsletter | 90 | 45 | 90 | 54 |
| Other sites | 10 | 5 | 110 | 10 |

Expect 14 more finishes. The rate falls from 50% to 32%, a drop of 18 percentage points. Exclude other sites in both weeks and the rate rises from 50% to 60%. Keep that exclusion visible. This describes the numbers. It tells us nothing about the motives of readers.

Change one row to three starts and zero finishes. Then try zero starts. A figure of 0% belongs only in the first case. Compare the table with the chart at the same precision. On a narrow screen, scroll to the last column. Can you still read the row name and the period?

[Plausible](https://plausible.io/docs/compare-stats) describes matching weekdays. [Datawrapper](https://www.datawrapper.de/blog/comparison-columns) shows how a second period can sit behind the main series. In our trial, a label over the taller mark looked like it belonged to the earlier week. Moving the current value beside its day left room for a distinct reference mark. Show exact values for both periods on request.

## Can we move the rehearsal?

A choir needs a piano. Move a 90-minute rehearsal from a large hall to a smaller room that fits everyone. The smaller room is busy until 13:00. New bookings can start every 15 minutes. Keep the old booking until confirmation. Make it possible to undo the last change.

Try 12:45, then 13:00. Cancel, repeat, commit and undo. Check both room schedules, the selected rehearsal, the start and end times, and the next available slot. Remove the piano and try again. A disabled time by itself leaves the user guessing.

In our narrow [DayPilot sample](https://demos.daypilot.org/react-scheduler-open-source/), the resource names stayed put and fewer days fit across the schedule. Try changing the time window or giving the selected room a day list before shrinking a booking label.

## Which crop goes to print?

Give a picture editor eight credited photographs. They need a square cover and a separate 3:2 opening spread. Keep one picture in place while they try others. Produce a local handoff with the two filenames, crop rectangles, notes and credits.

Switch pictures twice, zoom and return. Change one crop. Check the preview and both rectangles against the original dimensions. Can the editor do this without dragging? Close the handoff and check focus. Reopen it after changing the choice.

[Capture One](https://support.captureone.com/hc/en-us/articles/360002481017-Compare-Variant-Pro-Studio) describes a fixed reference during selection. [Pixieset](https://help.pixieset.com/hc/en-us/articles/115003733191-Allowing-clients-to-add-notes-on-favorite-photos) connects a note to its photograph. In our [Excalidraw](https://excalidraw.com/) phone sample, controls moved toward the foot, within reach while the canvas stayed visible.

## Evidence and limits

Three independent agent builds used the 2.6 candidate at `c91e2937` with larger local inputs on 16 December 2026. Each received one task, the skill and the data. The draws were folio, proof and editions. We checked 11, 12 and 12 task conditions respectively at 1360, 390 and 320 pixels. All passed. These were local Chromium checks. The builds had different tasks and no control group. They cannot establish a preference or a win rate.

The reporting example above is a compact exercise. A later hand-directed version of the larger report used ledger-room. It exposed a scrolled-away caption despite a pinned row key. The reusable check in [fixture-desk.mjs](../fixture-desk.mjs) now tries a long caption, horizontal scrolling and keyboard focus in both directions. Run `node tests/frame.mjs` to exercise all 20 dashboard layouts with real controls, including this case. Public observations are from rendered frames or the linked documentation. They do not measure those products’ usability.
