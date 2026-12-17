# Which words belong on a line?

A short heading can pass a character and overflow check and still split
the name of a place. Inspect words together, then look at the space
beside the text.

In the [December 2026 study](gestures.md), 325 public pages had comparable
headings after visual review. Of those, 177 had three to eight words, at
most 43 characters and at least one multi-line rendering. Four reported
wider phone viewports. The table covers the 173 pairs at 1360 × 850 and
390 × 844. We reached 118 through Awwwards and 55 through other public
sources. Matching character and word counts can miss changes in the
text. Crops can include animation frames. This is a layout study on a
selected sample.

| Observation | Desktop | Phone |
| --- | ---: | ---: |
| Middle half of font sizes | 60–96 px | 38–48 px |
| Middle half of heading widths relative to the screen | 36–56% | 65–82% |
| Two lines | 96 | 100 |

Only 84 pairs kept the same line count. The exact breaks can change while
an idea still reads as a unit. In the [Pantheone Audio](https://www.awwwards.com/sites/pantheone-audio)
sample the comma separated two matching phrases in both views. The
[British Library](https://www.bl.uk/) name occupied the second line on a
phone. The [Duotone Academy](https://www.awwwards.com/sites/duotone-academy)
sample moved from a single line to two. Use the meaning of the words.
A fixed target of two lines would miss the point.

## A practical test

Run `node tests/lettering.mjs`. Fit a name and a short description of a
guest house with a picture beside them. Check the name at the 15 fit
widths and at 10 more widths. Keep the cap height. A separate test with
a manual break checks that it takes precedence.

The optional pass in [lettering-lines.mjs](../../skills/taste-skill/scripts/lib/lettering-lines.mjs)
looks for likely name pairs, numbers with a following unit, and very short
endings. It tries space from the adjacent picture in three suitable
layouts, a longer measure, width changes on a variable face and a modest
size change. Compare the rendered result at all sampled widths on that
side of the breakpoint. Keep the original text. Check the new image crop
and any change in meaning in the full page. Use a manual break for a
specific reading.
