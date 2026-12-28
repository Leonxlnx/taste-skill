# Procession

Use this for one evening of short sets. A visitor turns through prints, adds shows, then opens My night to check the running order. Changes remain a draft across views. Save night commits the draft for this mount. Cancel changes or Escape in My night restores the previous save. There is no storage or tracking.

Load `procession.css` and provide an empty `<div id="lineup"></div>`.

```js
import { mount } from './procession.mjs'

let savedShows = ['mint']
const dispose = mount(document.querySelector('#lineup'), {
  festival: 'Heatwave',
  date: 'Saturday 20 July',
  shows: [
    { id: 'mara', lines: ['Mara', 'Vale'], time: '20:30', stage: 'Hall',
      paper: '#fff3d4', ink: '#231929' },
    { id: 'mint', lines: ['Mint', 'Field'], time: '19:00', stage: 'Yard',
      paper: '#173823', ink: '#f4ffe4' }
  ],
  startAt: 'mara',
  initial: savedShows,
  onSave(ids) { savedShows = ids }
})
```

Return `dispose` from the effect or call it on unmount. Mounting again on the same container replaces the first instance. The optional callback receives IDs sorted by start time.

Supply a nonempty array of shows in browsing order. Each needs a unique string `id`, a pair of short artist name `lines`, a zero-padded 24-hour `time`, a short `stage`, and contrasting CSS colors `paper` and `ink`. `startAt` chooses the first visible print. `initial` sets the saved show IDs.

Swipe, press the arrow keys or choose a side print to turn. Tap the center print to toggle it. Each print in My night removes that set. Use a timetable for overlapping acts or sets spanning midnight.
