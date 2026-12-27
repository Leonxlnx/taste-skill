# Delta

Delta lets a reviewer keep individual edits to a ferry timetable and see their combined result on the page. Scrub between versions to follow the clock, boarding point and route. The ferry illustrates the change to the route. It does not report a live position.

## Use

Copy `Delta.tsx` and `delta.css` together. The component imports its scoped stylesheet and uses React 19. `Example.tsx` provides a full-page demonstration. The component itself fits its container up to 1120 px.

```tsx
"use client";

import { useState } from "react";
import { Delta, type DeltaResult, type DeltaTimetable } from "./Delta";

const service: DeltaTimetable = {
  operator: "Soundline Ferries",
  date: "Sat 18 July",
  stops: [
    { name: "East Quay", time: "08:40" },
    { name: "Port May", time: "09:15" },
    { name: "Gull Rock", time: "09:35" },
    { name: "Westhaven", time: "09:55" },
  ],
};

export default function Review() {
  const [draft, setDraft] = useState<DeltaResult>();

  return (
    <>
      <Delta
        timetable={service}
        update={{ departure: "08:55", platform: "4", skip: 2 }}
        onChange={setDraft}
      />
      {draft && <p>The draft has {draft.stops.length} stops.</p>}
    </>
  );
}
```

## Props

| Prop | Type | Behavior |
| --- | --- | --- |
| `timetable` | `DeltaTimetable` | Supply the operator, display date and four ordered stops. Each `DeltaStop` has a name and a local time. |
| `update` | `DeltaUpdate` | Supply a new departure time, a platform identifier and the zero-based index of the stop to skip. Use `1` or `2` for an intermediate stop. |
| `defaultKept` | `readonly DeltaEdit[]` | Defaults to `["departure", "platform", "stop"]`. An empty list keeps the original service. |
| `defaultProgress` | `number` | Starts at the updated endpoint by default. Supply `0` for the original or a fraction through `1` to open partway through the comparison. |
| `onChange` | `(result: DeltaResult, kept: readonly DeltaEdit[]) => void` | Fires once per checkbox change with the complete selected timetable and edit IDs in display order. Scrubbing, playback and preview leave the selection untouched. |

`DeltaResult` contains the operator, date and ordered stops. It includes `platform` only when that edit is kept. Changing the departure leaves the published times of later stops intact. The original objects are never modified. The defaults initialize local review state at mount. Give Delta a different React `key` to start a new review.

## Review controls

- Check or uncheck any combination of edits. Each choice takes the review to the updated endpoint.
- Drag the range with a mouse or touch. Use the arrow keys to step, Home and End to jump, or Space to play and pause while the range has focus. Original and Updated move directly between versions.
- Preview displays the complete selected service, even halfway through playback. Back to edits or Escape with focus in the component restores the previous scrub position, paused.
- With reduced motion enabled, the document switches between endpoints at the midpoint. The play control switches versions immediately.

## Limits

The chart is a fixed illustration for four stops and one proposed cancellation. Use short names like those in the example, zero-padded 24-hour times such as `08:40`, and a short platform identifier such as `4` or `2B`. The original service has no platform assignment. The caller supplies valid local times and checks schedule feasibility.

The component uses CSS container queries and native range and checkbox inputs. It uses Instrument and InkPress when provided by the host, with system fallbacks. It makes no requests, loads no assets and saves no state outside React. Publishing the selected result is up to the host application.

## Use the result on your page

Import `{ WithResult }` from `./Example` to try the connected version. The ticket reads the accepted timetable from `onChange`. Scrub to a different position. The preview should move without changing the ticket. Undo the departure edit while keeping a new platform. Only the time changes on the ticket.
