# Lens

Use Lens when a reader needs to inspect a small detail without losing its place in a whole print, drawing or map. It suits a single flat work. A tile viewer is a better fit for a gigapixel scan. Video, canvas, interactive SVG and graphics with internal IDs cannot be duplicated faithfully here.

Link `lens.css`. Give the wrapper `data-wb-lens` and set `--wb-lens-ratio` to the artwork’s width divided by its height. Place these controls inside it, using the `data-lens-` prefix for each name.

* `stage` is a button with `aria-pressed="false"` and one static SVG or image inside.
* `map` is an empty, labelled button. Give it a smaller column or row.
* `toggle` switches between views.
* `tools` contains `minus` and `plus` buttons and a `level` output.
* Optional `notes` share the map’s grid cell.

Use native buttons with accessible names and `type="button"`. Reserve both footprints in the layout. Lens sets `data-lens-open` during inspection.

Call `mount(root, { zoom: 3, maxZoom: 8 })` after rendering. These defaults are optional. Maximum zoom ranges from 2 to 16. Return the cleanup function from a React effect or call it before removing the work.

Click a detail, drag either view or use the arrow keys. Plus and minus adjust scale. Escape restores the whole work.

The demonstration print and catalogue entry are fictional.
