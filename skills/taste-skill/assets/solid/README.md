# Solid lettering

Give a short word or the silhouette of a real mark a front, edge and back. Use it when the lettering itself belongs in the work. Show it at the size and in the setting the audience will actually see. Keep the rest of the text live. If a static print would do, use just the PNG.

## From your project

```sh
node "<skill>/scripts/solid.mjs" "Echo" --cut press --ink 233BDB --render
node "<skill>/scripts/solid.mjs" "G" --face bricolage --finish silver --light 31 --turn=-27
node "<skill>/scripts/solid.mjs" --mask mark.png --cut foil --finish pearl --render
```

Open the printed `index.html`. Turn the object, try the finish against light and dark, and check the smallest intended size. Each run gets a new directory. No model or remote service is involved. Node 22+ writes the editor. `--render` also uses Chrome or Edge offline to make the files immediately. Without it, open the editor in a browser to save them. `--json` prints the directory, filenames and rendered dimensions.

* **Words** take up to 12 Latin letters or numbers with common punctuation. The fonts are Anybody, Bricolage Grotesque and Anton, with the OFL notices in the editor. Keep the actual spelling. Don't remove necessary accents to get a result. For a different alphabet, a supplied typeface or custom lettering, export the shape from your design app as a transparent PNG.
* **Marks** use the alpha channel only. Use your own clean silhouette with bold strokes. A transparent ground and opaque ink give a sharp contour. The maximum is 12 MiB and 16 megapixels. A solid rectangle, a photograph or hairline artwork is a poor fit. Inspect counters and narrow gaps in the result. Keep the local editor private. With `--mask` it embeds your original PNG.
* **Shape** sets the cross-section. Try `cast` for soft lettering, `press` for a bevel, `record` for grooves or `foil` for a pressed surface. Use `--ink RRGGBB` for enamel in a brand color. Reflections change the apparent color. Keep flat brand colors for text and controls.
* **Contour lines** follow the actual surface. Give `--wire 2138DD` the color of the lines. Move the Reveal slider from the drawing to the material, or start midway with `--reveal 0.5`. The shape stays in place. The GLB always uses the finish alone.
* **Output** includes only the design at export time. The PNG has a clear background with baked light. The GLB has closed surfaces and a basic material for relighting, in the unrotated object frame. It carries the shape, color and thickness. Highlights, the studio, the camera angle and prism reflections stay with the image and the browser version. Keep large files out of the initial page load.

## Use the starter

Copy the three source files together and place `mark.png` under `public/`. Use the actual pixel dimensions from `use.md`. This example turns around a limit on a control. Substitute the current selection or a short part of your existing timeline. Match both ends of a move to the surrounding work.

```tsx
import SolidMark from './SolidMark'

export function Letter({ angle }: { angle: number }) {
  return (
    <SolidMark poster="/mark.png" alt="Echo" width={1600} height={810}
      pose={{ turn: angle, light: angle * 0.6 }} />
  )
}
```

For a drawn-to-finished transition, enable contour lines before exporting. Save the finished view with `--wire 2138DD --reveal 1` for readers who prefer a still. Pass `pose={{ reveal: progress }}` with a value between 0 and 1 while the same mark travels from a drawing to the product. In JS use `control.set({ reveal: progress })`. Keep the camera still if the drawing already explains the change.

For plain JS, place the canvas over the poster with the same CSS dimensions and absolute positioning. Mark the canvas `aria-hidden="true"`. Give the poster the word as alt text or an empty alt if the same wording is already adjacent.

```js
import { attach } from './solid.mjs'
const view = attach(document.querySelector('canvas'), document.querySelector('img'))
view.set({turn: 28, light: 12})
// On removal, call view.destroy()
```

Each call replaces the previous pose. Omit a setting to use its original value. `turn`, `lift`, `lean` and `light` use degrees. `depth` runs from 0.4 to 2.2. `x` and `y` are fractions of the frame. `size` normally fits the shape in 96.8% of its frame. For a fixed scale as it turns, use `lock: true`, reduce size and check for clipping. No automatic spin, scroll binding or tracking ships with the mark.

The starter stores a lower resolution alpha mask. It makes the mesh near the viewport and updates only when needed. It tries a local worker and WebGL 2, with a CPU fallback. A strict content policy can disable the blob worker. The PNG stays in place for reduced motion and unavailable scripts. Choose a still that communicates the same thing. Test the poster before motion, rapid changes, the final pose and a phone at twice the text size.
