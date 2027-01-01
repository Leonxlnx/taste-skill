---
name: a-perforated-print-opening-into-its-landscape
description: "Build an independent effect using a perforated print opening into its landscape. Measure the large image's destination rectangle and use a smaller crop of the same pixels inside a paper mask."
---

# A perforated print opening into its landscape

## Use the working template

A small perforated issue unfolds into the same shoreline at full bleed. Its headline, type, value and route belong to the paper, while the photograph expands continuously beneath them.

Move across the stamp to approach the view. Choose the photograph, initial stamp placement and tilt, stamp value, title and perforation spacing. Add or move knots along the route.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the same image until the end of the move. Focus X and Y control the portrait crop. Leave Number empty to omit the denomination. Clear both Number and Edition to extend the photo into the upper border.
- For a scroll transition, set Follow off and Speed to 0. Dispatch a CustomEvent named stamp:travel on the mount element with detail.progress between 0 for paper and 1 for full bleed. Use null to release the external position. Keep the final image readable with reduced motion.
- Stamp ratio supports portrait and landscape photographs. Lower Scale or move Left and Top to keep the printed sheet inside the opening crop.

## What to preserve

A small postage stamp holds a landscape that is also visible at full scale in another state. Perforations mark the edge while a dotted route draws attention toward the small frame.

## Implementation

Measure the large image's destination rectangle and use a smaller crop of the same pixels inside a paper mask. Cut semicircles at even intervals along each edge, centering the last interval on each side. Enlarge the landscape from its chosen anchor while the paper rim retreats beyond the frame. Let the route terminate exactly on the perforation.

## Brand and content controls

Choose image, stamp proportions, paper color, perforation spacing, journey points, heading style and subject position. Offer a direct open and return action, with a separate still for small viewports.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Build a set of alpine hut entries that open from linocut postage marks into wide scenes of each trail.

## Acceptance check

Check that the focal point survives the transition and that the mask never reveals unpainted corners.

## Reference

[Francobolli Monti Lessini](https://www.francobollimontilessini.com/) · [Awwwards](https://www.awwwards.com/sites/francobolli-monti-lessini) · [Recording](https://www.awwwards.com/inspiration/francobolli-monti-lessini-poster-detail-francobolli-monti-lessini) · Site of the Day · Jul 22, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Nordkai · Schiffspost

A perforated stamp grows into a photograph of the ferry. The value indicates the length of the crossing.

Replace the photograph and the three short legends. Set the crop to a recognizable detail on the vessel. Leave enough plain paper on the starting side of the route for the caption.

Set follow and speed for independent use. For native page scroll, turn both off and send stamp:travel with progress between zero and one. Put the caption above the paper on narrow phones.

### sprung · Froschbogen

A perforated label unfolds into the close photograph of a lifted vinyl frog just before the printable six-sticker file.

Use a horizontal crop of the same campaign photo for both states. The collector label uses the brand typeface and the number of cutouts on the A4 sheet.

Drive stamp:travel once through the height of the photo with native scrolling. Under reduced motion keep the full photograph and the PDF action.

### Bogenpost · Bildmarke

A perforated issue holds the selected Japanese woodcut. Scrolling opens this particular print until the same kingfisher, moon or blossom fills the viewing surface.

Supply image, place, focusX and focusY from works in site.mjs. Set stampRatio, perforations, scale and angle in shape and issue in encounter.mjs. Clear edition and number to leave the artwork unobstructed. Turn follow off, set speed to zero and send stamp:travel with a normalized progress value. Match the 0.7% bleed on every edge of the following lens.

Let a small physical print lead directly to an inspectable detail.

### Pip Harvest · Newly ripe

A perforated label for the chosen week opens into a full photograph of the fruit growing on its branch. The seven daily counts and the peak date come from this grove.

Use branch.webp at focusX 0.5 and focusY 0.48. Set place to the selected period, scale 1.10, angle −7 and stampRatio 1.18. Feed stamp:travel a reversible entrance fraction from 0.32 to 0.89 with a 73 ms lag.

Take the grower from a forecast period to the actual picking dates.

## Additional variant

Keep the original image, HTML lettering and alt text. A single sticky stage carries them between a full image and the CSS position of a print. This version works for a single item without a carousel.

```html
<section id="article">
  <div class="stage">
    <div class="slot" aria-hidden="true"></div>
    <div class="sheet"><img src="coast.webp" alt="Wet rocks at dusk"></div>
  </div>
</section>
<style>
#article { height: 205svh }
.stage { position: sticky; top: 0; height: 100svh; overflow: clip }
.slot { position: absolute; inset: 12% 25% 25% }
.sheet { position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  box-sizing: border-box; padding: calc(12px * var(--print-progress, 0)); background: ivory }
.sheet img { width: 100%; height: 100%; display: block; object-fit: cover; object-position: 54% 46% }
@media (prefers-reduced-motion: reduce) {
  #article { height: auto }
  .stage { position: relative; height: 70svh }
}
</style>
```

```js
import { mountPrint } from './designs/a-perforated-print-opening-into-its-landscape/window.mjs'
const track = document.querySelector('#article')
const dispose = mountPrint(track, {
  stage:track.querySelector('.stage'), slot:track.querySelector('.slot'),
  sheet:track.querySelector('.sheet'), rotation:-4, end:.94
})
// Call dispose() before removing the component.
```

Position the slot separately for portrait and landscape screens. Keep the subject inside both crops. Use `--print-progress` on the track for the edge of the paper. Keep navigation outside the moving sheet. The default follows document scrolling, with a top-zero sticky stage.

To place the print in a short last section, give the track its natural height and the stage ordinary relative positioning. Set `travel: 'entry'` and `rest: 'print'` in `mountPrint`. A full image then resolves into its slot while the section enters the viewport. It reaches the print by the end of the document, even on a tall screen. With reduced motion the print sits in its final slot from the start. Keep at least one unobstructed route past the picture and check forward and reverse travel.
