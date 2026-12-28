# Carry a detail into the next section

Use one crossing when two adjacent views explain the same subject. Name what a visitor can learn only in the second view. Mark the same feature in both, then sketch where it will pass halfway down the page. A cropped joint can connect an elevation to a construction detail. A real line segment can connect a yearly chart to the week behind a spike. Leave unrelated sections alone.

Build both views in reading order. Include their evidence, labels and controls in ordinary HTML. Give each feature a stable box. A marker can sit over part of an image using percentages of that image. Reserve the actual image proportions first.

Load `crossing.css` before mounting. Put `data-wb-stage` on a common wrapper. Supply a separate direct child for the decoration, with your own material inside.

```html
<div data-wb-crossing hidden inert aria-hidden="true">
  <img src="./joint-detail.jpg" alt="">
</div>
```

```js
import { crossing } from './crossing.mjs'

const link = crossing(stage, {
  from: overviewMark,
  to: detailMark,
  layer: stage.querySelector('[data-wb-crossing]'),
  at: .5,
  minWidth: 720
})
// Call link.refresh() after moving the layout and link.dispose() on unmount.
```

Give the child artwork the same crop as the marked feature. Fit it to the layer. The layer takes the destination size and scales uniformly to fit inside the first box. Matching proportions give exact registration. Keep the path free of copy and controls at every width where it runs. The wrapper and its ancestors need ordinary unscaled document coordinates. Use vertical page scrolling. Avoid sticky anchors, nested scroll containers and transforms on the measured boxes.

## Direct the motion

The two box centres pass a line at `at` times the viewport height. The reachable scroll range limits the endpoints. Scrolling back computes the same frames in reverse. The layer exposes three numbers from 0 to 1.

| CSS variable | Frame field | Interval |
|---|---|---|
| `--wb-cross-progress` | `progress` | Whole journey |
| `--wb-cross-exit` | `exit` | First five eighths |
| `--wb-cross-enter` | `enter` | Last five eighths |

Use `paint` with or without a layer for another treatment. For instance, animate two existing decorative traces around a common point.

```js
const link = crossing(stage, {
  from: yearPoint, to: weekPoint,
  paint(frame) {
    outgoing.style.opacity = frame ? String(1 - frame.exit) : ''
    incoming.style.opacity = frame ? String(frame.enter) : ''
  }
})
```

`link.current` starts at `null`. The callback receives changes and a final `null` when the enhancement clears. Restore authored decoration on that signal. Keep layout reads, application state changes and focus management out of the callback. In React, mount once in a layout effect and return `link.dispose`.

Reduced motion, print, focus inside the pair, a narrow viewport or stage, or too little scroll distance leave the ordinary views in place. Check both endpoints, a fast reversal, Tab, a direct link into the second section and a resize at halfway. Turn off JavaScript and check that the reason for the second view is still clear.
