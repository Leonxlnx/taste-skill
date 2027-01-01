---
name: layout-proof-review
description: "Build a responsive photo review hero section. Bring a different proof forward or open the featured print. Compare the crop with the original photograph and flag or approve it. Decisions appear on the corresponding sheets when you return to the overview."
---

# Photo review hero

A photo-book proofing service pairs an oversized headline with a stack of architectural prints. The foreground sheet carries an editor’s note, a crop of the photograph and colors sampled from that crop. Distant sheets recede behind the copy.

## Compose the example

Pick a short line about the moment your product helps with. Set the first sentence of supporting copy in bright type and use a softer color for the rest. Keep the two actions close. One opens the foreground item and the other moves through the set.

Use one continuous background. Place the main stack about seven tenths of the way across the section. Let the headline overlap the field of receding sheets. Reserve a pocket of contrast around the editor’s note on the active sheet. Tune the tilt, depth and starting rotation together so some of the other prints fall outside the frame. On phones, move the featured sheet above the text and preserve a visible path between them.

Use a real series of photographs with credits. Give every frame a title, an editor’s instruction, a crop position and a palette sampled from the print area. Set focusX and focusY in percentages. The proof and the enlarged print share one crop. A full-frame comparison should keep the entire uncropped photograph visible.

Keep review decisions attached to individual photos as the user moves around the set. This example stores decisions for the mounted session. Use onDecision to connect the review to a saved project. A second press on a selected decision clears it.

## Verify

Select a distant sheet and check that its image, note and colors move forward together. Open the featured proof from the headline action and from the sheet itself. Compare both views. Flag a crop, approve another proof and return to check their markers. Exercise arrow navigation, Escape, reduced motion and keyboard focus at phone and desktop sizes.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[GitHub](https://github.com/) · [Mobbin](https://mobbin.com/sites/sections/e13b3db1-e2f8-454a-ad67-dc3516dbcd45)

Bring a different proof forward or open the featured print. Compare the crop with the original photograph and flag or approve it. Decisions appear on the corresponding sheets when you return to the overview.

Child components used here include `proof-flow`.
