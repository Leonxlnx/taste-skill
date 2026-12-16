# Can you read the offer in one place?

On a guesthouse page, three room names, prices, terms and a photo caption made the opening feel like a booking form. On a page for a request tracer, scattered timings asked visitors to read a diagram to discover what the tool did. Both passed a check for very dense layouts.

We changed the starter files as well as the writing guide. An instruction to defer choices was easy to miss when the HTML still asked for a row of buttons.

## What moved

* **Guesthouse.** Start with a room and the location. A link leads to the comparison. Keep rates, terms and the stay calculator together there. The `library` starter now reserves one place for the featured work and one link into the collection.
* **Tracing software.** Introduce the result in one sentence. Keep the route graphic legible as a shape. Put the measured steps, inspector and export in the live example. In the `terrain` starter the explanation follows the title even at desktop width.
* **An existing workspace.** Keep the jump from a value to its control short. A dashboard may need all of those labels when it opens. The public page checks skip dashboard mode.

Look at relationships on public sites. In our December views, the image on [Storfjord](https://www.storfjordhotel.no/en) established the place before the details. [Linear](https://linear.app/) kept its opening copy together and let the product view extend below it. On [Sentry](https://sentry.io/welcome/), the illustration and text changed position on a phone while the explanation held together. Live pages change.

## Check the starter

Run the browser test with Node 22 or newer and Chrome, Edge or Chromium.

```sh
node tests/frame.mjs --spacing
```

The fixture uses the same short title, supporting sentence, menu links and image across layouts. It measures the shortest distance between the rendered text rectangles. For `measure` the condition belongs with the value and unit. `field` has no separate paragraph. This leaves 83 pairs out of 84 public variants. The 20 dashboard designs have separate task checks.

We ran the same fixture in Chrome on Windows with the generator at `367209e1` and again at `e9eda8da`. The columns count cases with over 300 CSS pixels between text blocks, and cases where the supporting paragraph computed to less than 18 CSS pixels. Each column counts the same 83 pairs at each size.

| View | Gap before | Gap after | Small before | Small after |
|---|---:|---:|---:|---:|
| 1440 × 900 | 19 | 0 | 80 | 0 |
| 1024 × 760 | 16 | 0 | 81 | 0 |
| 960 × 580 | 13 | 0 | 81 | 0 |
| 820 × 940 | 14 | 0 | 81 | 0 |
| 768 × 1024 | 13 | 0 | 81 | 0 |
| 760 × 920 | 15 | 0 | 81 | 0 |
| 600 × 430 | 3 | 0 | 81 | 0 |
| 390 × 844 | 13 | 0 | 81 | 0 |
| 320 × 640 | 11 | 0 | 81 | 0 |

These are fixture counts. The browser test uses a tighter gap limit that scales with the viewport. The figures say nothing about originality, copy quality, visitor comprehension or the proportion of generated pages that people would prefer. Real images, longer words and the final stylesheet can change every result.

## Check a finished page

```sh
node "<skill>/scripts/look.mjs" index.html --kind software --full --edges
```

Use trusted local pages. In both initial examples the new `scattered-copy` review appeared at 1440, 1024, 768, 390 and 320 pixels. The two revised pages kept the full comparison and timing tools on the next scroll. The notice did not appear at those widths. Text inside pictures or SVG artwork still needs a visual review.

Look at the first screenshot at quarter size. Decide what draws the eye. Read the actual words at full size. Test the first action and follow the same item into the working section. If a number affects the choice, keep its unit, condition and control together.

One software study used this recipe for the light behind the copy.

```sh
node "<skill>/scripts/gradient.mjs" "f8fbff,bbdafe,5382ff,0c2d9e,141145,ef714b" --shape tide --seed 196 --angle 353 --at high-center --focus "49,77" --grain 0
```

The phone has its own image. Test short screens too. A line that fits the reserved area on a tall phone can land on a darker wave when the viewport gets shorter. Change the crop or give the text more room.
