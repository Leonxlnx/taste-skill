# One mark per item

A programme has 48 screenings. A visitor picks a film on Saturday, then checks the cinema. Keep all 48 screenings visible and let the chosen ticket move from its day to its venue. Use the same ID in the timetable, the figure and the link to the screening.

Use this for small sets of equally weighted records. For prices, rates, change over time or a comparison that needs a common baseline, choose a chart with a scale. Keep counts and names available as text. Never create records to fill a shape.

## Try it locally

The full Git install includes this tool. Run it from your project with the path to the skill.

```sh
node <skill>/scripts/units.mjs --mark loop --paper print --seed 56832
```

Open the file printed by the command. Under **Highlight**, pick a screening. Switch between **Day** and **Cinema**. Change the marks and the layout. **Edit data** takes JSON. **Save HTML and React** downloads a ZIP with a standalone page, the items, view settings, CSS, the layout and motion code and a React component. The page works offline. Every item travels with the export. Use public labels and IDs.

To skip the editor, save the following as `items.json`.

```json
{
  "title": "Saturday screenings",
  "all": "All screenings",
  "axes": ["Cinema", "Language"],
  "items": [
    {"id":"a", "name":"10:00 Fieldwork", "by":["Studio","English"]},
    {"id":"b", "name":"14:00 West Pier", "by":["Odeon","English"]},
    {"id":"c", "name":"16:00 Tulips", "by":["Studio","Dutch"]}
  ]
}
```

```sh
node <skill>/scripts/units.mjs --set items.json --selected b --axis 0 --layout seats --mark ticket
```

- Supply 1 to 240 records in a regular UTF-8 JSON file up to 512 KiB. Each ID must be unique and contain 1 to 48 ASCII letters, digits, dots, dashes or underscores.
- Give up to three axes distinct names. Supply one group per axis in `by`, in the same order. Each axis allows up to eight groups. The first occurrence sets the order. Omit `--axis` to open on the whole set.
- Try `rows` for easy counting. `block` can turn one repeated shape into a pattern. `seats`, `rings` and `spiral` work when the arrangement fits the subject. Distance, rotation and area carry no value. Only the number of marks counts.
- Run `--help` for the mark and paper names. A seed fixes the default mark and turns in the block layout. Paper colours apply to the standalone example.

## Keep the selection in your page

```tsx
import { UnitView } from './UnitView'
import items from './items.json'

<UnitView data={items} axis={0} selected="b" layout="seats" mark="ticket" />
```

Replace the axis and selection with state from your own accessible controls. Set `axis={-1}` for all items. Use stable IDs and pass a new data object when the set changes. Keep `units.css`, `units.mjs` and `units.d.mts` beside the component. Supply `--unit-ink`, `--unit-paper` and `--unit-accent` from the site palette. Give the plot room to move. Set `--unit-height` to cap each group's height and `--unit-gap` to match the surrounding layout. Include a text list or table near the figure and a clear label for the selected item. The example page includes both.

For plain HTML, follow the rendering in [starter.mjs](starter.mjs). `plan(data, settings)` gives a shared SVG viewBox, one path, group counts and a pose for each ID. Keep the SVGs equally wide, set `fill-rule="evenodd"` and paint the selected mark last with `foreground(points, id)`. Mount `motion(figure)` once and call `refresh(ms)` on its return value after replacing the groups. Call `stop()` after moving the figure elsewhere and `destroy()` on removal. Reduced motion, forced colours and print switch directly. Use zero milliseconds for an instant change in any view.
