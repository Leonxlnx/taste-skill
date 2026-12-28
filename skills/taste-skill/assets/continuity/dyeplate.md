# Cast light through glass

Use a lens where a real change in light belongs in the work. Pick the reflected color from a material in the brief, the shadow from the ink and the light from the paper. Keep it off small text. A photo, an existing brand illustration or a product screen can already be the whole composition.

Give the canvas a definite CSS size on both axes. It paints one composition, pauses offscreen and follows a horizontal drag or the arrow keys. Use a single canvas. The drawing buffer is capped near 1.9 million pixels.

```html
<canvas id="sample" aria-label="Angle of the glass"></canvas>
<button id="save" type="button" disabled>Save background</button>
```

```css
#sample { display: block; width: 100%; height: clamp(20rem, 75svh, 52rem); }
#sample:focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }
```

```js
import { dyeplate } from './dyeplate.mjs'
const canvas = document.querySelector('#sample')
const plate = dyeplate(canvas, {
  paper: '#fff9ee', dye: '#007668', depth: '#152340', fire: '#e6bc50',
  quiet: .38, aperture: .83, grain: .06
})
const save = document.querySelector('#save')
save.disabled = !plate
save.onclick = () => {
  plate?.finish()
  canvas.toBlob(file => {
    if (!file) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = 'light.png'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  })
}
```

For decoration set `interactive: false`, give the canvas `aria-hidden="true"` and leave it out of hit testing. Keep a plain background underneath. For static projects use just the exported picture. Keep live copy and controls outside the canvas.

- Call `plate?.set({ turn: .5 })` to move the light. The range is −1 to 1. Home and End reach the limits. The zero key returns to center. Read `plate.turn` for the target. Reduced motion skips the glide.
- `side` reserves the left, right, top or bottom. Its default `auto` switches from left to top as the frame narrows. `quiet` is the fraction reserved, up to .8. `grain: 0` keeps the paper color exact. Measure contrast at both endpoints.
- Override the lens center with `x` and `y` as fractions of the frame. Use `angle` in degrees. Reset any of these with `null`. `scale` runs from .1 to 3, `aperture` from .44 to 1.22, `intensity` from 0 to 1.
- `finish()` draws the target pose synchronously. Call `destroy()` when leaving the view. Check for a null result before showing controls.
