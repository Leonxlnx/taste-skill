# Move the selected work

Use this when the same item changes position in a list, a grid or a detail view. Give its stable wrapper a unique `data-wb-key` in both layouts. Use an ordinary non-sensitive ID. Put `data-wb-media` on that wrapper only for a matching image with the same crop and proportions. Words and controls never need to stretch. Decouple moving artwork from a focused trigger.

```js
import { travel } from './travel.mjs'

const move = travel(container)
function reorder() {
  move.before()
  renderNewOrder()
  move.after()
}
// Call move.dispose() when removing the view.
```

With React install once in a layout effect. Read the initial positions in the event handler. Finish the move in a layout effect **after** committing the new state.

```tsx
const area = useRef<HTMLDivElement>(null)
const move = useRef<ReturnType<typeof travel> | null>(null)
useLayoutEffect(() => {
  const session = travel(area.current!)
  move.current = session
  return () => { session.dispose(); move.current = null }
}, [])
useLayoutEffect(() => { move.current?.after() }, [order])
function choose(next: string[]) {
  move.current?.before()
  setOrder(next)
}
```

Leave room for the path. Clip the stage if the gesture could cause sideways scrolling. Give the keyed item a transform-free wrapper outside any image tilt. Use one level of keys within a common, untransformed parent. Keep the start and end visible in the same viewport. Reserve image dimensions and decode new work before measuring. Do not retain both copies or change the scroll position. Call `cancel()` if the intended update is abandoned.

Keys that disappear, duplicate or resize unexpectedly stay put. Fast input starts at the current position. Reduced motion, scrolling, focus and resizing settle the work immediately. The application owns selection, focus and the result even without animation. Keep this helper scoped to a few moving subjects. There is no cross-page screenshot or stored state.
