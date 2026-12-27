# Stress a different word

Read “You cut my scene.” Stress **cut** and the speaker expected a smaller edit. Stress **my** and the speaker resents a co-star’s long solo. The actor can try both readings without changing a word.

Use this when each part of a short line deserves a different explanation. For a museum caption, pressing a place, a craft or a year could reveal the corresponding archive note. Write each note before adding movement. Keep the whole statement visible.

## In plain HTML

Serve the files over HTTP. The reusable part needs only `emphasis.mjs`, `emphasis.css` and, for TypeScript, `emphasis.d.mts`. It inherits the page’s typeface.

```html
<link rel="stylesheet" href="./emphasis.css">
<div data-emphasis id="line" aria-label="Choose a word to stress in You stayed.">
  <div data-emphasis-line>
    <button type="button" data-emphasis-word>You</button>
    <button type="button" data-emphasis-word aria-checked="true">stayed.</button>
  </div>
</div>
<p id="thought" role="status">I thought you’d already left.</p>
<script type="module">
  import { emphasis } from './emphasis.mjs'
  const notes = ['Everyone else went home.', 'I thought you’d already left.']
  const line = emphasis(document.querySelector('#line'), {
    onChange(index) {
      document.querySelector('#thought').textContent = notes[index]
    },
  })
</script>
```

- Tab enters at the checked word. Arrows move through the line. Home and End go to its bounds. A tap, a click or focus also selects a word. Start a drag on any word. Escape or touch cancellation restores the previous reading.
- Set `index` to override the initial checked word. Read `line.index` or call `line.select(1, { focus: true, immediate: true })`. Indices start at zero. Both flags default to false. The callback runs when the choice changes, including during a drag.
- Set `--emphasis-size` and `--emphasis-space` on the group. Each button exposes `--emphasis` from zero to one. Use it to change weight, optical size or spacing.
- Keep each row short. Width fitting shrinks the entire row when needed. Test the longest choice on a phone. Keep the group unpadded and put page spacing on its parent. After changing inherited styles or text, call `line.refresh()`. Remount after replacing buttons or rows. Call `line.destroy()` on removal.

## Limits

This treatment suits a few intact phrases in horizontal reading order. It needs JavaScript, Pointer Events, ResizeObserver and CSS container units. It leaves kerning and shaping to the browser. Check other scripts and line breaks with the actual face. A static font can give size and spacing changes with fewer weights. The exercise supplies written interpretations only. It never uses the microphone or plays audio.

Reduced motion switches directly, including while dragging. Forced colours add an underline and remove the decorative loop. Pinch zoom stays available. A drag belongs to the word it starts on, so leave adjacent space for page scrolling.
