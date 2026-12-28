# Live result

Keep one editable sample in the page. Pick a change whose effect is easy to see, then show what a second decision makes possible. The visitor can take over at any point.

For example, show four concert tickets on a print sheet. Close the gap to fit six. Turn the remaining tickets to fit eight. Let the visitor edit the gap or orientation and print their own sheet.

## Add it to an existing view

Copy [live-result.mjs](./live-result.mjs) and, for TypeScript, [live-result.d.mts](./live-result.d.mts). The helper needs no CSS or framework. Render the first state yourself. Connect `show` to a local preview setter. Keep it separate from effects that submit, save, send analytics or move focus.

```js
import { liveResult } from './live-result.mjs'

const before = { gap: 12, turn: false }
drawPreview(before)
const run = liveResult(editor, {
  before,
  change: { gap: 3, turn: false },
  result: { gap: 3, turn: true },
  show: drawPreview
})
replayButton.addEventListener('click', () => run.replay())
// Call run.dispose() when removing this view.
```

With React 19, keep the snapshots outside the component, start with `useState(before)` and pass the setter as `show`. Attach once in an effect and return `() => run.dispose()`.

## What happens

- The first change waits 960 ms. The result follows 1340 ms later. Adjust `readMs` and `inspectMs` to match how much there is to read.
- The clock runs while at least 45% of the editor intersects the viewport and the document is visible. Use a compact root that includes the controls. A box too tall to reach that threshold stays still.
- Focus, a press, a key, text input or a drag inside the editor ends automatic changes, even before reveal. The helper leaves the current state in place. Call `run.stop()` for shortcuts or controls outside the editor.
- `run.reset()` restores the first state. Only an explicit `run.replay()` restarts. A reduced motion preference or missing browser support leaves the sample editable without autoplay. Offer Reset when motion is reduced.
- Use this for a fresh local example. Mounting a new controller starts a new visit. The helper cannot enforce what your own renderer does or cancel separate animations it starts.

Tab into the sample during the first change. Check that the demonstration stops on that exact state. Edit a value and confirm the second step never overwrites it.
