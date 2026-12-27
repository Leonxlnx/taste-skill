"use client";

import { useState } from "react";
import { Grace, evaluatePolicy, type GraceJob } from "./Grace";

const inventory: GraceJob = {
  id: "inventory",
  name: "Inventory sync",
  activity: "sync",
  firstDueAtMs: Date.UTC(2026, 3, 10, 9),
  intervalSeconds: 300,
  delays: [48, 0, 0, null, 0, 0, 0],
};
const limits = [30, 120, 240, 360];

export default function Example() {
  return <Grace job={inventory} graceOptions={limits} defaultGraceSeconds={120} />;
}

// Keep the full-recording policy independent of the playback cursor.
export function WithResult() {
  const [policy, setPolicy] = useState(() => evaluatePolicy(inventory, 120));
  const secondsOpen = policy.alerts.reduce((sum, alert) =>
    sum + (alert.recoveredAtMs - alert.deadlineMs) / 1000, 0);
  return (
    <>
      <Grace job={inventory} graceOptions={limits} defaultGraceSeconds={120} onPolicy={setPolicy} />
      <section aria-label="Policy result" aria-live="polite">
        <h2>Across the recording</h2>
        <p>With {policy.graceSeconds} seconds of grace, on-call would receive{" "}
          {policy.alerts.length} {policy.alerts.length === 1 ? "alert" : "alerts"}.</p>
        <p>{secondsOpen} seconds with an open alert. {policy.suppressed.length}{" "}
          {policy.suppressed.length === 1 ? "delay cleared" : "delays cleared"} by the deadline.</p>
      </section>
    </>
  );
}
