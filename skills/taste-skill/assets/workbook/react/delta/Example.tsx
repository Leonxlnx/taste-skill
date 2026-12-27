"use client";

import { Delta, type DeltaTimetable, type DeltaUpdate } from "./Delta";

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
