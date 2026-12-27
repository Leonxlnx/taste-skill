# Foundry

Edit one petal of a radial icon and inspect the same curve as a flat vector, a polished relief or an impression in paper. The starting iris is a local parametric design. A host app can supply the parameters from its own icon generator. The example runs offline and makes no model or network calls.

## Use

Keep `Foundry.tsx` and `foundry.css` together in a React 19 project with TypeScript and CSS imports enabled. Render the default export of `Example.tsx` or drop in `<Foundry />`. The scene fills its container horizontally and uses one small viewport height, with a 530px minimum. To embed it in an existing page, pass a `className` and set the height on that class. The controls adapt to the width of the scene.

To keep a later preview in sync, store the design in the parent and pass it to both components.

```tsx
"use client"

import { useState } from "react"
import { Foundry, FoundryMark, initialFoundryDesign } from "./Foundry"

export default function IconPage() {
  const [design, setDesign] = useState(initialFoundryDesign)
  return (
    <>
      <Foundry value={design} onChange={setDesign} />
      <section aria-label="App icon preview">
        <FoundryMark value={design} label="Your iris icon" />
      </section>
    </>
  )
}
```

`FoundryDesign` is a serializable object with these fields.

| Field | Accepted values | Effect |
| --- | --- | --- |
| `petals` | Integers from 3 to 9 | Repeats the edited curve around the centre and adjusts its width. |
| `curl` | 0 to 1 | Sweeps the outer tip around the central opening. |
| `depth` | 0 to 1 | Sets the relief height or the depth of the paper impression, from shallow to deep. |
| `finish` | `iris`, `jade`, `berry`, `silver` | Sets the vector pigment, coating and faint tint of the imprint. |

`value` and `onChange` control the artwork. Every edit sends the complete next design. `view` and `onViewChange` independently control the presentation with `"vector"`, `"relief"` or `"imprint"`. Omit either pair to let the component keep that state. Camera angles stay local. `FoundryMark` renders the current flat icon as inline SVG. `foundrySVG(design)` returns a standalone SVG string.

## Interactions

- Drag the point around the dotted arc or select a position on the arc. Tab to the point and use the arrow keys for one-percent steps. Shift with an arrow or Page Up and Page Down changes ten percent. Home and End reach the limits.
- In 3D, drag the icon to tilt it or use its arrow keys. Click or press Enter to alternate between looking down and the starting angle. Home restores the starting angle and End looks straight down. A horizontal swipe pivots the icon while vertical swipes scroll the page.
- Escape during a captured drag restores its starting value. Pointer cancellation releases the gesture. Reset restores the original artwork, angle and 3D view.
- The slider adjusts depth in 3D and Imprint. In Vector it provides a second way to control curl. The finish swatches and petal count apply to all three views.
- Download saves a 512-unit SVG in Vector or a transparent 2048px square PNG in 3D and Imprint. Guides stay out of the exported artwork.

## Rendering

Each blade maps a disk into a curved sector. The SVG uses cubic segments with analytic tangents. The relief samples the same mapping on rings across the crown, bevel and sidewall. An orthographic projector maps the editing point onto the upper rim and inverts pointer positions in that plane. The camera stays above the base. The paper view looks straight down a recessed profile.

A Canvas 2D software rasterizer culls back faces, clips scan bounds and resolves overlaps with a depth buffer. Surface normals sample a fixed studio light table. Two blurred casts approximate contact and directional shadow. The proof is a visual approximation of material and light. Its depth values are relative design parameters.

Dragging and view changes use a smaller render target. At rest the component draws a detailed frame and stops. Reduced motion skips the animated camera transitions. The scene uses modern browser APIs including Pointer Events, ResizeObserver, Path2D and CSS container queries. WebGL, external assets and third-party rendering libraries are unnecessary.

## Carry the drawing into a size check

Render `WithResult` from `Example.tsx` to try the same design as a browser icon. The enlarged proof and actual-size copy use the exact same pixels. Change the curl and check both copies. Tilting or changing relief depth leaves both flat images unchanged.

For your own preview, call `foundryPixels(design, size)` in a browser effect or event handler. It returns square RGBA `ImageData`. Sizes are integers from 1 to 2048. For high-density displays select the target file size explicitly. The function samples the vector path at that size, independent of screen density.
