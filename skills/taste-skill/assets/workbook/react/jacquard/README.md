# Jacquard

Copy `Jacquard.tsx` and `jacquard.css` into a React 19 project. The named export is a client component. Give it a height through `className` or `style`. The full-screen `Example.tsx` supplies its own wordmark and demonstrates a controlled fabric selection.

Use the arrows beside the weave name to switch patterns. Each square changes which yarn is on top at every occurrence of that binding. Tab to the diagram, move with the arrow keys and press Space to flip a binding. Press the fabric to zoom, then drag or use the arrow keys to pan. Escape restores the standard view. The yellow tape shows approximate millimetres on flat cloth.

## Product configuration

Use `value` with `onChange` to store the selected `{ draft, warp, weft }` alongside a product variant. For an uncontrolled preview, pass `defaultValue`. Only edits emit changes. Reset restores the first selection. Use the product ID as a React key when changing products.

- A draft is a rectangular array of binary strings up to 12 by 12. Each string is one row. A `1` puts warp over weft. A `0` puts weft over warp.
- Pass `patterns` as an array of `{ name, draft }` and `yarns` as an array of `{ name, color }`. Use six-digit hex colors. The built-in collections are exported as `jacquardPatterns` and `jacquardYarns`.
- `threadsPerCm` ranges from 2 to 60 in both directions. `coverage` ranges from 0.72 to 1. Signed `twist` ranges from −2 to 2. Its sign reverses the spin.

The renderer depth-tests yarn surfaces, shades a repeating height field and projects it over a folded sheet. An offscreen Canvas 2D buffer and a cached weave keep recoloring independent of geometry generation. Each view is capped at 2.32 million pixels. Zoom uses composited frames until the camera settles. There is no idle render loop or network request.

This is a visual preview. Validate long floats, thread counts and manufacturability before ordering. The simulated lighting and display color cannot replace a dyed sample.
