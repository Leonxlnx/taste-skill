"use client";

import { Plume } from "./Plume";
import type { PlumeCollection } from "./Plume";

// Coordinates are fractions of the uncropped sheet, including the paper edges.
const prints: PlumeCollection = [
  {
    name: "Actenoides concretus", url: "./plate-0.jpg",
    aspect: 1826 / 2668, home: { x: .55, y: .34 }, scale: 1.03,
    regions: [[.51, .347, .28, .135], [.37, .685, .20, .14]],
  },
  {
    name: "Actenoides hombroni", url: "./plate-1.jpg",
    aspect: 1732 / 1809, home: { x: .53, y: .425 }, scale: .88,
    regions: [[.5, .415, .30, .255]],
  },
  {
    name: "Actenoides lindsayi", url: "./plate-2.jpg",
    aspect: 1666 / 2755, home: { x: .36, y: .24 }, scale: 1,
    regions: [[.38, .254, .205, .123], [.60, .495, .23, .14]],
  },
  {
    name: "Alcedo atthis", url: "./plate-3.jpg",
    aspect: 1118 / 1585, home: { x: .5, y: .42 }, scale: .98,
    regions: [[.49, .405, .305, .205], [.54, .595, .265, .17]],
  },
  {
    name: "Alcedo grandis", url: "./plate-4.jpg",
    aspect: 768 / 984, home: { x: .4, y: .49 }, scale: .95,
    regions: [[.445, .475, .255, .225]],
  },
  {
    name: "Athene brodiei", url: "./plate-5.jpg",
    aspect: 1424 / 1832, home: { x: .395, y: .438 }, scale: .9,
    regions: [[.385, .435, .181, .259], [.634, .47, .18, .24]],
  },
  {
    name: "Phodilus badius", url: "./plate-6.jpg",
    aspect: 1086 / 1444, home: { x: .36, y: .46 }, scale: .86,
    regions: [[.36, .494, .2, .30], [.64, .455, .21, .316]],
  },
];

const archive = "https://commons.wikimedia.org/wiki/Category:The_Birds_of_Asia_(John_Gould),_Volume_1";

export default function Example() {
  return <Plume
    prints={prints}
    caption="Drag the lens to match a color."
    credit={<>Hand-colored plates from John Gould’s <a href={archive}
      target="_blank" rel="noreferrer">The Birds of Asia</a> via Wikimedia Commons.</>}
  />;
}
