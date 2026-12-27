"use client";

import { Binding } from "./Binding";
import type { BindingCover, BindingPlate } from "./Binding";

const cover: BindingCover = {
  title: "The Birds\nof Asia",
  author: "John Gould",
  alt: "John Gould’s The Birds of Asia, bound in deep green cloth with a blue kingfisher against a gilded sun.",
  image: "./plate-0.jpg",
  cloth: "#073c42",
  cutout: {
    // The upper kingfisher from the first print. The original plate remains intact.
    original: [1826, 2668],
    crop: [470, 387, 1069, 1000],
    path: [
      "M492 627 Q594 570 687 535",
      "C680 509 706 461 755 434 Q798 407 852 412",
      "C898 416 930 446 967 482 Q1015 536 1040 609",
      "Q1051 645 1078 659 C1119 677 1154 713 1179 750",
      "C1220 796 1258 856 1268 924 Q1270 961 1307 1006",
      "C1386 1090 1470 1170 1500 1260 Q1518 1299 1492 1328",
      "Q1487 1346 1464 1350 Q1444 1362 1412 1348",
      "C1365 1325 1293 1251 1239 1193 L1247 1214 L1231 1202",
      "Q1230 1233 1226 1241 Q1204 1232 1180 1197",
      "Q1138 1148 1091 1112 Q1071 1100 1041 1084",
      "Q983 1049 943 989 Q911 935 872 909 Q837 879 803 871",
      "Q785 846 795 791 C801 749 829 706 812 660",
      "Q803 633 758 618 Q738 607 725 582 L698 568",
      "Q626 590 579 605 L536 614 Z",
    ].join(" "),
  },
};

const commons = "https://commons.wikimedia.org/wiki/File:";
const credit = "John Gould, The Birds of Asia (1850–1883), with Henry Constantine Richter. Public domain via Wikimedia Commons.";

const plates: readonly BindingPlate[] = [
  {
    title: "Actenoides concretus",
    src: "./plate-0.jpg",
    alt: "Two orange and blue kingfishers in a palm. The lower bird carries a green caterpillar.",
    note: "A fan of palm leaves divides the pair. Below its pleated blades, a caterpillar hangs from the tip of a long bill.",
    source: commons + "ActenoidesConcretusGould.jpg",
  },
  {
    title: "Actenoides hombroni",
    src: "./plate-1.jpg",
    alt: "A kingfisher with a blue crown and green wings holds a lizard over a rocky ledge.",
    note: "The lizard’s tail curls back toward the ledge. Beyond it, a second bird sits in the foliage, small enough to miss.",
    source: commons + "ActenoidesHombroniGould.jpg",
  },
  {
    title: "Actenoides lindsayi",
    src: "./plate-2.jpg",
    alt: "Two spotted green kingfishers face opposite directions on a tree trunk.",
    note: "One bill points up, the other down. Where the birds meet, a dark tail crosses a breast patterned with pale scales.",
    source: commons + "ActenoidesLindsayiGould.jpg",
  },
  {
    title: "Alcedo atthis",
    src: "./plate-3.jpg",
    alt: "Three small kingfishers among slender yellow reeds against a pale yellow sky.",
    note: "Two birds lean into the bow of a reed. Follow its curve to the left to find a third, almost lost in the yellow wash.",
    source: commons + "AlcedoAtthisGould.jpg",
  },
  {
    title: "Alcedo grandis",
    src: "./plate-4.jpg",
    alt: "A deep blue kingfisher watches the water from a low branch above flowering water lilies.",
    note: "A second bird flies low across the water. Just below it, a few broken strokes of red and grey catch its reflection.",
    source: commons + "AlcedoGrandisGould.jpg",
  },
  {
    title: "Athene brodiei",
    src: "./plate-5.jpg",
    alt: "Two brown owls, one in profile, sit on a mossy branch against a blue wash.",
    note: "The higher owl shows a single yellow eye. Its companion, lower on the fork of the branch, looks straight out of the picture.",
    source: commons + "AtheneBrodieiGould.jpg",
  },
  {
    title: "Phodilus badius",
    src: "./plate-6.jpg",
    alt: "Two tawny owls with pale, heart-shaped faces and dark eyes perch on separate branches.",
    note: "Both faces turn toward us. Along each folded wing, the fine brown flecks give way to longer rows of dark marks.",
    source: commons + "BayOwlGould.jpg",
  },
];

export default function Example() {
  return <Binding cover={cover} plates={plates} credit={credit} />;
}
