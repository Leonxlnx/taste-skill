# Grace

Replay a scheduled job and compare the alerts different grace periods would produce. Each summit is a check-in. The dot and summit move to the recorded receipt time, while the clock labels stay on the original schedule. A dashed outline marks a skipped run. Faint crests sit ahead of the playhead.

## Use in a React app

Copy `Grace.tsx` and `grace.css` together. The React 19 client component imports its scoped stylesheet and uses system fonts. A Next.js App Router page can pass plain job data. Put callback code in a client component. The component makes no network requests and never sends an alert.

```tsx
"use client";

import { Grace, type GraceJob } from "./Grace";

const feed: GraceJob = {
  id: "catalog",
  name: "Catalog export",
  activity: "export",
  firstDueAtMs: Date.UTC(2026, 8, 24, 23, 40),
  intervalSeconds: 600,
  delays: [0, 85, 0, null, null, 30, 0],
};

export default function Compare() {
  return <Grace job={feed} graceOptions={[60, 180, 600, 1200]}
    defaultGraceSeconds={180} initiallyPaused />;
}
```

In this example the 23:50 export is 85 seconds late. The 00:10 and 00:20 runs are missing. The 00:30:30 receipt closes one continuous outage. Even a 20-minute grace period would have paged on-call for the last 30 seconds.

## Inputs

| Prop | Behavior |
| --- | --- |
| `job` | Required `GraceJob`. Supply a nonempty `id`, a short `name`, the first scheduled UTC timestamp in milliseconds, cadence and delays. Optional `activity` is a short noun used in status messages, such as “sync”. |
| `job.firstDueAtMs` | A whole-minute Unix timestamp in milliseconds. Use `Date.UTC` for deterministic server and browser clocks. The time axis can cross midnight. |
| `job.intervalSeconds` | 60 to 3600 seconds in whole minutes. |
| `job.delays` | Readonly array of 3 to 12 runs. Each entry is a whole number of seconds from 0 to one less than the interval. Use 0 for an on-time receipt and `null` for a missed run. End with a receipt to close the recording. |
| `graceOptions` | Two to four strictly increasing whole-second limits from 1 through twice the cadence. Defaults to 10%, 40%, 80% and 120% of the interval. |
| `defaultGraceSeconds` | One of the supplied limits. Defaults to the second option. |
| `initiallyPaused` | Starts at the introduction's stopping point. Reduced motion also skips autoplay. |
| `className` | Adds a class to the root section. Override its `--lw-*` color properties to match your product. |
| `onPolicy` | Receives one `GracePolicy` when the visitor changes the grace period. Playback, seeking and mounting do not emit changes. |

Invalid job data or policy limits throw a `RangeError` with the affected field. Changing the job ID, schedule, delay values or initial settings starts a new session. Passing equal data in a new array preserves playback. The component fits its container up to 1140 px. Use a short recording around an incident when adapting a longer log.

## Use the result on your page

Import `{ WithResult }` from `./Example` to try the connected example. It initializes its summary with `evaluatePolicy(job, graceSeconds)` and passes the React state setter to `onPolicy`. Seek backward after changing a limit. The player's alert count follows the cursor while the host's summary still covers the entire recording.

`GracePolicy` contains `jobId`, `intervalSeconds`, `graceSeconds` and two chronological lists. `alerts` contains interruptions that outlast the deadline. `suppressed` contains delays that clear at or before it. Punctual check-ins appear in neither list. Each `GraceWindow` includes `expectedAtMs`, `deadlineMs`, `recoveredAtMs` and `missedRuns`. All timestamps are absolute Unix milliseconds. A late check-in by itself has zero missed runs. Consecutive misses and the delay on their recovery produce one window starting at the first missed due time.

## Try the included inventory recording

1. The default example pauses at 09:18 UTC. The 09:15 run missed its two-minute deadline at 09:17.
2. Select **4 min**. The playhead stays put and the deadline moves to 09:19. Choose **See alert**, then **See recovery**. The 09:20 check-in closes the alert after one minute.
3. Switch to **6 min**. The next check-in beat the 09:21 deadline. No alerts were needed.
4. Choose **30 s**. Two alerts appear. Select the earlier one at 09:00:30. It closes 18 seconds later when the first check-in arrives. Return to **2 min** to suppress just that earlier alert.

Drag the chart or tap a notification. With the timeline focused, arrows move one second, Shift + arrows and Page Up or Down move one minute, and Home and End reach the boundaries. The introduction focuses on the first missed run or the longest delay. A punctual trace shows no deadline. If several alert labels would collide, **Review all delays** provides individual jumps. Paused and offscreen playback use no running animation clock.
