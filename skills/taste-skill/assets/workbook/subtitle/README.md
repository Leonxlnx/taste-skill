# Subtitle

Edit contiguous captions over a short scene. Load `subtitle.css`, give the editor a height and place the scene in the first grid cell. Set contrasting colors for `--desk`, `--rail` and `--key` on the editor.

```html
<div data-wb-subtitle style="height: 32rem">
  <div id="scene" style="grid-area: 1 / 1"></div>
</div>
```

```js
import { mount } from './subtitle.mjs'

const dispose = mount(document.querySelector('[data-wb-subtitle]'), {
  cues: [{ start: 0, text: 'Ready?' }, { start: 2, text: 'Yes.' }],
  duration: 4,
  time: 1,
  styles: ['Bold', 'Italic'],
  holdForReducedMotion: true,
  onFrame(seconds, reducedMotion) {},
  onChange(cues, style) {}
})
```

Start at zero. Times round to tenths of a second. Supply at least one second in total and at least one fifth of the duration per cue. Each line allows up to 40 characters. A cue ends at the next start or the scene end. Style `.st-line` and `.st-face` by zero-based `data-face` values matching the nonempty styles list.

Both callbacks run on mount. Draw the scene in `onFrame`. With `holdForReducedMotion` enabled, viewers who prefer reduced motion see a still picture during playback. Captions and the clock continue. Pausing, ending or seeking refreshes the picture. The option defaults to false.

Select a cue or scrub to preview. Drag a cut to retime both sides. Arrow keys move a cut or playhead by 0.1 seconds. Enter finishes editing and Escape restores the prior line.

`onChange` receives an array of cues with `text`, `start` and `end`, followed by the style name. Use those cues for application storage or SRT export. Call `dispose()` to stop playback and remove controls while keeping the scene.
