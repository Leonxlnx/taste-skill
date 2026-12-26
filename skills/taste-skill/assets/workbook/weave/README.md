# Weave

Use this for a short run of posters with a shared title and a few carefully fitted word choices. Each row moves like a ribbon cut into seven strips. Alternate strips pass behind the title. Keep dates, directions and other essential details in ordinary text. The cuts can obscure individual letters, especially in long names.

Load `weave.css` and import `mount` from `weave.mjs`. Inside a `data-wb-weave` root, provide one SVG with a `data-weave-axis` group for the title. Put each crossing inside the SVG’s `defs` as a `g` with `data-weave-row="subject"`. Set its position with an SVG transform. Each child is one word carrying `data-weave-value`. Fit words into a 400 by 100 box starting at zero, or set `data-weave-size="width height"` in SVG units. Keep IDs outside the cloned words.

Match each row to a named radio group in a form, with one checked value. Call `const dispose = mount(root, { onChange })`. The optional callback receives the checked values by name and the root at startup and on change. Update the SVG’s accessible title and description there.

For print preview, put a `data-weave-preview` button in `data-weave-editor` and `data-weave-edit` and `data-weave-print` buttons in `data-weave-tools`. Printing uses the browser’s dialog for the entire page. The demo supplies the page layout.

Call `dispose()` on unmount. It removes the generated layers and listeners.
