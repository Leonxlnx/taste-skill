---
name: layout-dance-weekend
description: "Build a responsive festival program with a corner wipe section. Choose a day or performance, advance from the next photograph, or open the featured image to fill the center column."
---

# Festival program with a corner wipe

A sample dance weekend pairs six performances with a nested photographic reveal. Each performance has a crop, venue, time and short program note.

## Plan the running order

Use the customer’s actual program as the source of truth. Make one day per date and one show per performance, in order. Collect a title, start time, room, one concrete sentence about the work and a cleared photograph for each show. The preview advances through that list and wraps after the final day. Empty days disappear. One performance needs no preview.

Keep the festival identity in the left quarter, the photograph in the center half and the selected day’s running order in the right quarter. Align the date controls with those divisions when there are three dates. Break the poster title at a natural word boundary. Measure its longest line with the display face loaded, then reserve room at the bottom for the introduction and preview.

## Fit the reveal to the subject

The first color travels farthest. The last sits beside the photograph. Alternate light and dark values and echo one color in the selected date. In this example the peach of the dresses relates the date, selected performance and middle band.

For n colors, delay d, resting progress p and exponent k, the visible fraction of each dimension is 1 − ((1 + nd) × (1 − p))ᵏ once the photograph starts entering. Here five colors, d = 0.12, p = 0.59 and k = 3 reveal about 72 percent of the width and height. The layout constrains that fraction to 50–92 percent so a subject remains visible and the photograph can still open.

Compose the picture inside its final mask. As it opens, reduce the matching image padding with the retreating bands. On a selection change, finish the previous photograph before revealing the chosen one. This keeps jumps between distant performances direct. Use focusX and focusY per image. Confirm that important faces remain in both the framed crop and the full column.

## Adapt the program

For a studio open house, use the dates as visiting days and list demonstrations by time and workshop. A wide shot can show a full bench while the next preview shows a tool in use. Match the first and last bands to the studio’s printed signs. On tablet the sessions share a row below the photograph. On a phone keep the next photograph next to the poster title. The day controls precede a full-width image and the running order.

## Verify

Use the arrow keys to cross a day boundary. Activate the selected performance or photograph to open the picture and press Escape to return. Swipe the image both ways and check that vertical page scrolling still works. Try a rapid series of dates, an uneven program, longer translated labels and a single performance. Verify that focus stays visible, the preview always matches the next show and reduced motion skips intermediate frames.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Chande Bootcamp 2026](https://chandebootcamp.com/) · [Awwwards](https://www.awwwards.com/sites/chande-bootcamp-2026)

Choose a day or performance, advance from the next photograph, or open the featured image to fill the center column.

Child components used here include `corner-wipe`.
