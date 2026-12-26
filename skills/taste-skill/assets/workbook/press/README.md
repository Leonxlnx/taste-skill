# Press

Use Press to show how two transparent inks combine. In *The lido*, sliding between the plates reveals exactly where the archways turn blue. Each pass covers a growing strip of paper at full strength. Multiply blending illustrates overlap, so use a physical proof for a colour match.

## Markup

Load `press.css` and wrap the following in `[data-wb-press]`. The demo includes a complete example.

- Put two transparent images or inline SVGs marked `data-press-layer` in a `[data-press-art]` figure. Give the figure an accessible description. Match both layers’ dimensions, crop and registration.
- In `[data-press-controls]`, add three labelled `button type="button"` elements with `data-press-stop`. Order them first ink, overprint, second ink.
- Add a labelled range input in the same group with `data-press-range min="0" max="200" step="1" value="100"`.
- Optionally put three `[data-press-note]` paragraphs in `[data-press-notes]` in stop order. The closest stop supplies the visible note.

## Lifecycle

Import `mount` from `./press.mjs` and call `const dispose = mount(root, { duration: 680 })` after rendering. Duration sets milliseconds between adjacent stops. Reduced motion makes button changes immediate. Call `dispose()` on removal or return it from a React effect. Remount after replacing the plates or labels.

Press runs locally and collects no data.
