# Operating locations

When someone needs to inspect sites, start with the question the list answers. A network operator might need the first empty station, a provider might want the oldest outage, and a stock team might only need the [editable count sheet](../worksheet/README.md).

[Google Maps](https://mobbin.com/screens/e7983f19-75d8-46ba-b6ae-9bfacd63e6a4?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) keeps a selected place on screen beside its records. [Airbnb](https://mobbin.com/screens/e63057a5-994f-4ef4-96a8-fcc22f1264eb?utm_source=codex&utm_medium=ai-assistant&utm_source_platform=mcp) pairs a chosen point with a small detail view, preserving the surrounding geography. This control uses the same ID across a ranked list, measured points and one decision area. It includes no basemap, geolocation requests, external services or fictitious readings.

## Use

Import `locations.css` and give the host room to reach its two-column layout. For React, mount on a ref in an effect and return the disposer. For a bespoke view use the model and projection functions alone.

```js
import { mount } from './locations/locations.mjs'

export function inspectSites(host, snapshot, showRecord) {
  let controls
  const dispose = mount(host, {
    title: 'Depot stock',
    stamp: snapshot.timeLabel,
    order: 'Fewest available units first. Larger capacity breaks ties.',
    bounds: snapshot.bounds,
    map: { src: './region.webp', alt: snapshot.area, credits: snapshot.credits },
    rows: snapshot.locations,
    onSelect: row => showRecord(row?.id ?? null),
    ready: handle => { controls = handle }
  })
  showRecord(controls.view().selected?.id ?? null)
  return { controls, dispose }
}
```

Supply real data. A row has a stable string `id`, a `name`, readable `status`, optional `area`, `reading`, `note`, `point` and positive integer `rank`. Ranked rows precede the remaining input. Tied ranks retain the source order. The first is selected unless `selected` is an explicit ID or null. Use `marker` for a short alternative to rank such as the number of open bays. Give it a unit in the map label and row. Keep the four possible tones (`neutral`, `attention`, `urgent`, `unknown`) secondary to actual words.

- For an unrotated [Web Mercator image](https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames), pass the original map edges `[west, south, east, north]` and points `[longitude, latitude]` in degrees. For a surveyed drawing omit bounds and measure both axes as fractions from its top left. Recompute the edges after any crop. Avoid projecting onto tilted or decorative geography.
- `credits` is an array of `{text, href?}`. Check the image or data provider’s terms and keep the required attribution and links visible, for example [OpenStreetMap](https://www.openstreetmap.org/copyright). Supply an approved local raster. Without an image omit `map` and keep the actual rows.
- An absent point stays in the list. An out-of-bounds point stays off the image. Fine dots mark positions. A grouped button opens a choice of members. Groups show a count with × or a priority with the number of additional sites. Each record also has a keyboard path in the list.
- `controls.filter(text)` searches names, IDs, areas and status. `controls.select(id)` selects exactly that ID. `controls.update({ rows, stamp })` replaces a snapshot. The selected ID stays even if hidden by search. Removing the ID clears the selection. Use the same geographic extent on refresh or mount a new view. `onSelect` reports a change of ID. Read the updated row from the returned view when refreshing a detail.
- Translate interface labels with `labels`. The control inherits type. Set `--wl-ink`, `--wl-paper`, `--wl-accent`, `--wl-stable`, `--wl-urgent`, `--wl-attention`, `--wl-unknown` and `--wl-group` on the host. Check the focus outline over the actual map. Marker backgrounds need contrast with white text.

## A counted resource

Only use this optional policy when the job really depends on a count and a usable capacity. Choose thresholds from the task. Map a feed's fields to available units and usable slots for that same observation. [GBFS station status](https://gbfs.org/specification/reference/) is one possible source. Keep disabled resources out of the available count.

```js
import { capacityOrder, transferLoad } from './locations/locations.mjs'

const policy = { at: snapshot.timeMs, maxAgeMs: 30 * 60_000, belowOrEqual: 20, target: 50 }
const refill = capacityOrder(readings, { ...policy, measure: 'available' })
const collect = capacityOrder(readings, { ...policy, measure: 'space', rounding: 'down' })
const load = transferLoad([-9, 11]) // Start with 2. Carry 11 after the first stop.
```

Each reading has `id`, `count`, `capacity`, `measuredAt` (epoch milliseconds) and optionally `closed`. A missing value is null. A confirmed zero is actionable. A stale, future, unavailable or closed reading has no rank. Join by ID. Display the time and explain exclusions.

Use one quantity per ranking. This policy sorts by the fewest remaining units or free spaces, then larger capacity, then ID. Both percentages describe the chosen quantity. In the example, half of 21 docks means 11 bikes and 10 free spaces. Reverse the rounding when the spare dock should stay open. Check the service rule before combining a refill and a collection list.

`transferLoad` takes ordered changes, positive for deliveries and negative for collections. It returns the minimum start, load after each stop, final load and peak. Compare the peak with actual vehicle capacity. Recalculate after editing, undo and reordering. Keep a draft separate from observed stock. Only confirm dispatch after an actual acknowledgement.

## Check

Select two sites with the same name and coordinates. Try a filtered view, a refresh without the selected ID, keyboard navigation, 320 px and a missing image. For custom markup, `frame` returns the raster placement and visible points. Call `targets` on those points using the same viewport dimensions. Keep each choice reachable without dragging.
