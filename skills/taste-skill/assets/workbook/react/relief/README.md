# Mount Veyra

Pick a stop and switch from Map to Profile. The stop stays in place while the rest of the trail opens into a chart. Choose another stop to move the end of the solid red line. The chart keeps its shape, so you can compare climbs. Short cross marks show the kilometre with the greatest rise.

Mount Veyra is an imaginary mountain. Its survey and trail are examples for the display. They are unsuitable for navigation.

## Use the component

Copy `Relief.tsx` and `relief.css` together into a React 19 project with TypeScript and CSS imports. The component fills its container's width and uses the height of the screen. It needs no map service, API key, external font or extra package.

```tsx
'use client'

import { Relief } from './Relief'

export default function Trail() {
  return <Relief />
}
```

`Example.tsx` exports the same example as both `Example` and the default export. Its `WithResult` example uses the optional `onSelect` callback to show a choice outside the map.

The callback receives a `ReliefSelection` with the stop's stable `id`, its `name`, the distance along the trail in `distanceKm` and the height in `elevationM`. Values keep their full precision. Only the displayed numbers are rounded. Changing the view or cancelling a drag leaves the last choice intact.

## Explore

- Tap or click any of the five stops. Use **Profile** to see how height changes with distance. **Map** takes you back.
- With a mouse or pen, drag a stop up. The trail follows the drag. Release past halfway to finish the lift. Drag the selected stop down to return. Escape cancels the gesture.
- Tab to a marker. Right or Up moves towards the summit. Left or Down moves towards the pier. Home and End go to the ends of the trail. Enter or Space activates a focused button.
- With reduced motion enabled, the map, profile and full stop list appear together. A choice in any one of them updates all three. The list also follows the Up and Down keys in reading order.

## How it works

The local height grid defines a surface in metres. The renderer adds fine ridges and two lake basins, then calculates slope, cast shadows and contour lines at 100 m intervals. The map turns to fit the screen. Both ground axes keep the same scale.

Each sample along the curved trail has an ID, cumulative ground distance, height and map position. The chart uses distance for its horizontal axis and height for its vertical axis. The stop that starts the lift anchors both axes until the trail returns to the map. The next lift uses the stop you choose then.

The map is drawn once per size. The moving path, labels, selected stretch and steepest kilometre all use the same projected samples. A new action can reverse the transition from its current position.
