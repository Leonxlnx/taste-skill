'use client'

import { Rostrum } from "./Rostrum";

export default function Example() {
  return (
    <Rostrum
      title="Kingfishers"
      credit="Actenoides lindsayi · J. Gould & W. Hart"
      image={{
        src: "./plate-2.jpg",
        width: 1666,
        height: 2755,
        alt: "Two spotted kingfishers on a branch, the upper bird looking left and the lower bird looking right.",
      }}
      initialShot={{
        start: { x: 0.304, y: 0.128, zoom: 2.28 },
        end: { x: 0.734, y: 0.414, zoom: 3.08 },
        aspect: "16:9",
        duration: 4,
        acceleration: 68,
      }}
    />
  );
}
