# Procession

Use this for one evening of short sets. A visitor turns through prints, adds shows, then opens My night to check the running order. Changes remain a draft across views. Save night commits the draft for this mount. Cancel changes or Escape in My night restores the previous save. There is no storage or tracking.

Load `procession.css`, provide an empty container and call the module from a script or an effect.

```js
import { mount } from './procession.mjs'

const dispose = mount(container, {
  festival: 'Heatwave',
  date: 'Saturday 20 July',
  shows,
  startAt: 'mara',
  initial: ['mint'],
  onSave(ids) { updatePlan(ids) }
})
```

Return `dispose` from the effect or call it on unmount. Mounting again on the same container replaces the first instance. The optional callback receives IDs sorted by start time.

Supply a nonempty array of shows in browsing order. Each needs a unique string `id`, a pair of short artist name `lines`, a zero-padded 24-hour `time`, a short `stage`, and contrasting CSS colors `paper` and `ink`. The demo uses a heavy sans serif and six artists.

Swipe, press the arrow keys or choose a side print to turn. Tap the center print to toggle it. Each print in My night removes that set. Use a timetable for overlapping acts or sets spanning midnight.
