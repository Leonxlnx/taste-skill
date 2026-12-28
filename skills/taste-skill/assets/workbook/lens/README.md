# Lens

Inspect a detail in one flat print, drawing or map. The locator clones the first child of the stage. Use a static image or SVG without internal IDs or interactive elements. Use a tiled viewer for very large scans.

Link `lens.css`. Set `--wb-lens-ratio` to the artwork’s width divided by its height. Reserve a smaller column or row for the map and leave its button empty. Optional `data-lens-notes` can share the map’s grid cell.

```html
<div data-wb-lens style="--wb-lens-ratio: 3 / 2">
  <button type="button" data-lens-stage aria-pressed="false">
    <img src="map.jpg" alt="Map of the river valley">
  </button>
  <div style="width: 30%">
    <button type="button" data-lens-map aria-label="Move the viewing area"></button>
  </div>
  <button type="button" data-lens-toggle>Toggle detail</button>
  <div data-lens-tools>
    <button type="button" data-lens-minus aria-label="Zoom out">−</button>
    <output data-lens-level>100%</output>
    <button type="button" data-lens-plus aria-label="Zoom in">+</button>
  </div>
</div>
```

Import `mount` from `./lens.mjs`. Call `const dispose = mount(root, { zoom: 3, maxZoom: 8 })` after rendering. These are the defaults. The maximum stays between 2 and 16 and the opening zoom between 2 and that maximum.

Click a detail to open it. Drag either view or use the arrow keys to pan. Plus and minus adjust scale. Escape restores the whole work. Call `dispose()` before removing the artwork.
