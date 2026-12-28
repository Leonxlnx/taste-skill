# Session replay

Inspect a recording by time or event and share an exact moment. Supply the recording and render its frames in the app. The controls do not capture sessions or decode video. Mask sensitive data before rendering.

Load `replay.css`. Leave the event list and timeline bars empty. The range input sits over the bars.

```html
<div data-wb-replay>
  <div data-screen></div>
  <ol data-events></ol>
  <div data-controls>
    <button type="button" data-play aria-label="Play"></button>
    <div data-track>
      <div data-bars aria-hidden="true"></div>
      <input type="range" data-seek aria-label="Playback position">
    </div>
    <span data-time></span>
  </div>
  <button type="button" data-share aria-controls="replay-link">Share</button>
  <div data-panel id="replay-link" hidden>
    <input data-link readonly aria-label="Link to this moment">
    <button type="button" data-copy>Copy link</button>
  </div>
</div>
```

```js
import { mount } from './replay.mjs'
const root = document.querySelector('[data-wb-replay]')
const display = root.querySelector('[data-screen]')
const events = [
  { at: 0, label: 'Opened' },
  { at: 2, label: 'Rejected', result: 'failed' },
  { at: 5, label: 'Joined', result: 'passed' }
]
const dispose = mount(root, {
  duration: 7, start: 2, events,
  frame(seconds, eventIndex, reducedMotion) {
    const label = events[eventIndex].label
    if (display.textContent !== label) display.textContent = label
  }
})
```

Use increasing event times in seconds to two decimal places. Begin at zero and end before the duration. Replace the screen text with your own rendering from absolute time so backward seeks work. Skip interpolated movement under reduced motion. Set `--replay-accent`, `--replay-pass` and `--replay-fail` to style the timeline.

Arrows step a tenth of a second or a full second with Shift. Sharing creates a fragment like `#t=2.00` that overrides `start`. Use one replay per page without hash routing. Recipients need access to the page. Call `dispose()` on unmount to stop playback and clear the list and bars.
