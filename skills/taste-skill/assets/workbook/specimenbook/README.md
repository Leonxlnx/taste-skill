# Specimen book

A shelf works when covers carry information. A reader can compare bindings, open a volume at its last spread and return to the same shelf position. Use a list for a large searchable catalogue. This component keeps every page in the DOM.

Load `specimenbook.css` and import `mount` from `./specimenbook.mjs`. Pass the element with `data-wb-specimenbook`. See `demo.html` for the markup.

* Put `data-shelf` and a hidden `data-reader` inside `data-stage`. Pair shelf buttons with hidden `data-book` articles in order. Name each using `aria-label`.
* Each button contains its own `data-cover`. Add spine artwork alongside or set `data-face` on a face-out button. Use opaque artwork without interactive children.
* Each article contains `data-spread` wrappers, each with two page elements, left first. Set the numeric width-to-height ratios `--wb-page` and `--wb-spine`, plus `--wb-height`.
* Provide a `data-index` navigation and a hidden `data-tools` navigation with `data-back`, `data-prev`, `data-next` buttons and a `data-count` output. The demo adds browsing controls and a fit button for narrow screens.

`mount(root, { initial: 1 })` selects the second book. Optional `format(index, total)` receives a zero-based spread index and spread count. Arrow keys move between volumes or pages. Escape returns to the shelf.

Call the returned cleanup before replacing the markup. Cleanup is repeatable and clears reading positions.
