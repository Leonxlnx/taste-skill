---
name: layout-poster-club
description: "Build a responsive poster club section. An illustrated workspace sits above a row of exercises. A tall reading column holds the reference print. View the print at a larger size, inspect details and keep the clock within reach."
---

# Poster Club

Each of three timed drawing exercises pairs an illustrated clock with a public-domain poster. Picking an exercise changes the palette, duration and print.

## Compose the example

Pick three short exercises with a clear result. Each should offer a technique, a prompt, a duration and one example readers can inspect. Tie the instructions to specific parts of the image. For a workshop on lettering, the exercises might address spacing, weight and alignment. Keep the start button label and duration in seconds in sync.

Set the illustrated field beside a tall, high-contrast feature. Keep two thirds of the width for the workspace. Use a short name in a heavy display face and a quieter sans for the exercises. Give every exercise one or two sentences and keep the headings short enough for the row of tabs on a phone.

Borrow one strong colour from each print for the tools. Set the first theme in border and supply other papers and palettes on individual exercises. The last colour provides highlights. Reserve the middle of the illustration for the wordmark and the widest combination of timer controls. Check that the paper contrasts with the edges of the enlarged print.

## Verify

Start a session and change exercises. The earlier clock should hold its place until you return and resume it. Check play, pause, reset and completion. Use the arrow keys to move between the exercises.

Open each print and zoom in. Drag the enlarged image or use the arrow keys to move around it. Escape should leave the zoom first, then return to the exercises. On phones, only the current prompt appears below the tabs. Verify the clock and the print remain accessible at the smallest intended height.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Figma](https://www.figma.com/) · [Mobbin](https://mobbin.com/sites/sections/234652c1-e11c-4093-a71c-b065634d19c1)

An illustrated workspace sits above a row of exercises. A tall reading column holds the reference print. View the print at a larger size, inspect details and keep the clock within reach.

Child components used here include `studio-border`.
