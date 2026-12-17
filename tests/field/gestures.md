# The phone title and the moving button

A check on two things a static desktop screenshot misses. Review the [original measurements](gestures.tsv) with `node tests/field/gestures.mjs`. No network, images, site code, brand assets or runtime dependency.

## Recompose a name at phone width

On [Neutra VDL](https://www.awwwards.com/sites/neutra-vdl) the name spans the working columns on desktop. On a phone the words meet again above a photograph. The useful question is which alignments survive once the columns are gone. Keep the name as readable text in order. Change its line breaks or its place in the composition before reducing it again.

| Desktop CSS size | Pairs at 390 px | Median phone size | Middle half of phone sizes | Median phone / desktop |
| --- | ---: | ---: | ---: | ---: |
| Below 64 px | 121 | 36 px | 32–40 | 0.714 |
| 64 to below 100 px | 133 | 41.6 px | 38.4–48 | 0.571 |
| 100 px and up | 64 | 56.45 px | 46.6–70.57 | 0.412 |

These are separate medians of the sizes and the paired ratios. Grouping by the denominator affects the ratios. This is a reason to test both ends with real names, never a scaling formula. A short name in a display face can use most of the available width. Leave room for an unbreakable name, a language change and larger text. Check the [rendered edges](stacked.mjs), [font widths](width.mjs) and [word breaks](words.mjs).

| Source | Pairs | Desktop median px | Phone median px | Desktop median weight | Phone median weight |
| --- | ---: | ---: | ---: | ---: | ---: |
| Awwwards listings | 209 | 74.8 | 41.6 | 450 | 500 |
| Other public sites | 109 | 60.92 | 40 | 500 | 500 |

## Keep the word readable through the change

Compare [the rising field on a lift site](https://www.awwwards.com/sites/southern-lifts), [the changing frame on a film portfolio](https://www.awwwards.com/sites/boaz-walma) and [the shaped edge on Ahadi](https://www.awwwards.com/sites/ahadi). Each motion makes sense in its own subject. In the middle frame the new field can run through the letters before the type changes color. Freeze the crossing. If the verb disappears, change the way the two colors meet or move the edge outside the word. Try keyboard, touch and a quick reversal too.

| Source | Controls | Median label / height px | Other change | Geometry change | Same | Unresolved |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Awwwards listings | 352 | 15 / 46 | 121 | 79 | 66 | 86 |
| Other public sites | 156 | 16 / 47.5 | 103 | 20 | 20 | 13 |

In 323 cases we saw a change during hover and a match with the initial sampled properties after exit, without added parts. Of these, 99 included a change to a sampled rectangle, transform, translation, scale, rotation or clip. The other 224 could include color, border, shadow, opacity, type or radius. Among the 280 with a positive maximum declared transition duration up to 1,500 ms, the middle half ran from 200 to 300 ms. A declaration can apply to an unrelated property. This cannot tell us how long the user saw motion. The geometry group can include an icon or a descendant moving inside a fixed button. Keep frequent work controls quiet and stable.

## A regression that computed styles missed

The first prototype used two different background clips on the same element. A Firefox build returned the expected styles but painted a rectangle over every label. See [Mozilla issue 1481498](https://bugzilla.mozilla.org/show_bug.cgi?id=1481498). The current version paints a single background on the control and a second one on a single text span. Both use the same animated size or position. With no span, no fine hover or no supported text clipping, the normal text and fill remain.

Run [the pixel check](button-ink.mjs) with `node tests/field/button-ink.mjs`. For each frame, compare a plain reference, the styled word and the same field with the word hidden. Measure only strong strokes in all three reference channels to avoid counting the colored edge pixels of subpixel rendering as solid ink. This catches missing words and a field that never moves. It does not establish human readability or sufficient contrast for arbitrary background images.

## A gesture that belongs to the action

Of 508 public controls, 156 had a small image, SVG, video or canvas. Among those, 43 changed geometry and returned to their starting state. Another 45 changed other measured properties, 22 held still and 46 were unresolved. Geometry can refer to the whole control. The counts don't tell us whether the icon moved or whether the motion helped anyone.

Look at what moves in the [MSI Egg Hunt](https://www.awwwards.com/sites/msi-egg-hunt) play control. The crack makes sense before the first turn. In the table link on [Studenterkilden](https://studenterkilden.dk/en) a much smaller part turns. The [AYA](https://aya.nl/) menu takes a different approach. The edge of the page gives the menu something to pivot around.

We used that difference in scale to try two approaches. A small action can move inside the shape, or the whole button can behave like the object. Try these labels in Button press.

| Label | What to watch |
| --- | --- |
| Download PDF | The paper lifts and slips into the tray. |
| Compare runs | The divider moves with the two exposed areas. |
| Pick your inks | Two swatches spread on one pivot and close when pressed. |
| Anreise planen | The map unfolds under the pin. |
| Read the story | The spine stays fixed while the ribbon pulls down. |

For a colour picker, notice how the pages of a [RAL K7 fan deck](https://shop.ral-farben.de/de/produktwelt/ral-classic/ral-k7.html) move around a fixed point. At button size keep just the joint and one division on each strip.

The label has to make sense with every effect removed. A story about train tickets still calls for a reading action. A page about books can have a download link. Keep a generic label such as “Learn more” plain.

Run `node tests/field/press-mechanics.mjs` to check a frame strip in a local browser. The test hides the label while reserving its normal space. It looks for paint in that space at five points on hover and five more while pressed. It covers eleven actions in four sizes, including a 32 px initial at 144 px. Check the real type and enlarged text in the page too.

## How to read the sample

On 16–17 December 2026 we tried 1,342 public addresses. 974 yielded both captures in a disposable browser with scripts, request and time budgets, no clicks or consent choices. There were 728 from Awwwards listings, including nominees and revisits, and 246 other public pages. The comparison is a convenience sample of different topics. Sites may have changed since listing. Some had missing media or were still moving. Visits requiring a long introduction, consent or a click are underrepresented. The model reviewed the first views, paired text bounds and pointer crops. This is an observational check of the selected elements. It does not measure quality, accessibility, popularity, conversions or model improvement.

Each row covers one final host with a distinct desktop capture digest. The cohorts overlap. A dash means no qualifying observation. `gallery` and `direct` identify the discovery path. Values are computed CSS, with sizes rounded to hundredths and rectangles to whole CSS pixels.

- **Headings.** At 1360 × 850 and then in the same page resized for a touch phone, take the largest visible h1–h3 or heading role by the font of its largest text fragment. Require matching character and word counts, a text box inside the viewport at least 12% of its width, size ≥26 px and no large detected dialog. Of 408 candidates we kept 325 after removing unclear matches, occlusion, error states and incomplete reveals. Seven reported a layout viewport wider than 390 at the requested 390 × 844. They remain in the file and are excluded from the tables. `width` is reported phone width. `trackD` and `trackP` are letter spacing in thousandths of an em, with normal counted as zero. `weightD` and `weightP` are computed font weights. Transforms, fallback faces and components with mixed type can affect the actual ink.
- **Controls.** Sample up to one visible text link, button, summary or button role per desktop page. Favor a clear surface, larger height, text outside navigation and an unobstructed center. This also catches utilities. The 508 retained crops include 438 at the top (`d0`) and 70 farther down (`d1`). Exclude obscured or ambiguous crops and gates. `height` is the target box, `nav` marks header or menu ancestry, and `media` a small inline SVG, image, canvas or video.
- **Pointer.** Of 557 attempts, 553 registered hover then exit and 508 passed crop review. `on` is the union of differences sampled after waits of 84 ms and another 375 ms plus capture time. `off` records any residual difference after moving away and waiting 460 ms. Compare the target, up to 12 descendants and their pseudo-elements with the initial sample. `xy` uses a 0.6 px rectangle tolerance. `outline` is border color, `ink` text color and `dec` text decoration. `added` marks an unmatched part. Treat any `off` or `added` as unresolved. `same` cannot rule out changes in other properties, content, cursor or surrounding art. An idle animation can appear to be a response. `maxMs` stores the largest recorded positive transition duration or zero if none was recorded.
