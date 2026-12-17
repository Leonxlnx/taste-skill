# What holds a first screen together?

Two sites can start with words on a photograph and feel entirely different. In our [SOLK](https://solk.com/) view the train window sets the width of the line, with the passenger on one side and the shoe on the other. On [Norrøna](https://www.norrona.com/de/en) two groups of words occupy the dark part of a slope, leaving the skier and track clear. Trading their photographs would break both designs.

That is a useful test for a new build. Put another client's work where the main subject sits. If the heading, navigation, controls and crop can all stay, look for a more specific relationship.

For a second study, [follow the next scroll and a change of width](continuity.md). It includes a comparison of three different workspaces for image editing.

## Six observations to try on a different brief

- **Compare states at the same scale.** [DETAIL](https://www.detail.de/) placed two views of a small timber building side by side. The viewpoint barely changed. The open and closed façade explained the project before the article did. On a service page, a small example of the customer's original and corrected material might do the same work.
- **Find room in the subject.** The shoe in the SOLK view needs space at the right edge. A central phone crop would lose it. Choose the crop for each width before placing words.
- **Make unequal content easy to compare.** Two [Atlanta Symphony Orchestra](https://www.aso.org/) events had different amounts of text. Dates and ticket controls still lined up. A long name should leave the decision easy to find.
- **Let the work cross an alignment.** A photograph on [Kéré Architecture](https://www.kerearchitecture.com/) started level with the first line of the studio description. The picture reached well past the end of the yellow background. The copy and the picture share an edge without two matching boxes.
- **Show the result of a question.** A search field on [Flim](https://flim.ai/) sat among examples of the same visual subject in different films. The relationship between the query and the examples explained the service. A standalone input would give much less information.
- **Check whether the visitor can make a choice yet.** [Visit Bruges](https://www.visitbruges.be/en) gave more room to someone searching for a place and a second route to someone who had no destination in mind. A page with a single visit date may need the time and place before it needs any controls.

These are readings of individual captures. Live campaigns, languages and page contents change. Try the idea on unrelated material and inspect the result at desktop and phone size. Keep the references and the trial pages separate.

## A sample of 640 sites

The [observation sheet](first-views.tsv) records one URL per retained site. The direct group covers brands, studios, publishers, software, educational and cultural institutions. The gallery group comprises sites discovered through [Awwwards](https://www.awwwards.com/websites/). Inclusion in this group says where the link came from. We did not check award status.

| What led the view | Direct | Gallery |
| --- | ---: | ---: |
| Words over a large picture (`immerse`) | 171 | 29 |
| Copy beside media (`split`) | 90 | 7 |
| Type with little visible media (`words`) | 60 | 30 |
| Introduction above media (`next`) | 65 | 15 |
| Object, artwork or picture (`stage`) | 57 | 18 |
| Group of entries (`index`) | 57 | 7 |
| Input or tool (`tool`) | 19 | 1 |
| Media around the words (`wrap`) | 10 | 2 |
| Other | 2 | 0 |
| **Sites** | **531** | **109** |

The most common composition in the direct group led just under a third of it. Context also mattered. Fifteen of 22 travel sites put words over a picture. Only one of 45 team software sites did. The groups reflect the initial search lists and have different mixes of work.

In the gallery group 35 sites had minimal navigation. One had a distinct contrasting top band. In the direct group these counts were 31 and 213. Other navigation codes describe links on the same ground as the intro (`plain`), directly over a picture (`overlay`), in a floating container (`inset`) or absent from the capture (`absent`).

On 528 screens none of the four detail flags applied. We marked three or more small captions or tags near the main feature on 72, three or more rules spanning at least half the viewport on 24, three or more arrows on 23, and three or more separate competing action groups on four. Flags overlap. Navigation links, carousel-only arrows, chevrons and ordinary catalog options do not count toward the corresponding flags. An annotated diagram can earn every label. Check what each one does before removing it.

| Median computed size, with usable measurements | Direct | Gallery |
| --- | ---: | ---: |
| Menu candidate | 16 px (469) | 15.1 px (73) |
| Heading candidate | 50 px (432) | 68 px (69) |
| Paragraph candidate | 18 px (362) | 16 px (55) |

Of 542 menu candidates, 418 had normal or zero letter spacing after rounding. Start with the actual words and the chosen font at reading size. Check the gaps between letters as well as the gaps between links. A menu can feel awkward even when the heading works.

Of 122 headings with a computed font size of 72 px or more, 14 used letter spacing of −0.05 em or tighter. We saw 8 of 92 in the direct group and 6 of 30 in the gallery group. Of the 542 menu candidates, 308 specified a weight of 400. Faces with the same numeric weight can look quite different.

**A check on our own work.** At the same desktop width, 13 of 25 large headings in 33 development builds used that tight spacing. These builds include repeat briefs, controls and older drafts. We also tried changing spacing alone on 11 of the sites. At −0.02 em one phone heading gained a third line. At normal spacing three did. Start with the actual words and check the result after resizing. Look at the spaces between words. Check where a descender sits over a dot or accent on the next line. A new line break may help more than tighter letters.

We also checked 118 model builds at 1360 × 850, leaving the 11 hand-built examples out. Of the 75 headings at least 72 px, 28 had letter spacing at or below −0.05 em. Just two specified a weight of 400 or less and six specified 700 or more. In the 122 large headings from the public sample, those weight counts were 40 and 39. In the builds we took the first visible main title or heading role, falling back to an H1 or H2. Sizes and tracking were rounded to one and three decimals respectively. These are different samples with different heading selectors and repeated briefs. Use the difference to question a default.

To try the change, keep one real heading and photograph in place. Compare a light cut, a heavy cut and the original. Resize to preserve the same break and compare again at phone width. In a nine-page trial, the thicker type held up beside a pair of solid printed fish. A lighter title left room for fine plum branches. Changing weight next to an illustration set inside a line made the letters crowd the drawing. Check that space by eye, even when both words still fit.

## What we measured

On 13–14 December 2026 we tried 2,349 public URLs at 1360 × 850 CSS pixels. Of 1,729 first views available for visual review, model reviewers excluded 1,086, including unfinished loads, obscured views and ambiguous subjects. The final pass removed three repeats using the requested and final domains and image digests. Only URLs, classifications and computed measurements appear here. The skill does not load this file.

The direct sample used scripts off. The gallery sample allowed scripts. Both used isolated sessions, a resource budget and no clicks or consent choices. Pages needing video, WebGL, interaction or a slower load are underrepresented. The samples differ in both content and rendering conditions. Compare individual choices with care. These counts cannot measure quality, model improvement, conversion, motion, mobile behavior or the number of sections a page needs.

For type, we sampled the first eligible text link or button in navigation or a header, an early main or article heading with a general heading fallback, and the first paragraph longer than 20 characters. We filtered by geometry and a 9–220 px size range. These elements can include utilities, announcements or alternate language links. Computed sizes and spacing can differ from the final glyphs. The menu and heading tracking fields are in em, using the computed spacing rounded to tenths of a pixel divided by the size and rounded to three decimals. Weights are computed CSS values. A dash means no usable measurement.

Run `node tests/field/first-views.mjs` to validate the rows and recount the tables offline. Use the [comparison procedure](compare.md) to check actual builds.
