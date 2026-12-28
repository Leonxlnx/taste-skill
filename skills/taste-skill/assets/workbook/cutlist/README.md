# Cutlist

Use this silent editor to try one word with different cuts and timings before making a title sequence. It previews three fixed movements at 24 frames per second. It has no file import, saved projects or video export.

Link `cutlist.css`, give a host such as `<main id="edit"></main>` a height of at least 440px and mount the editor.

```js
import { mount } from './cutlist.mjs'
const dispose = mount(document.querySelector('#edit'), { word: 'SHIFT', lang: 'en' })
```

The word accepts up to ten letters or digits. Use a short word with a heavy face. Set `lang` to `de` for German, or omit it to follow the host. Customize the type and colors with `--cut-face`, `--cut-mono`, `--cut-ink`, `--cut-paper` and `--cut-accent`.

Select a scene and drag its ends. The clock reads seconds and frames. Trimming keeps at least 15 frames and closes the gap. Arrow keys move one frame on a handle, or six with Shift. Home and End reach its limits. Alt and a horizontal arrow move the scene. Space on the preview starts or pauses playback. Reset restores the cuts and order while keeping the word.

Reduced motion shows a still for each scene with the same cut times. Call `dispose()` on unmount to stop playback and remove the editor. Remounting replaces the previous editor. Cleanup can run safely more than once.
