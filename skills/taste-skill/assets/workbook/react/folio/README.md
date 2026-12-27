# Folio

Render `<Example />` inside a React 19 page with a zero body margin. For the owl example, save the public-domain [Bay owl plate by John Gould and Henry Constantine Richter](https://commons.wikimedia.org/wiki/File:BayOwlGould.jpg) as `./plate-6.jpg` relative to the page. For a different asset location, pass `material={owlStudy('/images/plate-6.jpg')}`. The example uses two hand-traced silhouettes from the same historical print in *The Birds of Asia*. Preserve its crop when resizing.

The editor fills its container width. Set `--folio-height` on a wrapper to change the default height of `100svh`. On narrow screens the controls stack below the art. The interface uses Instrument Sans and Mona Sans under the family names `Instrument` and `InkPress`, with system fallbacks.

## Editing

Drag the time ruler, then drag an object or adjust its fields to set a key. Drag a field label to scrub the value. Easing applies from the selected key to the next one. Move diamonds to retime them between their neighbors. Frame zero also closes the six-second loop.

Use the arrow keys on a focused object to move it or on a diamond to retime it. Shift increases the step to ten. Use `[` and `]` for adjacent keys, `K` to add or remove a key, and Ctrl or Command + Z to undo. Add Shift to redo. Playback only starts on request.

## Custom material

Pass a stable `FolioMaterial` object to `<Folio material={project} />`. Supply the canvas dimensions, at least one palette, and layers in back-to-front order. Each layer has a unique ID, a label, a `draw(palette, id)` function returning trusted SVG elements centered on local (0, 0), and keys. Prefix clip paths and other SVG IDs with the supplied ID.

Each track begins at frame 0 and uses unique integer frames through 179 at 30 fps. A key holds `{ frame, x, y, scale, angle, ease }`. Position uses canvas coordinates, scale uses percent, and angle uses degrees. Choose `smooth`, `linear`, `in`, or `out` for easing. Remount with a new React key when switching projects.

`onSelect` reports the layer ID, frame and keyframe status while paused. `onChange` receives the initial score and edits, including live drag updates. Debounce persistence and keep the material stable. Artwork is memoized by palette and layers. Use appropriately sized local images and avoid costly SVG filters.

`allowExport` enables an animated SVG download. Use trusted JPEG, PNG or WebP files on the same origin over HTTP(S). Use one size per file and specify the width and height in SVG units. On export, the editor embeds the displayed image pixels as PNG at those dimensions (up to 3072 pixels on the long side). It makes no new request. Use inline presentation attributes and system fonts or outlined lettering. The SVG loops at authored speed in viewers that support SVG animation. Preview speed and the loop switch affect the editor only.
