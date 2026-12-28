# Moving panels

Start with a subject that rewards a closer look. A whole instrument can open into its keys, encoder and display. A portrait can stay intact while related work expands alongside it. Give one action a consequence elsewhere on the page. The selected material might be the one your visitor takes to the builder.

For a conventional feature grid or a table with full labels, use `bento.mjs` instead. For a single photo in front of lettering, see [layers](../layers/README.md).

## Try a composition

Run in the project. Node 22 or later. No dependencies or network.

```sh
node "<skill>/scripts/panels.mjs" wide,tall,square,short --seed 41
node "<skill>/scripts/panels.mjs" 6 --even
```

Open the printed `index.html`. Use a photo you can redistribute. The metal studies exercise the tool. Keep them out of unrelated designs.

- Choose three to eight panels in reading order. Give a count, or use `wide`, `tall`, `square`, `short` and `auto`. For an even start choose 3, 4, 6 or 8. Copy the seed to repeat it.
- Join the picture. Play the split. Pick the layout before adjusting each crop. Changing layouts resets crops. Use larger gaps if two pictures read as one. In a product view let the hinges follow the housing.
- The editor suggests different crops for your photo using local changes in light and color. Review them. It can miss a subject or pick the same edge twice. Enlarge each panel and move the crop on the thumbnail by touch or with the arrow keys. Check the narrowest and widest shapes, especially for images that rely on a corner. The same picture fills the board with a centered cover crop before the panel zooms in.
- **Save starter** downloads an offline ZIP. Open its `index.html` to test without a server. Take the HTML and CSS or use `picture.tsx` with `PanelGrid.tsx`, its two runtime files, both stylesheets and `field.png`. Keep `icons.txt`. Replace the numbered labels with meaningful subject names. Describe meaningful imagery in adjacent text.
- The starter includes the photo as a new PNG up to 2,400 pixels on either side and roughly 1.6 megapixels. Keep the original and its licence. `Save PNG` saves this same field separately.

## Use your own DOM

Only use small controls and visual details inside the panes. Keep the comparison, legend or description alongside. Never crop an interactive screen or shrink a paragraph. A pane may contain a real button, a video, a chart or persistent form state. Put a meaningful view outside the field in accessible markup. Every interactive control needs a name and a visible focus ring.

```html
<div data-panels id="instrument">
  <button data-pane data-panel-toggle type="button" data-view="0.31 0.62 1.8">
    <span data-field aria-hidden="true"></span><span class="key">Keys</span>
  </button>
  <button data-pane data-panel-toggle type="button" data-view="0.73 0.31 2.2">
    <span data-field aria-hidden="true"></span><span class="key">Dial</span>
  </button>
  <button data-pane data-panel-toggle type="button" data-view="0.65 0.71 1.4">
    <span data-field aria-hidden="true"></span><span class="key">Screen</span>
  </button>
</div>
```

```css
#instrument { --ts-picture: url("./instrument.webp"); --ts-radius: 9px; }
#instrument button { padding: .5rem; border: 0; display: grid; align-items: end; justify-items: start; }
#instrument .key { padding: .45rem .7rem; background: white; color: #141414; }
#instrument [aria-pressed=true] .key { background: #141414; color: white; }
```

```js
import { panels } from './panel-run.mjs';
import './panels.css';

const grid = document.getElementById('instrument');
const deck = panels(grid, {
  rows: ['aaaabb', 'aaaacc'],
  minWidth: 150,
  minHeight: 140,
  gap: 12,
  pull: .76,
  picture: 1600 / 1200,
  ratio: 1.7,
  onSelect(i) {
    // Update the detail here. Keep the rest of the site in sync.
    grid.dataset.detail = ['keys', 'dial', 'screen'][i] ?? 'all';
  }
});
// Call deck.destroy() on unmount.
```

Each letter occupies one rectangle. Start at `a` in row order. Use straight cuts that can divide the layout recursively. Direct children with `data-pane` stay in this order at every width. Keep the group free of padding and borders. When space runs out, two columns or one replace the original rows. A minimum width or height reserves space before sharing any spare area. `ratio` is the preferred width divided by height. `pull` is the fraction of extra space that follows a selection.

Set `picture` to the pixel width divided by height of the image. `data-view` gives the centre on the original as fractions from the left and top, followed by magnification from 1 to 6. With no `picture`, the same coordinates refer to the current center crop. Omit it for a crop derived from the panel. Change the framing later with `deck.view(i,[.3,.5,2])`. Keep any shared decorative artwork on an inner `data-field` layer. The layout never transforms labels.

## One continuous move

Give the group `open: 0` for a single picture and bind real progress to `deck.seek(t)` from 0 to 1. In React, pass a stable `connect` callback to `PanelGrid` and return a cleanup. With [cue](../continuity/README.md), for example, copy `cue.mjs` alongside and use this callback.

```js
import { cue } from './cue.mjs';
function connect(view, element) {
  const follow = cue(element, t => view.seek(t), {
    from: [0, .8], to: [.5, .47], protect: 'activate'
  });
  return () => follow.destroy();
}
```

Use a normal scroll path. Start with a useful split on a short page. `deck.select(i)` takes over from scroll. A real button with `data-panel-toggle` handles click, Space, Enter and Escape. `select(-1)` restores equal priority. Call `release()` to hand control back to a live progress source. Reduced motion shows the split and makes selections immediate. Check a rapid A, B, A sequence, 320px, enlarged text, keyboard and reduced motion. Verify that adjoining panes meet when joined and that links still work after an interruption.
