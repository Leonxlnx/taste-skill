# A paper wing with two pins

Put `hinge.mjs` beside your module. Give the canvas a stable CSS size before mounting. Keep a visible native button for keyboard and assistive use.

```html
<canvas id="wing" width="320" height="240" role="img"
  aria-label="Two paper feathers joined at a brass pin"
  style="display:block;width:100%;aspect-ratio:4/3;touch-action:pan-y pinch-zoom"></canvas>
<button id="fold" type="button" aria-controls="wing" aria-pressed="false">Fold wing</button>
<script type="module">
  import { mount } from './hinge.mjs'
  function pivot(c, x, y, angle) {
    c.translate(x, y)
    c.rotate(angle)
    c.translate(-x, -y)
  }
  const shoulder = (c, t) => pivot(c, 56, 90, .48 * t)
  const stage = mount(document.querySelector('#wing'), {
    width: 320, height: 240,
    parts: [
      {
        box: [142, 30, 154, 82], lift: 2,
        paint(c) {
          c.fillStyle = '#224e48'
          c.fill(new Path2D('M146 78 Q212 42 292 34 Q224 106 156 105 Z'))
        },
        pose(c, t) {
          shoulder(c, t)
          pivot(c, 160, 90, .58 * t)
        }
      },
      {
        box: [36, 54, 144, 78], lift: 3,
        paint(c) {
          c.fillStyle = '#b83b1c'
          c.fill(new Path2D('M40 88 Q80 56 172 70 L174 108 Q70 128 40 88 Z'))
          c.fillStyle = '#ffc966'
          for (const x of [56, 160]) {
            c.beginPath()
            c.arc(x, 90, 5, 0, Math.PI * 2)
            c.fill()
          }
        },
        pose: shoulder
      }
    ]
  }, { button: document.querySelector('#fold') })
  // In a component, return () => stage.destroy() from its mount hook.
</script>
```

## Prepare the cuts

1. Make a separate transparent cutout for each solid piece. For scanned art, remove the background, repair the area behind each moving piece and extend hidden ends under the joint. Decode the images before mounting. Draw each at its original proportions in `paint`. Keep the grain and printed marks on that same piece.
2. Pick the pin centers in one coordinate system. Rotate both pieces around the shoulder, then rotate just the tip around the wrist. Leave enough overlap to cover the seam through the turn. Keep the lengths fixed.
3. Give each piece a local `box` of `[x, y, width, height]` including its stroke. Negative origins work. Paint is clipped to this box. The stage adds room for the shadow from `lift`. Set `grain` from 0 to 1. Check both stops, the midpoint and the small spring overshoot for cut edges at the canvas boundary.
4. Put background art first in `parts`. Place foreground art, pin heads or a cover strip last. Omit `pose` for fixed art. To pass a piece behind a fixed opening, call `c.clip(path)` before its rotations in `pose`. Clip after the rotations for a mask that travels with the piece. Balance any extra `save()` and `restore()` calls.

## Controls and limits

Tap the canvas or drag horizontally. Set `grip` to move that interaction to another element. The button also works as the grip. A button with `aria-pressed` gets its state updated automatically. For a changing action label, omit that attribute and set the label in `onChange(folded)`, called initially and on each destination change. Reduced motion uses instant changes and disables dragging.

Call `stage.fold(true)`, `stage.fold(false)` or `stage.toggle()`. Read `stage.progress` for the current spring position and `stage.texture` for a repeatable paper tile. Call `stage.destroy()` on unmount. Offscreen or hidden stages settle without drawing and repaint on return.

Mounted width is capped at twice CSS width and 1,480 pixels. Large designs scale down to keep each canvas edge within 4,096 pixels and the output, pieces and temporary shadow copy within 12 million pixels combined. For a still, call `const draw = render(canvas, design, createCanvas, width)`, then `draw(0.5)` and `draw.destroy()`. The factory must return a fresh canvas at the two pixel dimensions it receives.
