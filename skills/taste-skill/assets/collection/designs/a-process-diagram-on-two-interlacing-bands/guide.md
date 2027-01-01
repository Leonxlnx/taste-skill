---
name: a-process-diagram-on-two-interlacing-bands
description: "Set a short process sequence between two interlacing bands and attach a mark to each stage."
---

# A process diagram on two interlacing bands

## Use the working template

An interlaced pair of tapes surrounds each stage. A short cast shadow indicates which strip crosses above. Transferable collaborator marks are attached to the curves.

Provide stages, icons, attachment positions, band order and a palette for both gradients. Set the amplitude, thickness and amount of movement, or use zero speed for a still.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each stage gets one opening. The offset is measured in fractions of a half wave. Set band to zero or one and use short stage names.
- Highlight selects the stage accent. Supplied collaborator marks can include portraits or transparent icons.
- Font sets every stage name. Each name fits its own opening and the highlighted stage keeps the same typeface.

## What to preserve

Two multicolored bands alternate above and below three short labels. Their crossings form a row of elongated openings. Small circular portraits and star marks sit directly on the bands.

## Implementation

Each stage occupies one opening. Two curves cross at its sides, with the upper curve changing at each crossing. Attach each stage mark to one band and adjust its offset. Increase lift for taller lettering. Check that the mark clears the text during motion and at zero speed.

## Brand and content controls

Change the stage names and their shared font, stage order, collaborator marks, offsets, band width, lift, palette, speed and highlighted stage.

Keep the names in reading order. Their sequence also supplies the accessible description.

## Example adaptation

Show designing, testing and fitting as overlapping paths followed by technicians and riders at a bicycle builder.

## Acceptance check

Change the typeface and check each title against its opening at phone width. Use short stage names and confirm that the order stays the same with motion disabled.

## Reference

[Miro](https://miro.com/de/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
