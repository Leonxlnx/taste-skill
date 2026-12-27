# Pivot

Fit a folding desk lamp under an adjustable shelf. The lamp, material finishes, worktop and cast shadows are drawn locally with Canvas 2D. No network calls, fonts, image files or runtime dependencies beyond React are needed.

## Integration

Use the default export of `Example.tsx` for a full-window view. For an embedded view, keep `Pivot.tsx` and `pivot.css` together in a React 19 project with TypeScript and CSS imports enabled.

```tsx
"use client"

import { useState } from "react"
import { Pivot, measurePivot } from "./Pivot"

export default function LampPreview() {
  const [selection, setSelection] = useState(() => measurePivot({ shelf: 410 }))
  return <Pivot initial={selection} onChange={setSelection} />
}
```

`initial` seeds the pose on mount. `onChange(result: PivotResult)` returns the settings and measured height, signed clearance and fit after a drag ends, a control changes or a preset settles. The host owns the final selection and any persistence. Pass a `className` to size the scene. The default height is one small viewport with a 600 px minimum. Shorter screens can scroll in the example.

## Model

| Field | Units or choices | Initial |
| --- | --- | --- |
| `shoulder` | 87–148° above the positive horizontal | 117° |
| `forearm` | −8–30° above the positive horizontal | 18° |
| `shelf` | 200–470 mm from desktop to shelf underside, in 5 mm steps | 430 mm |
| `finish` | Ember, Bone, Moss or Graphite | Moss |
| `lit` | Boolean | true |

Two links of 251 and 298 mm turn about a base pivot 43 mm above the desk. A passive mount keeps the reflector level. The solver searches the reachable wrist arc at each shoulder angle and refines the nearest pose. On phones the camera follows part of the travel. The inverse projection includes that same shift.

`measurePivot(settings)` rounds the higher of the elbow and wrist housings up to the next whole millimetre. Their radii are 19 and 14 mm. Clearance equals shelf height minus lamp height. A nonnegative clearance sets `fits` to true. This is a sample geometric model of an invented product. It assumes the shelf covers the entire mechanism and ignores thermal clearance, tolerances, stability and cable routing. It provides no real-world fit or safety guarantee.

## Input checks

1. Drag the shade and then the elbow. Tap an empty part of the wall to aim the light without dragging.
2. Lower the shelf until the fit message changes. Select **Fold down**, then **Unfold** and verify that the previous pose returns.
3. Use Tab to reach the shelf, elbow and upper arm. Arrows step by 5 mm or 1°. Shift with an arrow or Page Up and Page Down take five steps. Home and End reach the limits.
4. Change finish and switch off the light using the power control or the button on the foot. Confirm the glow disappears and the dimensions stay fixed.
5. Test at widths of 320, 390 and 1440 px. Reduced motion makes click-to-aim and fold changes immediate. Only active moves request animation frames.

## Design reading

[Pierre Charpin’s account of developing a task lamp](https://www.pierrecharpin.com/works/pc-lamp) informed the use of one finish across different components. [Knoll’s discussion of adjustable light](https://www.knoll.com/design-plan/product/copeland-light) informed the relationship between the hinges and the pool of light. The [W3C dragging guidance](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [slider keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) informed the alternative inputs. The geometry, rendering and code were created for this scene.
