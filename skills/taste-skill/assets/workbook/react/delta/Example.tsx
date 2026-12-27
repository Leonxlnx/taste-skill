"use client";

import { useState } from "react";
import { Delta, type DeltaTimetable, type DeltaUpdate, type DeltaResult } from "./Delta";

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

const suggestion: DeltaUpdate = {
  departure: "08:55",
  platform: "4",
  skip: 2,
};

export default function Example() {
  return (
    <div className="delta-example">
      <Delta timetable={service} update={suggestion} />
    </div>
  );
}

// The ticket follows the approved changes, even when the preview is scrubbed.
export function WithResult() {
  const [trip, setTrip] = useState<DeltaResult>(service);
  const first = trip.stops[0], last = trip.stops[trip.stops.length - 1];
  return (
    <>
      <div className="delta-example">
        <Delta timetable={service} update={suggestion} defaultKept={[]}
          onChange={next => setTrip(next)} />
      </div>
      <section aria-label="Passenger ticket" aria-live="polite">
        <h2>{first.name} to {last.name}</h2>
        <p>{trip.date} at {first.time}{trip.platform && " from platform " + trip.platform}</p>
        <p>Calling at {trip.stops.slice(1,-1).map(s => s.name).join(" and ")}.</p>
      </section>
    </>
  );
}
