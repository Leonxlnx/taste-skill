# Request waterfall

Show how two concurrent prerequisites affect elapsed time on one fixed scale. Load `waterfall.css` and pass an empty element as `root`. The chart uses the timings you supply.

```js
import { mount } from './waterfall.mjs'

const dispose = mount(root, {
  title: 'Build document',
  setup: [['Authenticate', 72]],
  input: ['Read invoice', 248],
  source: ['Load font', 728, 24],
  finish: [['Render PDF', 232], ['Send response', 104]],
  group: 'Font source',
  choices: ['Remote font', 'Bundled font']
})
```

`setup` and `finish` run in order. Include at least one finishing stage. Each pair holds a name and a positive integer duration in milliseconds. After setup, `input` and `source` start together. Supply the source name, original duration and faster duration. The original must exceed the faster duration and be at least as long as the input.

Here loading the font 704 ms earlier saves 480 ms overall because rendering waits for both inputs. Use `optimized: true` to start with the faster source. Supply two choice labels in original and faster order.

`describe({ ready, start, wait, earlier, saved, total })` returns plain text on mount and after each transition. In milliseconds, `ready` marks input completion, `start` marks the first finishing stage, `wait` is the delay between them, `earlier` is the source reduction, `saved` is the overall reduction and `total` is elapsed time.

Localize the labels, summary, `locale`, `waitText` and `savedText` together. Set `--wf-accent` and `--wf-surface` on the host. Call `dispose()` on removal.
