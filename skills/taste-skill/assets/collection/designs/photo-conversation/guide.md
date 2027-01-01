---
name: photo-conversation
description: "Build an illustrated conversation that reveals a photograph at the right moment. Keep the question and its reply legible together as the exchange advances."
---

# Photo conversation

## Use the working template

A film lab and a customer look for a photograph on an old roll. A question and its reply sit across opposite edges of a print. The next reply carries the conversation forward and can reveal a new image.

Select Next reply, swipe sideways or use the arrow keys to follow the exchange. Use Previous to revisit the earlier message. The last step offers a replay.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each message a speaker, a time and one thought. Keep each speaker on the same side so the reader can follow a change of voice.
- Add an image where the subject changes. The next messages inherit that photograph until another arrives. Describe each picture in its alt field.
- Write a fictional example or use a conversation you have permission to publish. Keep private details out of the text and images.

## What to preserve

The source raises media and replies beyond the edges of a recessed screen. Keep the change of depth, the clear reading order and the physical connection between a speaker and their words. A print can serve as the quiet surface. Let the text cross its edges and leave the middle open for the subject.

## Implementation

Choose an exchange with a reason for a picture to appear. Begin with a question and its response. At each step move the response to the upper position and bring in the next message below. Let the photograph hold still until a speaker shares a different one. When the first two turns each carry their own image, open on the first alone so both get a turn.

Measure each line in the selected typeface. Balance lines without adding extra rows. Cut one connected background to their widths and attach the sender and time to the same shape. Use the same side and colors each time a person speaks. Break a long reply across steps before reducing the type. Give a long name its own lines and keep the time beside it.

Use native previous and next buttons. Offer a replay at the end. Support Left Arrow, Right Arrow, Home, End and a horizontal swipe. Leave a vertical gesture for scrolling the page. A single pair that fits can stand on its own. Announce the current exchange and picture description in a text transcript. Under reduced motion switch steps immediately. Release pointer capture, listeners and image resources on teardown.

## Brand and content controls

Supply two to twelve entries in `messages`. Each takes `author`, `time`, `side`, `body`, `src`, `alt`, `focusX` and `focusY`. Use `left` and `right` for the two voices. Leave `src` empty to carry a photograph over from the previous turn. Use zero to one for its crop position. If the exchange has no photographs, let the two excerpts meet in the center.

Set `font` for the dialogue and `captionFont` for the sender and time. Check the paper and ink colors for each voice as a pair. Set `tilt` for the print, `depth` for the raised text and `duration` for the transition. Translate the control labels, image descriptions and group label with the exchange.

## Example adaptation

A customer asks if a bicycle can be ready for Saturday's race. The workshop sends a photograph of the repaired wheel. The customer confirms a pickup time. Replace the sample messages, choose a photograph you have permission to publish and give the wheel enough space to stay visible between the two excerpts.

## Acceptance check

Compare 840 by 808, 390 by 586 and 320 by 280 pixels. Try two consecutive photographs, a long speaker name, a reply with no spaces, missing media and a translated exchange. Verify that every turn remains reachable. Check a swipe followed by a tap, reverse navigation, keyboard focus, replay and reduced motion. The sample dialogue is fictional. Secure permission for any real exchange and remove private information.

## Reference

[WhatsApp](https://www.whatsapp.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
