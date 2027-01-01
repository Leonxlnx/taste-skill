---
name: layout-travel-notes
description: "Build a responsive journal with facing photographs section. A small group of icons sits above a centered heading. A hairline joins a large reading panel to a full-height photograph. The controls and the source of the text occupy opposite corners."
---

# Journal with facing photographs

This version pairs short travel notes with portrait photographs. The header uses three icons related to the itinerary. The issue stays still until a visitor chooses a note.

## Editorial structure

Write each story as a small scene and give it a brief place or chapter name. Keep the hero sentence to one or two lines in a narrow centered measure. Use three small marks with the same texture to establish the subject. Replace all three if the client moves into a different field.

The body occupies a wide spread. Keep the controls above the excerpt, the chapter name on its own baseline near the bottom and the photo flush to both rules. Set an individual focal point per photograph. The left field uses the same depth for navigation, text and credit so longer excerpts extend the section cleanly.

To adapt for customer stories, use only approved statements and attribution. Replace the chapter labels with a customer name, and choose a strongly lit detail of their work. To adapt for a very light palette, change the text and hairline tokens together.

## Behavior

The next and previous buttons wrap at either end. Every progress mark is a button with its own accessible label. Keep the live update limited to the story, leaving focus on the initiating control. With one entry the navigation disappears. On small screens the image follows the note. Test all crops in both arrangements.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Mistral AI](https://mistral.ai/) · [Mobbin](https://mobbin.com/sites/sections/c373edd9-583e-4db2-bb8a-e8231cd0bb62)

A small group of icons sits above a centered heading. A hairline joins a large reading panel to a full-height photograph. The controls and the source of the text occupy opposite corners.

Child components used here include `inline-symbols`.
