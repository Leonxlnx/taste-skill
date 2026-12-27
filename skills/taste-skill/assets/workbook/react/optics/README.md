# Optics

Optics makes a light print from curved crystal facets. Drag anywhere on the artwork or tap to move the light. The focused print also accepts the arrow keys, Shift for larger steps, Enter to center and Space to play or pause.

Copy this folder into a React 19 project with CSS imports. Give the component a sized parent. The included example fills the viewport.

```tsx
import { Optics } from "./optics/Optics"

<section style={{ width: "100%", height: "min(85dvh, 840px)" }}>
  <Optics initialFocus={72} initialDispersion={64} exportSize={3840} />
</section>
```

Both settings take values from 0 to 100. Playback starts paused. Use `autoPlay` to start on view when the visitor allows motion. The component also accepts `className` and `style`. Instrument and InkPress are optional host fonts.

Save print pauses motion and renders an interface-free PNG locally at the current aspect ratio. The long edge is configurable from 1024 to 4096 pixels. Downloads require browser permission. The software renderer uses a 2D canvas and lowers preview resolution during movement. It models projected light artistically, so it is unsuitable for optical measurements.
