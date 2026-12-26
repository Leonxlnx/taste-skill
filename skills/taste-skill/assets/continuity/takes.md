# Compare sound takes on one timeline

Copy `takes.mjs` and, for TypeScript, `takes.d.mts` beside it. Use this for a short animation with a few synchronized mixes. Every take plays in memory at once. For long recordings or streaming, use a media element.

Supply a positive duration in seconds. Return an object of named `AudioBuffer` values from `makeTakes`, directly or through a promise. Match each length to the duration within one sample. Align the cues and balance levels before returning the buffers. The selected take plays at unity gain. Switching mixes crossfades over 40 ms.

Use a Play button, a labeled Sound checkbox, a labeled range input and a fieldset of named radio buttons. The example expects those elements, a `role="status"` notice, two buffer factories and a render function from your page.

```js
import { TakeTransport } from './takes.mjs'

const player = new TakeTransport({
  duration: 8,
  take: 'room',
  makeTakes: ctx => ({ room: roomBuffer(ctx), close: closeBuffer(ctx) }),
  onFrame({ time, playing, take }) {
    render(time, take)
    position.value = String(time)
    position.setAttribute('aria-valuetext', time.toFixed(1) + ' seconds')
    play.textContent = playing ? 'Pause' : time >= player.duration ? 'Replay' : 'Play'
  }
})

Object.assign(position, { min: '0', max: String(player.duration), step: '0.1' })
sound.checked = false
player.draw()
play.onclick = () => player.playing ? player.pause() : player.play()
position.oninput = () => player.seek(position.valueAsNumber)
for (const radio of radios) {
  radio.checked = radio.value === player.take
  radio.onchange = () => player.select(radio.value)
}
sound.onchange = async () => {
  notice.textContent = ''
  try {
    await player.setSound(sound.checked)
  } catch {
    sound.checked = false
    notice.textContent = 'Sound unavailable. Try again or play silently.'
  }
}
```

Draw from absolute `time` on each frame. `seek` clamps finite seconds and preserves pause. Seeking to the end stops playback. `play` there restarts at zero. `stop` rewinds. For quiet dragging, pause on pointer down and resume only if previously playing. Handle pointer cancellation too. Keep native keyboard controls, visible focus and a text description of important sound cues.

Call `setSound(true)` directly from a user gesture. It enables sound without starting playback. `audible` reports that setting even while paused. Muting keeps time moving and cancels pending activation. A running factory may finish later and its result is ignored. Handle rejected loads and invalid take names. Names are checked against the buffers once available.

Wait for Play before moving, especially with reduced motion. Pause when hidden. Remove your listeners and call `await player.dispose()` at teardown.  Listen in a browser to check levels and timing on real hardware.
