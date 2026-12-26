# Squall Line

Cut captions against a short, continuous scene. Select a cue or scrub to preview it. Drag the boundary between two cues to change both timings while keeping the selected side in view. Arrow keys move the playhead or a boundary by a tenth of a second. Edit directly on the picture. Enter commits the change and Escape restores the previous line.

Load `subtitle.css`. Give the editor a height and place your scene in its first grid cell.

```html
<div data-wb-subtitle>
  <div style="grid-area:1/1" id="scene"></div>
</div>
```

Set `--desk`, `--rail` and `--key` on the editor. Style the numbered `data-face` attributes on `.st-line` and `.st-face`.

```js
import { mount } from './subtitle.mjs'

const dispose = mount(document.querySelector('[data-wb-subtitle]'), {
  cues: [{start: 0, text: 'Ready?'}, {start: 2, text: 'Aye.'}],
  duration: 4,
  time: 1,
  styles: ['Bold', 'Italic'],
  holdForReducedMotion: true,
  onFrame(seconds, reducedMotion) {},
  onChange(cues, style) {}
})
```

Both callbacks run on mount. Changes include text, start and end for each cue. Return `dispose` from a React effect or call it on removal. Repeated cleanup is safe.

Start at zero. Times round to tenths of a second. Allow at least one second total, a fifth of the duration per cue and up to 40 characters per line. Use a longer timeline editor for gaps or overlapping speech.

The demo sets `holdForReducedMotion` to keep the picture still during playback when the viewer prefers reduced motion. The clock and captions continue. Pausing, reaching the end, scrubbing or selecting a cue shows the frame at that time. By default, `onFrame` receives every playback update.

SRT downloads include words and timings. Type styles stay in the local preview.
