# Binding

A clothbound folio for a gallery or museum shop. Open the cover, pull a corner across the spine, or choose a print from the illustrated index. Each desktop spread pairs a short note with a full plate. Narrow and portrait frames show one leaf, with the note and attribution available in the magnified view.

## Use

The named `Binding` export is a client component for React 19. It imports `binding.css` and uses Canvas 2D and native browser APIs. There are no additional runtime dependencies.

```tsx
import { Binding } from "./Binding";
import type { BindingCover, BindingPlate } from "./Binding";

const cover: BindingCover = {
  title: "The Birds\nof Asia",
  author: "John Gould",
  image: "./plate-0.jpg",
  alt: "The Birds of Asia in green cloth with a kingfisher on the cover.",
};

const plates: BindingPlate[] = [
  {
    title: "Actenoides concretus",
    src: "./plate-0.jpg",
    alt: "Two kingfishers among fan palms.",
    note: "The lower bird carries a green caterpillar.",
    source: "https://commons.wikimedia.org/wiki/File:ActenoidesConcretusGould.jpg",
  },
  {
    title: "Actenoides hombroni",
    src: "./plate-1.jpg",
    alt: "A kingfisher holds a lizard over a rocky ledge.",
    source: "https://commons.wikimedia.org/wiki/File:ActenoidesHombroniGould.jpg",
  },
];

export default function Folio() {
  return (
    <Binding
      cover={cover}
      plates={plates}
      credit="John Gould, The Birds of Asia. Public domain via Wikimedia Commons."
      initialPage={0}
      onPageChange={(number, plate) => console.log(number, plate?.title)}
    />
  );
}
```

`Example.tsx` includes the seven Gould plates, original notes and the custom outline of the first kingfisher. It uses document-relative image URLs from `./plate-0.jpg` through `./plate-6.jpg`. Serve those files beside the rendered example or pass your own public image URLs. The reader does not read pixels from the artwork.

## Artwork and layout

| Prop | Use |
| --- | --- |
| `cover` | Required title, author and alt text. A newline splits the title over two lines. |
| `cover.image` | Inlay image. Defaults to the first plate. |
| `cover.cutout` | Optional SVG path in original image coordinates, its `original` width and height, and a `crop` tuple of x, y, width and height. Omit for a circular inset. |
| `cover.jacket` | Complete cover artwork, fitted to a 760 × 1028 board. Replaces the built-in lettering and decoration. |
| `cover.cloth` | CSS canvas color for the fabric and exposed board edges. |
| `plates` | Ordered entries with `title`, `src` and `alt`. Optional `note`, `credit` and `source` supply the facing text, attribution and source link. A short paragraph fits the printed page best. An empty array renders nothing. |
| `credit` | Collection credit for the index and default attribution for each print. |
| `initialPage` | Opening position on mount. Zero is the closed cover and the first print is one. |
| `onPageChange` | Receives the settled page number and plate. Closing returns `(0, null)`. Cancelled drags leave the selection unchanged. |
| `className`, `style` | Applied to the outer section. Override `--binding-height` or set an explicit height. The default is 100svh with a 490px minimum. |

Keep the artwork objects stable across unrelated parent renders to preserve the texture cache. The component measures its own frame. It switches to a single leaf below 760px wide or when the width is less than 98 percent of the height.

## Navigation

- Tap the front board to open. Drag horizontally from either side. The distance, speed and height of the grip affect the turn. Vertical gestures on the book remain available to the surrounding document.
- Select the plate itself or press **I** to examine the print. Drag the enlarged image to pan. Tap to fit, then tap a detail to enlarge it. **+**, **−** and **0** adjust or reset magnification.
- **Left** and **Right** turn pages. **Home** and **End** jump to the beginning and end. **P** opens the index, where number keys 1–9 select a plate.
- **Escape** returns from the index or magnified view. A second press closes the cover. Keyboard shortcuts work inside the component and when a single book fills the center of the viewport with no other control focused.
- A second turn can reverse the current movement or queue a destination. Reduced motion skips animated travel. Hidden and offscreen readers stop requesting frames.

## Image credits

John Gould, *The Birds of Asia* (1850–1883), with Henry Constantine Richter. The following public-domain prints are from Wikimedia Commons. The plate names retain the historical catalogue spelling. The individual records give the artist and printer attributions.

| Plate | Record |
| --- | --- |
| I | [Actenoides concretus](https://commons.wikimedia.org/wiki/File:ActenoidesConcretusGould.jpg) |
| II | [Actenoides hombroni](https://commons.wikimedia.org/wiki/File:ActenoidesHombroniGould.jpg) |
| III | [Actenoides lindsayi](https://commons.wikimedia.org/wiki/File:ActenoidesLindsayiGould.jpg) |
| IV | [Alcedo atthis](https://commons.wikimedia.org/wiki/File:AlcedoAtthisGould.jpg) |
| V | [Alcedo grandis](https://commons.wikimedia.org/wiki/File:AlcedoGrandisGould.jpg) |
| VI | [Athene brodiei](https://commons.wikimedia.org/wiki/File:AtheneBrodieiGould.jpg) |
| VII | [Phodilus badius](https://commons.wikimedia.org/wiki/File:BayOwlGould.jpg) |
