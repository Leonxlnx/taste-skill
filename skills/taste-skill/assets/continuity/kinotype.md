# Turn a word into woven lettering

Use for a single short word that can carry the composition. Try a verb on a control or the title of a chapter. Each stroke is a bundle of strips with ink on both faces. A turn runs along each stroke, then the strips settle back into register. Both endpoints are complete stills.

The module draws its own capitals. Give it a plain text element with one to eight letters, A to Z. Case stays intact in the accessible text. Spaces inside a word, accents, punctuation, digits, child elements and longer text leave the original HTML alone. Keep the real spelling. Use the project's own type if the lettering must match an existing identity.

## Let the page direct the motion

```html
<h1 id="title">Gather</h1>
<input id="position" aria-label="Lettering position" type="range"
       min="0" max="1000" value="0" hidden>
```

```js
import { kinotype } from './kinotype.mjs'

const range = document.querySelector('#position')
const type = kinotype(document.querySelector('#title'), {
  ink: '#211d39',
  back: '#c23a1d',
  edge: '#64203f',
  onUpdate({ progress, active }) {
    range.hidden = !active
    range.value = String(progress * 1000)
  }
})
range.addEventListener('input', () => type?.seek(range.valueAsNumber / 1000))
```

The range is optional. A plain heading gets no listeners for input and no extra tab stop. Call `type?.play()` on a deliberate action, or drive `seek(fraction)` from your own timeline. For scroll-linked or continuous motion, keep a still when `type.state.reducedMotion` is true. Direct seeking remains available.

## Make the word itself a control

```html
<button class="turn" type="button" disabled aria-describedby="hint">Twist</button>
<p id="hint">Press to turn or pause. Drag or use the arrow keys to set the position.</p>
```

```css
.turn {
  display: block;
  width: min(100%, 45rem);
  aspect-ratio: 4;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
}
.turn[data-kinotype]:enabled { cursor: grab; touch-action: pan-y pinch-zoom; }
.turn:focus-visible { outline: 3px solid currentColor; outline-offset: 5px; }
```

```js
import { kinotype } from './kinotype.mjs'
const turn = kinotype(document.querySelector('.turn'), { fit: 'box', bands: 4 })
```

Use a dedicated `type="button"`. Enter, Space and click toggle play or pause. A drag seeks horizontally. Left and Right step by 5%, Home and End go to the ends, and Escape pauses. With reduced motion, activation switches between two stills. Turning on reduced motion stops a running pass. Forced colors show the native text.

## Sizing and playback

- The default canvas fills the width of a block and takes its natural height. Use `fit: 'box'` with a definite width and height to center the whole word inside a frame. The letter spacing and progress stay fixed on resize. Check the narrowest gap on a phone. Choose fewer strips or a shorter word if they start to merge.
- Set `bands` from 3 to 8, `duration` in milliseconds and `progress` from 0 to 1. Defaults are 5, 3800 and 0. No automatic playback. `setInks({ back: '#bd3920' })` changes one or more six-digit hex colors. Check both faces against the actual background.
- `play()` runs forward once. `reverse()` or `play(-1)` runs backward. Starting from the destination wraps to the other end. `pause()` holds the pose. `seek(t)` pauses, clamps and redraws immediately. Hidden tabs suspend the clock.
- Read `state` or use `onUpdate(state)` for progress, direction, playing, reducedMotion and active. The first call runs during setup. Use its argument there. An unsupported host or browser returns `null`.
- Call `destroy()` before unmounting or changing the word. It cancels playback, removes listeners and restores the original text nodes and disabled state.

Copy just `kinotype.mjs` next to the page and include the sibling declaration for TypeScript. It needs no fonts, packages or network assets. Use your normal module server or bundler. Run `node test-kinotype.mjs` to check the alphabet, spacing and playback.
