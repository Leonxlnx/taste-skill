---
name: headline-flock
description: Build a scroll-driven photo essay opener in which a hierarchy of documentary photographs crosses a live editorial title and rises away to leave the full headline readable.
---

# Art-direct photographs over a headline

Read the story before selecting frames. Identify the action at its center, a person, a place, a material detail and a view that explains scale. The lead image carries the clearest action. The smallest images should read by shape or color even at 65px. Resolve rights and write a description for each photograph. A coherent set with five frames works better than padding the edges with unrelated stock.

## Set the headline first

Use the approved title. An existing heading can supply its plain text, or pass explicit line breaks with an italic flag per line. Keep the title in a real heading so it remains available when the photographs cross it. If integrating directly into an existing page, keep one heading in the accessibility tree.

Ask which word can carry the change in voice. In **The language of the loom**, “language” gets an italic cut. Set it in an actual italic font face. Keep the opening and closing lines clear enough to give a reader an entry and an exit even before the images move. For a magazine with a condensed sans identity, hold the family and change the weight or width instead.

1. At a large test size, measure every line including tracking, slant overhang, ascenders and descenders. Work in em. Start with about −0.023em tracking for this narrow serif and 0.88em pitch for its all-cap setting. For lowercase, increase the pitch until there is clearance around descenders.
2. Let `B = tallestInk + (lineCount − 1) × pitch`. Fit the title vertically into about 89% of the panel. Compute the width-limited em separately using the **longest measured line**. Use a condensed cut or a width axis when available. Mild horizontal scaling can help a title keep its proportions in a changed frame.
3. Align ink centers to the shared axis. For each line correct the baseline using the difference between its ink center and the face's typographic center. Check the word after the intended web font loads. Give capitals such as T and L enough optical room.
4. Use a warm paper close to `#faf6ee` and ink with a small amount of indigo. A stationary, low-contrast tile of fine noise can tie the photos to the paper. Keep it below about 6% maximum alpha. Skip texture on a site with a flat print identity.

## Place a group with depth

Set up a local coordinate field around the type. In a tall phone panel, cap the field height near 68% of its width for a four-line title. Limit the width to the lesser of the panel width and 1.77 times the field height. This keeps the photographs close to the headline at either extreme.

- Set the lead width near 35% of this field. Center it just above the midpoint, so the first and last rows remain identifiable. Crop for the hands or face. Keep the full set of image edges square.
- Lay out the rest in pairs on alternate sides. Let `d` increase from zero for the closest pair to one for the farthest. Give a side image `0.61 × exp(−1.05d)` times the lead width. Its horizontal distance from the center is `(0.18 + 0.24d) × fieldWidth`. Alternate the sign of its vertical displacement at each rank and switch signs across the pair. Begin at a displacement of 14% and finish near 30% of the field height.
- Nudge an individual position only after seeing the crop. Vary ratios from about 1.15 to 1.55 to keep a mix of details and scenes. If two photographs almost touch, separate them by a clear gap or overlap the edges deliberately. Keep faces away from the overlap. When the collection changes, recompute the pair count and the depth of every satellite.

## Score the exit

Stick the title and photograph plane inside a local scroll area. Give the panel roughly 1.2 extra heights of real overflow. Drive both layers from `scrollTop / (scrollHeight − clientHeight)`. For each frame delay the start by a small fraction of its depth. Give the largest image the earliest finish, near 79% of travel. Let the last small view leave near 98%.

Ease each local fraction with `t² × (3 − 2t)`. Move the top edge to `−imageHeight − 5px` at its endpoint. Drift laterally by a small sine arc during the rise and diminish the scale to about 84%. Move the title only a fraction of the available vertical margin. Reverse the same calculation on upward scroll. A tap or keyboard activation should also clear and restore the photographs. Interrupt timed travel on manual input. Under reduced motion switch between the two compositions directly.

For a **glass workshop essay** titled “SHAPING / LIGHT / BY HAND”, use a worker turning a glowing gather as the main frame. Pair the furnace with a close view of tongs, then a group at the bench with a finished translucent vessel. Use a cool near-white background, dense charcoal letters and the italic cut for “LIGHT”. Adjust the second pair after removing the two outer photographs. Recheck the position of the tool in both wide and narrow crops.

Test a 390px phone, a shallow wide embed and a full desktop panel. At zero travel, confirm the opening and closing words can be recognized. At 50%, confirm the photographs have different relative speeds. At 100%, check the entire headline, including italic overhangs, and verify every picture is outside the visible panel. Return to the start, swap in a shorter heading and resize halfway through the rise.

## Observation

[Where Opportunity Takes Root](https://opportunity.waltonfamilyfoundation.org/) by the Walton Family Foundation, also recorded on [Awwwards](https://www.awwwards.com/sites/where-opportunity-takes-root) (Site of the Day · Nov 28, 2026), showed multiple documentary images clearing a large Roman and italic title on December 28, 2026. The weaving story, pair-placement calculation, timings and tap behavior are this component's interpretation.

## Integrating a cover

Use `naturalWidth: true` to preserve the type designer's native proportions. Set `fieldHeight` from zero to one to reserve enough space for the photographs around short words in a portrait slot. Turn `scrollable` off on a scrolling landing page. In that mode the button still lifts the photographs. Send `flock:seek` on the mount with `detail.progress` in 0–1 for a parent timeline. Listen to `flock:change` for the end of a button transition. Leave the offer and the first action outside the layered headline.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Night Train Print Show

Five station photographs lift away to reveal the title of a print show.

The train windows echo the lemon yellow of the club camera. A blurred exposure crosses the middle two words, while the stationary carriage on the right gives the eye a place to stop.

Set one short word per line. Use a 2 to 1 crop for the lead print and keep the lit windows near the middle. Put cooler views in the second and fifth slots to balance the warm platforms.

### Citrus Inside Out

A grower’s citrus guide pairs fresh cross sections with a flowering lemon branch.

A blood orange covers the center of “inside” until the fruit lifts away. The lemon wedges repeat the shape of the cut orange. A flowering branch connects the slices to the tree.

Keep one complete slice in the center crop. Set the first image’s scale near 0.74 so both ends of the word stay visible. Use a transparent botanical plate in the last slot and leave a gap beside “out”.

### Night Walk cover

Five night photographs part over a three-line title.

Rebreak the title before moving the photographs. Offset the brightest print from the densest part of the letters.

Check both resting and open states with the actual headline at phone width. The site uses the same Anton face under its local Lab alias.

### Kalifornien · 1937–1940

Let the photographs share the title on a museum opening. Visitors can uncover the text in one press.

Set naturalWidth and fieldHeight for the chosen typeface. Use offsetX and offsetY to keep the photograph edges off the most important letters.

Use scrollable false for page flow. Listen for flock:change when updating the toggle label.
