---
name: event-ticket
description: "Build a printable event pass that turns over to show the programme. Keep the date, venue and seat legible when the name or artwork changes."
---

# Event ticket

## Use the working template

A wide ticket pairs a printed photograph with a perforated seat stub. The reverse carries the running order. Narrow layouts move the stub below the event details.

Select the pass or press Enter or Space to turn it over. Right Arrow shows the programme. Left Arrow or Escape returns to the ticket.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an event name in natural word order. Add a line break for a deliberate pause or let the words wrap to the available space.
- Upload an emblem with transparent margins trimmed. Leave it empty to use a rosette or hide the mark entirely.
- Use the stub for a seat, admission group or entry gate. The programme holds up to six time and activity pairs.
- Set copyWeight to the reading cut of your own typeface to keep the printed pass to two weights. Zero preserves the original type hierarchy. Weight controls the title and emphasized figures.

## What to preserve

The source uses a continuous printed texture, a fine perforation and a compact mark to make two areas feel like one ticket. Keep the precision of the cut and the link between the image, ink and stock. Give the information its own space beside the photograph.

## Implementation

Start with the visitor's three decisions. Show what they are attending, when and where to arrive, and which seat or gate to find. Reserve a consistent edge for a second piece of stock. Cut two semicircular notches at the ends of the perforation. Keep the seat and emblem in place when turning the pass over.

Measure the actual display face. Wrap the event name on word boundaries before reducing its size. Keep the small print in a separate face and use columns for the date and venue. Leave the image out when no asset is supplied. In a tall slot place it above the type, and in a short square slot place it beside the title only. Keep the programme readable at a glance and group each time with its event.

Use a single native button over the ticket with the destination as its name. Provide a text transcript of the current face. Reverse a turn in progress when someone changes their mind. Switch faces immediately under reduced motion. Dispose of input listeners, image callbacks and cached measurements when unmounting.

## Brand and content controls

Set `title`, `pass`, `date`, `time`, `location` and `city` in the event language. Set `seatLabel`, `seat` and `edition` to the details people need at the entrance. Translate `frontLabel` and `backLabel` as a pair. Fill `programme` with one to six rows of `time` and `event` text. Select `reverse` to open on the running order.

Use a licensed photograph with a clear subject. Set `focusX` and `focusY` from zero to one and check both crops. Set `tint` to zero for the original color. Upload `emblemImage` as a transparent mark, set `petals` for a geometric rosette or disable `showEmblem`. Check contrast between the ink and both stocks. The emblem is decorative and does not verify admission.

## Example adaptation

For an outdoor film festival, replace the dancer with a still, use the festival mark, put the admission group on the stub and list screening times on the reverse. Keep ticket purchase and check-in in the host's own flow.

## Acceptance check

Compare a two-word show title with a long festival name and a venue that spans two lines. Try the design at 1080 by 536, 390 by 576 and 320 by 280 pixels. Verify both faces, inspect a grayscale proof and test a different logo, an absent photograph, keyboard focus, touch and reduced motion. Use a taller slot when a full schedule and long labels coincide.

## Reference

[Stripe Sessions](https://sessions.stripe.com/) · [Mobbin](https://mobbin.com/sites/sections/789a0e28-22b5-4443-889b-ebf751cd478d)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Night session

A skate screening pass flips over for the running order.

This sample session and venue are fictional. Replace the event information and times together.

Choose one silhouette for the front. Set the crop point on the skater and check it next to the perforation.

### Nordkai · Tageskarte

The pier number in a yellow stub matches the wayfinding photograph. Turn the card over to read all four sailing times.

Choose a photographic landmark that is easy to recognize from a distance. Swap the emblem, paper color and the matching ink as a set. Set copyWeight for information text and weight for the main figures.

Supply four time and place pairs, including the two arrivals. Rebuild whenever the trip changes. Offer the same details in the page and the downloadable plan.

### Formtag · Tagespass

Turn the printed workshop ticket over for the five times from your schedule.

Edit programme, seatLabel, date and time together. Swap image, adjust focusX and focusY, then set the stub and paper from the brand palette. The back is a second reading surface.

Carry the selected programme on the back of a printed credential.

### Tally Radio · Fahrschein

A reversible ticket prints the selected starting track, journey limit and exact start times of the songs that fit.

Pass the calculated programme with time and event for every item. Put the city and seat values on the stub, use the local train image and station sign, start with reverse true and set duration .46. Reissue it only when the itinerary changes. Keep the semantic list available.

Check a complete short tape before replacing a personal selection.

### Pip Harvest · Batch record

Turn the dated label to see how many Meyer, Eureka and Lisbon crates ripened that day. Its destinations stay beside the label.

Use fruit.webp at focusY 0.58. Place the date the fruit ripened in title, the new crate count in seat, the local lemon mark in emblemImage and three actual counts in programme. Set perforations 29, grain 0.12 and duration 0.52. Keep reverse when the selected date changes.

Keep a batch identifiable when it lands on several picking shifts.
