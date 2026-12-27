# Trace

A self-contained React 19 replay of two coding agents editing a bicycle route planner. Kit changes routing logic. Rio updates the labels and trip summary. The replay starts on the latest edit, where the test fails even though Rio’s last change is harmless.

The fictional harbor, street plan, agent icons and route data live in `Trace.tsx`. The component evaluates a small typed route model. It never evaluates source strings, runs a shell command, accesses a repository or fetches a map. Its tests describe the fixture only.

The default export in `Example.tsx`, also available as `WithResult`, keeps the accepted change visible after the replay.

## Embed

Copy `Trace.tsx` and `trace.css` together into a project that supports CSS imports and React’s automatic JSX transform. Use the named or default export. The wrapping element controls the component width. `Example.tsx` exports a standalone example with a visible receipt.

```tsx
import { useState } from 'react'
import Trace, { type TraceFix } from './Trace'

export function Review() {
  const [fix, setFix] = useState<TraceFix | null>(null)
  return <>
    <Trace initialEdit={4} onFix={setFix} />
    {fix && <p>Kept <code>{fix.after}</code> in {fix.file}.</p>}
  </>
}
```

All props are optional. `initialEdit` selects the starting snapshot on mount. Finite values are rounded and clamped to 0–4. `className` styles the outer section. Only **Keep fix** calls `onFix`, at most once per mounted instance. Use a new React key for an independent review.

The callback carries the responsible agent, first broken edit, latest edit receiving the fix, file, line, exact before and after text, current ferry preference, chosen route and the two check results. The host decides whether to persist that value. The included example keeps it in memory.

## How to verify

1. Load `WithResult`. **Avoid ferries** is on. Rio’s edit 4 shows 15 min via Bay Ferry and 3.8 km. The test expects High Bridge.
2. Focus **Scrub edits** and press Home. The baseline passes at 32 min via Bridge. Press Right once to see Kit’s speed change and 24 min. Press Right again to see Rio’s High Bridge label. The route still passes.
3. Press Right once more. Kit’s edit 3 flips the switch logic in `route.ts` at line 24. The route now takes Bay Ferry in 15 min. This is the first failure.
4. Press End to inspect edit 4 again. **Find first failure** returns directly to edit 3. The same positions are reachable by dragging the handle, tapping the names, or using the previous and next buttons.
5. Choose **Try restoring !**. Preview 5 applies the one-character repair to edit 4. High Bridge returns at 24 min and 6.4 km. The distance from Rio’s later edit stays visible. Choose **Cancel** to return to edit 3 without calling the host.
6. Retry and choose **Keep fix**. The host receives one event. **Review original** returns to the failed state at edit 4. **View kept fix** returns to the repaired build without a second event.
7. Turn **Avoid ferries** off. The fixed build takes Bay Ferry in 15 min and passes. The original build takes High Bridge in 24 min and fails. Toggle the switch again to invert the comparison.
8. Repeat at a 320 px viewport and with reduced motion. The itinerary sits above the chart on small screens. All controls remain reachable by keyboard. Reduced motion removes transitions while preserving every state change.

For step 6 with **Avoid ferries** on, the expected payload is

```json
{
  "agent": "Kit",
  "firstBrokenEdit": 3,
  "appliedToEdit": 4,
  "file": "route.ts",
  "line": 24,
  "before": "allowFerry: avoidFerries,",
  "after": "allowFerry: !avoidFerries,",
  "avoidFerries": true,
  "route": { "name": "High Bridge", "ferry": false, "minutes": 24, "km": 6.4 },
  "checks": { "avoidsFerries": true, "takesFasterFerry": true }
}
```

## Model

Each edit changes one typed setting in its predecessor. The planner compares 6.4 km by bike with 2.4 km by bike plus six minutes on a 1.4 km ferry. It rounds cycling time to whole minutes. The test checks both preference values for every build. The first failing snapshot is discovered by evaluating the sequence. A repair restores the preference expression from the last passing snapshot while retaining the other fields from the latest build.
