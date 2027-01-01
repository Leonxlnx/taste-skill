---
name: bounce-lettering
description: "Print an editable word, score or team marks on a handful of bouncing spheres. Let a visitor toss a letter or select a product without obscuring adjacent content."
---

# Bounce lettering

## Use the working template

A row of rubber balls carries a name, a set of team marks or a short sequence of numbers. The characters wrap around each surface. Separate throw heights determine the rhythm and softness of the shadows.

Grab and release any ball to toss it in its own lane. Tap, click or use a button from the keyboard for the same throw. The host can listen for bouncepick to change an associated detail.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an item for every letter or logo. Leave the picture empty for lettering. Set a short accessible name for each custom mark.
- Set tempo to zero to choose the exact positions of a still using phase. Raise the arc for more air, or lower it for a compact signature.
- For a recorded or scroll-driven serve set Tempo to 0 and Interactive off. Dispatch bounce:phase on the mount element with detail {cycles:0.5,stagger:0.03}. One cycle is one rise and fall. Stagger is an optional offset per item. A null detail releases the animation. In reduced motion the original phases stay in place.
- When there is room above and below, Wrap below lets the same letters divide over two rows on a narrow surface. Split after chooses the last letter of the first row. Zero keeps a balanced split.

## What to preserve

In Spline’s design page the pattern stretches around a ball, the light remains fixed and the shadow widens with distance. Flashform’s falling type gives separate letters weight and timing. Here each throw stays inside the letter’s own column so the word survives an interaction.

## Implementation

Use the supplied component and mount it in a box with a real height. Start near a 2.2 to 1 aspect on a desktop or 1.6 to 1 on a phone. Keep the page’s heading outside this graphic. A campaign mark works well with three to seven characters.

Build one record per printed sphere. Give each a short `name`, a base `color`, an `ink`, a starting `phase` from zero to one and an `angle` in degrees. Use an empty `src` for text or supply a transparent approved logo in PNG or WebP. The image keeps its own colors. A missing file falls back to the name.

The component uses a screen-facing projection to bake a curved print on each surface. The mark rolls under fixed studio lighting as its ball moves. A throw uses gravity and rebound damping. Listen for the bubbling `bouncepick` event on the parent. Its detail carries a zero-based index, the name and the picture source. Drive an adjacent detail from that index and provide the same choice using ordinary text when it matters.

## Brand and content controls

Set the full `label` to an accessible name and translate the `action` verb. Use the same family as the brand. Lower printSize for round or fine details. Set curve to zero for a flat print. The first and last phase values touch the floor. A phase of 0.5 is the top of a throw.

Set tempo to zero for deliberate positions or still export. Set it above zero for recurring bounces, with a pause action on the host if the sequence continues. Disable interactive for purely decorative use. With reduced motion the letters stay in their starting positions and activation adds a printed ring.

## Example adaptation

Spell the name of a sports club and use the final ball for its crest. A sponsor row can instead use one transparent mark per ball. Give dark marks a light ball and give white marks a saturated ball.

## Acceptance check

Compare the word at 320 pixels with a two-mark row on a wide screen. Replace a print with a wide mark and test an unavailable image. Move through the row with the arrow keys. Release a ball and check that each throw updates the chosen detail exactly once.

## Reference

[Spline](https://spline.design/3d-design) supplied the lit, patterned spheres and staggered rebound. [Flashform](https://www.awwwards.com/sites/flashform) and its [falling letters](https://www.awwwards.com/inspiration/flashform-falling-letters-interaction-flashform) supplied the separate motion of each character. Both references inform the mechanism. Use the project’s own or licensed marks.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Travel stamps

Three printed icons take the place of a name. Each toss can select a step in the journey.

Supply transparent marks of similar visual weight. Keep the individual accessible names meaningful.

Listen for bouncepick on the mount point. Use the zero-based index to reveal a corresponding travel note.

### Satzball · Service

Eight printed balls meet the court at different instants.

Place the scene at net height. Use two groups of four balls when there is more height than width. Match the print to the shirt, including the shape of the Z.

Send the first swing through bounce:phase. Once it lands, scroll position controls a second swing. Leave Tempo at zero for a finite cue. Keep a quiet frame for reduced motion.
