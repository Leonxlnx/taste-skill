# Layouts for a sequence of photographs

Put the pictures in the order you want people to see them. Put the best evidence where it changes someone's mind. A photographer may want the empty room before the show, a pair of views from the audience, then the same room full. Those are three groups. They already tell a story.

Run this example with Node from the full skill folder. It works offline and needs no photos to plan the space.

```js
import { photoEditions, photoOrders } from './assets/sequence/pages.mjs'
import { writeFile } from 'node:fs/promises'

const order = ['heading work', 'work other', 'work context', 'work']
const ratios = [1.5, 0.67, 1.78, 1.5, 1.33]
const choices = photoEditions(order, { seed: 19357, count: 5, ratios })
console.log(choices.map(view => view.groups.map(group => group.layout)))

const selected = choices[0]
await writeFile('study.html', selected.html, { flag: 'wx' })
await writeFile('study.css', selected.css, { flag: 'wx' })
```

These files are a fragment and its stylesheet. Include **one** choice. Fill the five pictures, one heading and one sentence in the example. Keep the classes and reading order in your components. The same groups can go straight into an existing page. Match the heading level, type, color and outer spacing to that page.

- `work` holds the main photograph, `other` a related view. Include intrinsic width, height and useful alt text. Keep proportions. Let a tall photo grow, or pick a layout with more room.
- `heading` names the group. `context` gives one fact that changes the reading. Leave words out of the input when a picture is enough.
- `photoOrders` lists the exact strings accepted for a group. Pass 1 to 40 groups. For one option call `photoSequence(order, { seed, ratios })`. It matches the first edition.
- When you know the image sizes, pass `ratios` in reading order, one positive width divided by height per picture, including the second picture in a pair. This steers the draw away from tiny landscapes, oversized portraits and accidental differences in height. It estimates from the wide grid and never crops a file. Omit the list for an early sketch.
- Save the original order, ratios, first seed, count, overlap option, chosen index and skill revision. Later options compare against up to four previous options in this draw. Recreate the draw to replay them. No history is kept between calls. A group with few valid placements can repeat.
- `overlap: true` permits physical overlap of two prints. Use only for stills with clear margins. Check both subjects at phone, tablet and desktop sizes. For a photograph behind copy, see [protected areas](../continuity/README.md).

Judge the whole page in miniature. If the second photo looks like a thumbnail by accident, change the arrangement. Check again at reading size and on a phone. Keep a plain sequence when it suits the work.

## How this affects a story draw

In the full installation, `style.mjs --story` can also try 72 additional grids through the body of the page. A draw with multiple options compares their proportions, position and sequence. A left/right flip alone receives little credit. Existing scene targets, linked chapters, dashboard layouts and custom orders keep their own rules. A compact installation still uses its built-in set.

A small statistical model contributes **one** preference while comparing 16 runs. It helps decide when a picture could take over more of the frame and when to leave enough space for detail. The other preferences include the actual material available, similar neighbors, repeated shapes and a seeded choice. The visitor's task comes first. The model never chooses your palette, typeface, wording, photograph or animation.

### What the table measures

The sample came from public websites listed on [Awwwards](https://www.awwwards.com/), including the [monthly selection](https://www.awwwards.com/websites/sites_of_the_month/) and [business sites](https://www.awwwards.com/websites/business-corporate/). The review excluded blocked or incomplete visits, persistent obstructions and unusable frames. The sample favors pages that load in an ordinary desktop browser. It represents neither the whole web nor a jury vote.

The study covered a 1376 × 860 viewport. We grouped related hosts before splitting the sample, then measured texture, coverage, spatial balance and detail in reduced frames. Eleven measurements, ten positions per page and seven clusters fitted with k-means give an approximate description of the page as you scroll. The fit used 71 pages. We kept 23 other pages out of that fit. A second table counts 466 transitions at least 71% of a viewport apart. For sparse cells it borrows information from the preceding state and the position in the page.

On 20 held-out pages with at least two usable transitions, the next state cost 2.588 bits on average with both inputs, 2.595 from only the preceding state, 2.718 from position alone and 2.712 from overall frequencies. Lower is better. The 95% bootstrap interval for savings over position alone was 0.028 to 0.236 bits, resampling whole pages. Most of that advantage is already present with the preceding state alone. With the middle of each page shuffled the interval crossed zero. These are exploratory checks on a small sample.

A hand-authored grid has estimates of visual weight, reach toward the edges and detail. These choose the nearest state for a rough suggestion. The held-out check measures a transition between two screen states. It cannot say whether someone prefers the resulting design. No photographs, page copy, source markup, visitor data or individual site sequences are stored in the table.
