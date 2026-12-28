# Inspect a recorded run

Use Chronicle for a small, completed run where overlap, retries or an elapsed time target matter. Give it one to eight real tasks on the same clock. Keep the existing task table visible with names, exact times, recorded outcomes and dependencies. For a longer run, choose a meaningful subset explicitly or keep the table by itself. The module reads no files, fetches nothing and supplies no sample data.

Give the host a definite width. It gets one square canvas. Put a short instruction beside it and keep the host's play button, deadline control and task rows accessible at every width. In this example each task button has a `data-task` ID and a `data-state` span. The deadline is a labeled range input with a minimum of zero.

```css
#face { width: min(100%, 42rem); aspect-ratio: 1; }
#face canvas:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
```

```js
import { createChronicle, statusAt } from './chronicle.mjs'

const play = document.querySelector('#play')
const deadline = document.querySelector('#deadline')
const buttons = document.querySelectorAll('button[data-task]')
const dial = createChronicle(document.querySelector('#face'), {
  items: recordedTasks,
  label: 'Run position',
  onChange({ trace, time, selected, budget, playing }) {
    play.textContent = playing ? 'Pause' : 'Play'
    deadline.max = trace.limit
    deadline.step = 'any'
    deadline.value = budget
    deadline.setAttribute('aria-valuetext', budget + ' ms')
    for (const button of buttons) {
      const row = trace.rows.find(r => r.id === button.dataset.task)
      if (!row) continue
      button.setAttribute('aria-pressed', String(row.id === selected))
      button.querySelector('[data-state]').textContent = statusAt(row, time)
    }
  }
})
for (const el of [play, deadline, ...buttons]) el.disabled = !dial
if (dial) {
  play.onclick = () => dial.state.playing ? dial.pause() : dial.play()
  deadline.oninput = () => dial.setBudget(deadline.valueAsNumber)
  for (const button of buttons) button.onclick = () => dial.select(button.dataset.task, true)
}
```

- A task needs a unique string `id`, finite millisecond `start` and `end`, and `status` of `ok`, `failed` or `cancelled`. Optional `name` defaults to the ID. Use `dependency` for one ID or an array of IDs. A zero-length task gets a pin. The whole run must span positive time.
- `compileTrace(items)` validates IDs, references, cycles and intervals. It returns a frozen trace with elapsed `rows`, sorted unique `events`, the absolute `origin`, elapsed `duration` and scale `limit`. Dependencies may overlap. `statusAt(row, time)` changes from waiting to running at the start and to the recorded outcome at the end.
- Read clockwise from the lower left. Tracks follow input order from the outside in. Brass shows success, a red cross shows failure and a silver dash marks cancellation. The hand shows replay time. The rim compares the deadline with the recorded finish. Override `colors` with six-digit hex values for `ok`, `failed`, `cancelled` or `budget`.
- Tap an insert to select it, drag the face to seek or drag the rim to set a deadline. Arrow keys visit events. Home and End reach the limits. Hold Shift with those keys to adjust the deadline. Space plays or pauses. Keys 1–8 jump to task finishes and Escape clears selection.
- `time` and `budget` are elapsed milliseconds. They default to zero and the run duration. `seek(ms)` pauses and clamps to the run. `setBudget(ms)` clamps to the scale. `setRate(rate)` accepts 0.25, 0.5, 1, 2 or 4. `step(-1)` and `step(1)` visit adjacent events. `select(id, true)` seeks to the finish. Omit the second argument to preserve playback.
- `onChange` runs once before mount returns. Show invalid data errors beside the source records. A missing host or 2D context returns null. `setItems(correctedTasks)` validates before replacing the run, resets the cursor, selection and deadline, and preserves speed. Update the host rows for any changed IDs.
- Playback begins paused. It freezes offscreen and in hidden tabs. Reduced motion removes spring overshoot and caps regular playback at five updates per second. The canvas rounds the register for display. Keep precise values in the table. Call `destroy()` and detach the host controls on unmount.
