# Isolate

Use this for illustrations where a detail only makes sense in context. The volcano keeps the vent in view as you follow a branch of molten rock or a cloud of ash. Use separate pictures when the subjects have no shared geography.

Load `isolate.css` and mark the host with `data-wb-isolate`. Give each native button a unique `data-isolate-pick` value and use an empty value for the whole picture. Match subjects with `data-isolate-layer` groups and optional `data-isolate-note` captions. Place captions in a polite live region. Give the illustration its own accessible description.

A `data-isolate-detail` group appears only for its subject. To draw a route within it, add `data-isolate-trace` and `pathLength="1"` to a stroked path. Keep shapes in a common SVG viewBox. For camera movement, wrap the scene in `data-isolate-plane` and define `--isolate-frame` as a CSS transform for each host `data-isolate-view` value. Choose framing by hand for your artwork. Check the edges on narrow screens.

Import `mount` from `./isolate.mjs`. Call `mount(root, { initial: 'lava', onChange(key) {} })` after rendering. Both options are optional. A second press or Escape restores the overview. Left and right arrows cycle through buttons. Home and End select the first and last. Return the cleanup function from a React effect or call it before replacing content. It restores the original attributes and safely handles repeat calls.
