---
name: staggered-word-built-from-raised-keys
description: "Build an independent artwork using staggered word built from raised keys. Split the supplied name by visible grapheme, preserving accents and letter groups."
---

# Staggered word built from raised keys

## Use the working template

A staggered wordmark on drafting paper uses rounded switch caps with contrasting side inks. The top, legend and printed pointer meet along a single press axis while each base stays anchored.

Move across the caps, tap one or use the arrow keys to select it. Press Space to depress the selected key and Escape to resume the sequence. Edit the word by row, set the order and adjust each key’s angle, ink or artwork.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Add a row for each intentional break. Each visible grapheme gets a cap. Shift and rise are measured in key widths. The keyboard rescales to the union of the projected faces and their side walls.
- The sequence counts from one in reading order. Make a short refrain by repeating an index. A blank key per space preserves a word break.
- For a symbol cap, replace its image with a transparent mark. The cap’s angle applies to the artwork and the side wall keeps the common extrusion vector.

## What to preserve

Loose bright keycaps carry the letters of the event name on a fine grid. The rows step up and down. Heavy black front faces and narrow colored side faces share one extrusion angle. A large drawn pointer moves from key to key.

## Implementation

Split the supplied name by visible grapheme, preserving accents and letter groups. Arrange the keys on staggered rows from an explicit break map. Extrude the rounded outline along one screen-space vector and split the side wall into light and shadow runs. Rotate each top face and its legend together. Shorten the extrusion along that same vector for a press. Map focus to a pointer or a fingertip.

## Brand and content controls

Accept text, row divisions, glyph art overrides, typeface, rotations, row offsets, extrusion depth, side inks, pointer asset and gesture order.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Assemble a radio call sign with industrial switch caps, one light per vowel and a small tuning needle that tests each key.

## Acceptance check

Try a combining accent, wide letters and a one-word mark. Keep glyph contrast high and expose the phrase only once to assistive technology.

## Reference

[Sui Overflow 2025](https://overflow.sui.io/) · [Awwwards](https://www.awwwards.com/sites/sui-overflow-2025) · [Recording](https://www.awwwards.com/inspiration/illustration-interaction-sui-overflow-2025) · Site of the Day · Apr 15, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Raycast · Textbaustein

Convert the current snippet keyword into raised keys. Press in typing order and rebuild the cap legends when the reader edits the keyword.

Enter the letters for each row and choose a press sequence that follows the keyword. Set lift and pitch to keep the legends readable. Use the same face and scale on every cap.

In the browser demo this is rebuilt when the keyword changes. On its own the key sequence illustrates how the shortcut is typed.
