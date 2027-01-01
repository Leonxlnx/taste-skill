---
name: cutout-lettering
description: "Fill a letter or supplied silhouette with a collection of cutout images. Preserve open spaces, reveal the original mark on a gesture and export a chosen frame."
---

# Cutout lettering

## Use the working template

A raised letter or uploaded shape carries an arrangement of photographs, symbols or product cutouts. Large pieces establish the shape. Smaller ones occupy the remaining gaps, keeping the openings in the artwork clear.

Drag across the artwork to lift the pieces off the mark. Tap or press Space to reveal or rebuild the whole shape. The arrow keys adjust the separation. Home and End take you to either frame.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use Image for the silhouette or leave it empty to set a word in your chosen font. A bold initial leaves room for more recognizable objects.
- Choose a collection in Items. Use Media to repeat a single replacement image throughout. Cutouts with transparent backgrounds nest most closely.
- Set Scale for the largest objects, Minimum for the smallest and Gap for the clearance between pieces. Set Progress to choose a still.

## What to preserve

Large pieces carry the arrangement. Smaller ones nest in the gaps. Each recognizable shape has breathing room and its own cast shadow. The open spaces inside the artwork remain clear when assembled. The mark must also work on its own after the pieces lift away.

## Implementation

Measure the visible bounds of the glyphs or trim the supplied silhouette. Compute the distance to the nearest outside pixel, treating holes as outside. Use that clearance to choose the next center and limit its radius. Update nearby clearances after every placement. Measure each cutout from its actual alpha. Draw the shadows before drawing the pieces so they keep their original colors.

Use a shared pivot for the release. Move centers apart faster than the images grow and let individual pieces turn within their allotted clearance. The edges of the viewport crop the outer pieces as they leave. Scale the geometry to its parent, cache the still surface and release the cached canvases on unmount.

## Brand and content controls

Set `text` to a bold initial, symbol or short word. Define `font` as a CSS family stack and make that face available to the page. A file in `image` supplies the silhouette. Use `mode` of `type` to return to lettering. Select `alpha` for transparent art or `dark` and `light` for one-color art on a contrasting background. Keep `originalColor` enabled for a full-color transparent logo.

Add one to 24 images in `items`. Each row has a descriptive `name`, a `src` and a relative `frequency`. Use `media` for a single repeated piece and clear it to restore the list. Transparent margins are trimmed automatically. For logos, start with `scatter` near zero and `minimum` around 0.075. Increase `minimum` for fewer, larger items. Narrow strokes limit how large a piece can be. `count` sets an upper bound and `seed` makes the placement repeatable at a given size.

The swatches control the painted face, side, shadow and reflected light. Set `depth` and `bevel` to zero for a flat silhouette. Set `speed` to zero and choose a `progress` from zero for the assembled arrangement to one for the clear mark. Set `interactive` to false for an illustration or use `duration` to time an activated release. Reduced motion skips the automatic sequence and immediately applies manual changes.

Dispatch `cutoutset` on the mount root with `{ progress: 0.3 }` to scrub or `{ progress: 1, animate: true }` to reveal. Listen for bubbling `cutoutchange` events with `progress`, `open` and the placed `count` at a manual seek or completed transition. Escape restores the original position and playback mode. Call the disposer before replacing a mount.

## Example adaptation

Fill a store’s initials with photos of products in a seasonal collection. Start with the full selection and let customers pull the pieces apart to reveal the original mark. The included flowers and leaves are from Microsoft’s [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) under the MIT license. Keep their attribution when shipping the sample.

## Acceptance check

Compare a letter with counters, an uploaded mark and a short word at desktop and 320 pixels. Keep every placed piece clear of its neighbors through the lift. Inspect the final logo independently. Test touch from either margin, keyboard focus, a still PNG and reduced motion.

## Reference

[Glyphic Biotechnologies](https://www.glyphic.bio/) · [Awwwards](https://www.awwwards.com/sites/glyphic-biotechnologies) · Site of the Day · Nov 27, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### A roll of eight

Small camera cutouts sit on a raised cream number. Select the piece to lift them off the surface.

Use a number heavy enough for several cutouts per stroke. Adjust the minimum size to keep a product recognizable at phone width.

Use one transparent product photo as the repeating object. Its silhouette and faint cast shadows give each separate copy an edge.

### Tool initials

A pair of initials holds a collection of recognizable software icons.

List the tools that the team uses. Assign the largest frequency to the ones that should appear most often.

Choose one or two bold letters with strong straight strokes. Check that the marks have clear space before raising the scatter angle.
