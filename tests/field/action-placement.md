# Where does the action belong?

From the [December study](gestures.md), take the public pages with both
a reviewed heading pair and an unambiguous desktop interaction in the
opening. A first pass found 145 controls outside the header in the visible
part of the screen at or below the heading. Compare the crops with the
entire opening. Set aside 23 utility, secondary or ambiguous targets
and 9 form controls. That leaves 113 openings, 67 via Awwwards and 46
from the other public sources. The selection favors sites with measurable
text and visible responses to a pointer.

In 59 of these, the action sat alone. In 49 of the 59, the left edge,
center or right edge matched the corresponding part of the rendered title
within 8 CSS pixels. Compare the text bounds with the button box. A line
of two links may align as a unit. The first link need not do that job
on its own. Pairing is a visual judgment and bounding boxes miss
optical offsets. A match says nothing about conversion.

| Single action at 1360 × 850 | Median | Middle half |
| --- | ---: | ---: |
| Label | 15 characters | 11–22 |
| Text | 16 px | 14–18 px |
| Target | 50 px high | 46–56 px |
| Width | 220 px | 147–260 px |

- [Eventim Live Asia](https://www.awwwards.com/sites/eventim-live-asia)
  sets the label below a compact title. Both share a center. The button
  almost spans the width of the title.
- [Reach Digital](https://www.awwwards.com/sites/reach-digital-ecommerce)
  ties a short button to the start of a much wider headline. Try hiding
  the rest of the scene to check whether the two still read together.
- On [Tonhalle-Orchester Zürich](https://www.tonhalle-orchester.ch/)
  a short action shares the edge of an event title with a large visual
  opposite. Let the picture finish the composition.
- [Use All Five](https://www.useallfive.com/) shows the value of the
  actual words. The text of the action can be substantial even when
  the control itself has little visible chrome.

A first view may also anchor the action to the subject. Draw the line
from the action to what changes. If it points to empty space, move the
action next to its subject or the words that explain it.

## Test the words again

Use the project's font first. For the four supplied UI fonts, compare
the same short actions on light and dark surfaces. Watch the space inside
the lowercase letters at actual size. A weight of 590 looks heavier
in Instrument Sans than in Figtree. Start with 550 for Instrument Sans,
510 for Familjen Grotesk and 590 for Public Sans and Figtree.

Enlarge the text on a phone, then try it just above the point where
the columns return. Use the actual width of the action's column.
Keep space for a word before taking the measurement. When it gets
tight, give up the extra padding and ornamental icon before breaking
a short word. Leave room for focus. Verify command, label and target
in the real page, including when a second action is required.

Run `node tests/field/headers.mjs` to test public controls with bundled
fonts, zoom and real menu links. `node tests/field/button.mjs` checks
the fitted labels on a wider selection of layouts. The script for a
single standalone button has no knowledge of the surrounding grid.
