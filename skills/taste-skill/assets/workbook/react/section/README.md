# Section

An interactive architectural section through a fictional printworks. The hall, bindery, roof trusses, machinery, furniture and figures are built in metres. A software depth buffer cuts the geometry, closes exposed faces in blue and recalculates light and shadows. The drawing runs locally on Canvas 2D with React 19.

## Reuse

Import the named component. It imports its own scoped CSS. The host can supply Instrument Sans as `Instrument`. The component falls back to system sans type.

```tsx
import { Section } from './section/Section'

export function Project() {
  return (
    <Section
      title="Section"
      initialDepth={4.4}
      initialView="axonometric"
      tourDuration={19}
      onDepthChange={metres => console.log(metres)}
    />
  )
}
```

The default height is one small viewport. Set `--section-height` on a wrapper to size an embed. Pass `className` for local styling and `description` for different instructions. Both title and description accept React content. The initial values are read on mount. Depth is clamped to 0–13.6 metres. The other view is `elevation`.

## Replace the printworks

Supply a synchronous `buildModel` callback and describe your drawing for screen readers with `modelDescription`. This example replaces all geometry, including the forecourt, with a glazed reading room. The same cut, lighting, tour and projection controls work on its walls and furnishings.

```tsx
'use client'

import { Section, type SectionModelBuilder } from './section/Section'

const readingRoom: SectionModelBuilder = ({
  box, beam, post, pane, group, table, chair, visitor,
}) => {
  // Floor, west and rear walls, roof, then east glazing.
  box(7.5, 0, -0.36, 28.5, 14.4, 0)
  box(7.5, 0, 0, 7.8, 14.4, 5.2)
  box(7.8, 14.1, 0, 28.5, 14.4, 5.2)
  box(7.5, 0, 5.2, 28.5, 14.4, 5.46)
  pane([28.4, 0, 0], [28.4, 14.1, 0], [28.4, 14.1, 5.2], [28.4, 0, 5.2])
  for (const y of [0.1, 3.6, 7.1, 10.6, 14.1]) {
    post(28.4, y, 0, 5.2, 0.16, 72)
    post(18, y, 0, 5, 0.18, 180)
    beam([7.8, y, 5], [28.4, y, 5], 0.18, 0.4, 204)
  }
  group('contents', () => {
    for (const y of [2, 6, 10]) {
      for (const x of [10, 20]) {
        table(x, y, 0, 5.4, 1.3, 0.76)
        for (const dx of [0.9, 2.7, 4.5]) {
          chair(x + dx, y - 0.28, 0, -1, -240)
          chair(x + dx, y + 1.58, 0, 1, 108)
        }
      }
    }
    visitor(16.6, 8.3, 0, 1.4, 0.2, 106)
  })
  group('site', () => {
    box(15, -0.65, -0.36, 21, 0, -0.18, 218)
    visitor(14, -0.4, -0.36, 0.1, 0.24, 76)
  })
}

export function Library() {
  return (
    <Section
      title="Library"
      buildModel={readingRoom}
      modelDescription="A glazed reading room with six long tables. A central row of columns supports five transverse beams."
    />
  )
}
```

Keep the builder at module scope or memoize it with `useCallback`. Changing its identity rebuilds the scene while preserving the current depth and projection. Omit it to restore the printworks.

### Coordinates and limits

- Each `SectionPoint` is `[x, y, z]` in metres. X runs right, Y runs from the front towards the rear, and Z points up. The finished floor is 0 and exterior grade is −0.36. The plane removes geometry with Y below the current depth.
- The camera, guide, shadow map and tour have fixed dimensions. For a reliable fit, keep the main building within X 7.5–28.5, Y 0–14.4 and Z −0.36–7.25. Roofs east of X 14.5 may rise to 9.65. The low west wing can extend to X 0 within Y 1.9–11.6 and Z −0.36–4.3. The last 0.8 m of the main building stays behind the cut. There is no automatic scaling.
- `box` takes the coordinates of two opposite corners. `beam` and `pipe` connect two points. `post` takes the absolute top Z. `pane` takes four coplanar corners in perimeter order. Glass uses one visible layer. `loft` joins two matching convex rings in the same order. Keep rings and pipe segments between 3 and 40 vertices and split concave shapes into convex pieces.
- Positive tones from 1 to 255 run from dark to light grey. Negative tones use blue enamel. Pen widths are nominal screen pixels, with 0 suppressing outlines. The exported `SectionPrimitives` type lists every argument. Visitor angles use radians and chair sides are −1 or 1 along Y.
- Structure gets blue cut faces by default. `group('contents', draw)` slices furniture in its own material. `group('site', draw)` leaves the ground context intact. Each group restores the preceding layer when its callback ends.

## Interaction checks

- Drag `[data-section-handle]` up and right along the guide, or drag horizontally anywhere on `.sw-stage`. The moving plane exposes the stairs at 6.1–7.9 m and the rear bridge at 11 m.
- Focus `[data-section-depth]`. Arrow keys move 0.1 m and Home or End select the extremes. The final shading pass runs after 135 ms of inactivity.
- Click `[data-section-view]` to switch projections in 740 ms. Both views keep the same cut.
- Click `[data-section-play]` for a 19-second tour returning to the starting cut. Click again to pause or resume. Hidden documents and offscreen sections suspend drawing.
- With reduced motion enabled, projection changes are immediate and the play control steps to the next cut.
