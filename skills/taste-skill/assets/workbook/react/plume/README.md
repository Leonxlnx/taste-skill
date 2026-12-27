# Plume

Tap a detail or drag the lens. Its rim shows the sampled color. **Open match** expands the closest sampled detail in another print. **Back** restores the previous framing and lens position. The arrows below the name browse the collection.

Focus the loupe and use the arrow keys to move it. Hold Shift for larger steps. Enter opens the match and Escape goes back. The information button opens instructions and print credits.

## Use your own collection

Copy `Plume.tsx` and `plume.css` together into a React project. Supply at least two same-origin images. URLs resolve against the page address. All pixel processing runs in the browser.

```tsx
"use client";

import { Plume, type PlumeCollection } from "./Plume";

const prints: PlumeCollection = [
  { name: "Heron", url: "/images/heron.jpg", home: { x: .6, y: .4 } },
  { name: "Crane", url: "/images/crane.jpg", regions: [[.48, .5, .28, .3]] },
];

export default function Exhibit() {
  return <Plume prints={prints} caption="Pick a color." credit="Museum collection" />;
}
```

Each print needs a `name` and `url`. Optional `home` sets the starting lens position. Each optional search region is an ellipse `[centerX, centerY, radiusX, radiusY]`. Use fractions of the uncropped sheet measured from its top left. The defaults are a centered lens and a broad central ellipse. `scale` adjusts framing and `aspect` gives the width divided by height before decoding.

The optional `caption` appears under the title and `credit` in the help dialog. Both accept inline React content. Use `className` or `style` to size the viewer. It defaults to viewport height and respects reduced motion.

Plume indexes small samples in the chosen regions, filtering pale paper where possible. It compares colors by squared Euclidean distance in Oklab. Values describe the scans.

## Example artwork

Images are not included. The example uses public-domain plates from John Gould’s [The Birds of Asia, Volume 1](<https://commons.wikimedia.org/wiki/Category:The_Birds_of_Asia_(John_Gould),_Volume_1>) via Wikimedia Commons. To run `Example.tsx`, serve copies under the names below relative to the page or change the URLs.

| Local filename | Source and credits |
| --- | --- |
| `plate-0.jpg` | [Actenoides concretus](https://commons.wikimedia.org/wiki/File:ActenoidesConcretusGould.jpg) |
| `plate-1.jpg` | [Actenoides hombroni](https://commons.wikimedia.org/wiki/File:ActenoidesHombroniGould.jpg) |
| `plate-2.jpg` | [Actenoides lindsayi](https://commons.wikimedia.org/wiki/File:ActenoidesLindsayiGould.jpg) |
| `plate-3.jpg` | [Alcedo atthis](https://commons.wikimedia.org/wiki/File:AlcedoAtthisGould.jpg) |
| `plate-4.jpg` | [Alcedo grandis](https://commons.wikimedia.org/wiki/File:AlcedoGrandisGould.jpg) |
| `plate-5.jpg` | [Athene brodiei](https://commons.wikimedia.org/wiki/File:AtheneBrodieiGould.jpg) |
| `plate-6.jpg` | [Phodilus badius](https://commons.wikimedia.org/wiki/File:BayOwlGould.jpg) |
