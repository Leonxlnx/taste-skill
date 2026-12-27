# Dispatch

A React 19 heartbeat monitor with a local, pausable clock. The five example workers and their schedules are fictional. No network request or real worker operation takes place.

## Try it

Select **Payments** and choose **Stop worker**. Its next check-in is due within four seconds. The striped region shows the two seconds allowed after that deadline. A missed check-in opens an incident only when that grace period expires. **Restart worker** sends a check-in immediately, closes any incident and starts a fresh four-second schedule. Past misses stay on the chart.

Restart during the grace period to prevent an incident. Change the grace period while the worker is running to compare alert times. Stopping or restarting a worker resumes playback.

Each blue pulse represents a single check-in. Its height has no numeric meaning. Gray pulses show scheduled check-ins. An outlined cross marks an absent check-in. The black cursor shows the current UTC time. All timing uses the same simulated clock.

Click a pulse in the selected row to pause and inspect it. Keyboard users can focus a row, press Enter to select it and use the left and right arrows to inspect adjacent pulses. Escape dismisses the inspection. Play resumes playback. Reduced motion starts paused and uses discrete updates after playback begins. Hidden and offscreen charts suspend the clock.

## Use in a React app

Copy `Dispatch.tsx` and `dispatch.css` together. The component imports its styles. The host can provide Instrument Sans as `Instrument` and Mona Sans as `InkPress`. Both have system fallbacks.

```tsx
import { Dispatch, dispatchWorkers } from './Dispatch'
import type { DispatchEvent } from './Dispatch'

export function Monitor({ log }: { log: (event: DispatchEvent) => void }) {
  return <Dispatch workers={dispatchWorkers} initialWorkerId="payments" onEvent={log} />
}
```

| Prop | Meaning |
| --- | --- |
| `workers` | Readonly array of workers with unique string `id`, short `name`, `intervalSeconds` from 2 to 60 and `graceSeconds` from 1 to 60. Optional `firstDueInSeconds` offsets the first scheduled check-in by up to one interval. |
| `startAtMs` | Initial UTC timestamp in milliseconds. Defaults to a deterministic sample time. |
| `initialWorkerId` | Initially selected worker. Defaults to Payments if present, otherwise the first worker. |
| `initiallyPaused` | Starts the timeline paused. |
| `className` | Additional class on the root section. |
| `onWorkerChange` | Receives the newly selected worker ID. |
| `onGraceChange` | Receives the worker ID and the updated grace period in seconds. |
| `onEvent` | Receives lifecycle events for a sibling incident feed or usage counter. |

Replacing the schedule, initial worker ID or starting time starts a fresh session. The component owns playback, worker selection and grace edits within that session. An empty worker array renders nothing.

Every event carries `type`, `workerId`, `atMs`, `expectedAtMs` and `deadlineMs`. The time fields are Unix timestamps in milliseconds. A normal failure emits `worker-stopped`, `heartbeat-missed`, `incident-opened`, `worker-restarted` and `incident-resolved` in order. Early recovery skips pending events. A long outage opens one incident per stopped worker. Use `workerId` and `expectedAtMs` together to associate an opening and resolution.

## Use the result on your page

Import `{ WithResult }` from `./Example` to try the connected version. The latest incident follows its `workerId` from `onEvent`. Interrupt a run, wait for the deadline, then inspect another worker. The original name and grace period stay on the incident. Restart the first worker and check the elapsed time against the same deadline.
