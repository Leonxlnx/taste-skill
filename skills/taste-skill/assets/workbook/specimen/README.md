# Specimen

Try a name at different scales and orientations before choosing a face. A single line moves between the settings, keeping the lettering editable throughout. Use a page layout tool for paragraphs or precise print dimensions.

Load `specimen.css` and import `mount` from `specimen.mjs`. Call `const dispose = mount(root, { text: 'Torino', context: 'spine' })`. Both options are optional. Call `dispose()` on removal or return it from a React effect. Repeated calls are safe.

Mark the wrapper `data-wb-specimen`. Include a text input with `data-copy` and buttons with `data-use` values matching the scene names. Give `data-stage` a definite height. Inside it, add a `span` with `data-imprint` and one `data-scene` element per use. Position an empty `data-slot` inside each scene to bound the line. Use `data-vertical` on a scene for a clockwise quarter turn.

An optional shared `data-plate` inside the stage fits each scene’s `data-frame`. Keep hidden scenes measurable. Style the active one with `[data-active]` and the wrapper with `[data-context]`.

Optional controls include `data-face` for CSS family names, `data-cut` for values like `700 italic`, `data-size` for percentage of fit and `data-tracking` for thousandths of an em. Supply your own licensed fonts through CSS. The demo uses system fonts and limits input to 18 characters. No data leaves the page.
