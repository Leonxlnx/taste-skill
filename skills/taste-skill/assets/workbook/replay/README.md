# Session replay

Use this control to inspect a local recording with timed events, compare a failed step with a successful retry and share a precise point. The demo reconstructs a synthetic invite flow. It does not record visitors or decode video. Mask sensitive data before rendering any real session.

Load `replay.css`. Copy the element with `data-wb-replay` from `demo.html`, keeping its control attributes and empty event list and timeline. Replace the recorded screen and page styling. The component inherits typography and supports `--replay-accent`, `--replay-pass` and `--replay-fail`.

```js
import { mount } from './replay.mjs'

const dispose = mount(root, {
  duration: 7,
  start: 2,
  events: [
    { at: 0, label: 'Opened' },
    { at: 2, label: 'Rejected', result: 'failed' },
    { at: 5, label: 'Joined', result: 'passed' }
  ],
  frame(seconds, eventIndex, reducedMotion) {
    renderRecording(seconds, eventIndex, reducedMotion)
  }
})
```

Supply increasing times in seconds to two decimal places. Begin at zero and end before the duration. Draw each frame from its absolute time so reversing works. Skip interpolated movement under reduced motion.

Arrow keys step a tenth of a second. Shift with an arrow steps a second. Sharing uses the page fragment `#t=2.00`, so use one replay per page without hash routing. Recipients need access to that page.

Call `dispose()` on removal or return it from a React effect. Repeated cleanup is safe.
