# Folio Type

Use Folio for a short portfolio where readers move between a visual index and a closer look. Each commission opens with the same lettering and heading, so the reader can follow a particular shape into the full proof. The return preserves the index position and keyboard focus. Use separate pages if each commission needs its own URL.

Load `folio.css`. A `data-wb-folio` root contains a scrolling `data-index`. Give each `data-slot` a height that stays put while its only child, an opaque `data-scene`, moves to the root. Style the expanded layout with `[data-wb-folio] > [data-scene]`.

Each scene needs `data-art`, `data-heading`, hidden `data-copy`, a named `data-open` button and a hidden `data-close` button. Keep the buttons out of flow and reserve transforms on the art and heading for Folio. The four SVG drawings in this demo are individual title designs drawn as paths.

```js
import { mount } from './folio.mjs'
const dispose = mount(root, { duration: 760 })
```

Duration is in milliseconds. Use zero for instant changes. Reduced motion also skips animation. Escape closes an open commission. Call `dispose()` before replacing children. It cancels motion, restores the scene and removes listeners. In React, return it from the effect.
