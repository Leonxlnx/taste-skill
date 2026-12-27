# Replay a timed-out print request

This React scene uses a printer to explain retry policies. If your product handles a different object, keep the retry logic and show the actual record in your UI. The separate `--component replay` is for jumping to a moment in a recording.

One photo reaches the print server. The server saves the job and its idempotency key together. The client times out before a reply arrives. The opening frame shows the resulting print and the decision the client faces.

## Use it

Copy `Replay.tsx` and `replay.css` together into a React 19 project with the automatic JSX runtime and support for CSS imports. Import the named component in a client component. `Example.tsx` is the full-viewport entry point. The example expects the host page to remove the browser's default body margin.

```tsx
"use client";

import { useState } from "react";
import { Replay, type ReplayResult } from "./Replay";

export function RetryLesson() {
  const [lastRun, setLastRun] = useState<ReplayResult | null>(null);

  return (
    <article>
      <Replay initialPolicy="reuse" onHandoff={setLastRun} />
      {lastRun && <p>Last completed run saved {lastRun.jobIds.join(", ")}.</p>}
    </article>
  );
}
```

- `initialPolicy` defaults to `"new"`. Set it to `"reuse"` to preselect **Same key**. The user controls the choice after mount.
- `headingAs` accepts `"h1"`, `"h2"` or `"h3"`. The default is `"h2"`. The standalone example uses `"h1"`.
- `onHandoff(result)` runs once at the end of each completed retry. The callback receives the policy used in that run, two ordered deliveries with their key, job ID and response, and the distinct saved job IDs. Changing the pending choice, replaying only the timeout or opening the log never fires it.

Each instance uses its own radio group and SVG IDs. The layout responds to its container. Use a host at least 320 CSS pixels wide and allow extra height when the log opens. All art is inline and the simulation uses local React state and timers.

## Try both paths

1. Open **Request log** to see how the first delivery saved `job_718` under `press-41` even though the app saw a timeout.
2. Select **New key** and press **Retry request**. The second delivery carries `press-42`. It saves `job_719` and a second photograph emerges.
3. Select **Same key** and press **Run again**. The previous outcome stays visible until this button starts a fresh simulation. Both deliveries use `press-41`. The server returns `job_718` on the second delivery and only one photo prints.
4. **Replay timeout** runs the first delivery alone and pauses at the decision. It preserves the selected policy.

| End state | Requests delivered | Print jobs | Responses | Callback count per run |
| --- | ---: | ---: | --- | ---: |
| Timeout only | 1 | 1 | `timeout` | 0 |
| New key | 2 | 2 | `timeout`, `created` | 1 |
| Same key | 2 | 1 | `timeout`, `reused` | 1 |

## Verification checklist

- At 1440 × 900, 390 × 844 and 320 × 740, run both policies. Check the paper edges, counts, visible controls and page width. Expand the log and check that all fields wrap within the host.
- Tab to the selected radio. Use arrow keys to switch policies and Space or Enter on the action. Press it repeatedly during a run. One completed retry should still produce only one callback. The log stays available during playback.
- Turn on reduced motion. The images should change without translating, rotating or blinking. Timing, results and the polite status announcement remain available.
- Mount two instances to check that the radio choices, log toggles and SVG references remain independent. Unmount during a run to exercise timer cleanup.
- For tests with fake timers, advance one timeout per React update until the action is enabled again. Direct retries take about 1 to 1.7 seconds. A full replay takes about 3.4 to 4.1 seconds.

## Scope

This is a deterministic demonstration of a server that recognizes a saved key for the same account and unchanged print payload. Each run begins with a fresh simulated job store. The first reply is lost and the second arrives. The model assumes one physical copy per committed job and omits worker failures, concurrent writers, expiry and conflicting payloads. It performs no network, storage or printer operations.

## Design references

The movable mechanism in [Mechanical Watch](https://ciechanow.ski/mechanical-watch/) informed the visible rollers and paper path. [Stripe Press](https://stripe.press/) informed the treatment of printed material. [Teenage Engineering’s EP–133](https://teenage.engineering/products/ep-133) informed the restrained hardware details. [Rauno Freiberg’s interaction studies](https://rauno.me/craft) informed the short, state-driven transitions. [Stripe’s explanation of idempotency](https://stripe.com/blog/idempotency) informed the lost-response scenario. The printer, regatta illustration and motion are original.
