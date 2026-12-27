# A place to read

Find an afternoon when the whole red cushion is in shade. Drag the sun along its dotted arc or use **Time of day**. Pick a **Roof overhang** and watch the bright edge move across the seat. **Save reading time** becomes available when direct sunlight clears the entire sitting surface.

Try 3:30 pm. The 1.2 m overhang leaves 22% of the bench in sun. Extending it to 1.8 m puts the whole bench in shade. At 5 pm the light comes in so low that the sill shades the near end.

## Use in React

Render the default `Example` for the full-screen study. `Example` is also a named export. The named `WithResult` example uses `onChoose` to print the chosen reading time below the study.

`Sunroom.tsx` exports `Sunroom`, `SunroomProps` and `ReadingChoice`. It imports `sunroom.css`. The component uses React 19, native form controls, SVG and system fonts. It fills its parent’s width and at least one small viewport height. For an edge-to-edge page, give the host page zero margin.

The optional `onChoose` callback runs once per save. Its argument contains `minutes` from solar midnight, a display string `time`, and `overhang` in metres. Saving 3:30 pm with the long roof gives `{ minutes: 930, time: '3:30 pm', overhang: 1.8 }`.

The most recent valid choice is kept in the browser under `sunroom.reading.v1`. Copies on the same origin share this slot. If local storage is unavailable, the mounted component keeps the choice in memory. Change the time or reach to reveal **Recall**. Recalling a choice restores both controls without firing the callback. Nothing is sent over the network.

## How the drawing works

The section faces west at the equator on an equinox. The study runs from 1 to 5 pm in five-minute steps. Solar elevation falls by 15 degrees per hour. The displayed angle is rounded to a whole degree. The drawing uses the full angle.

The two limiting rays graze the underside of the overhang and the inside corner of the sill. Reach is measured from that corner. The model intersects both rays with the 1.9 m seat and clips the illuminated interval to its ends. The same geometry cuts the band of sunlight against the room, the bench and the floor behind it. The back-wall objects and planting are drawn beyond the section plane.

The study models direct light from a point sun in a vertical section. It omits reflections, diffuse skylight, weather and obstructions beyond the window.

## Keyboard and motion

Tab to the time slider and use the arrow keys to move five minutes. Home and End go to the ends of the study. Use the arrow keys within the roof choices. Press Enter or Space on a button to save or recall. The bench status is announced as it changes. Reduced motion makes roof changes immediate.
