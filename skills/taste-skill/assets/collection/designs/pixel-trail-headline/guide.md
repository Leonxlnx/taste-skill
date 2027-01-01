---
name: pixel-trail-headline
description: "Frame an editable headline and a supplied mark with two responsive pixel trails. Keep the routes clear of the actual lines of type as they wrap."
---

# Pixel trail headline

## Use the working template

Two paths of square pixels weave around a headline and an optional mark. The grid and the routes adapt to the measured lettering as it wraps.

Move a pointer along either path to bend it. Tap or press Space to pause and resume. With motion reduced or speed set to zero, each activation advances one step.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set the headline, font and weight first. Auto balances the words across lines. Use Single for a wordmark.
- Choose Inside, Before or After for the mark, or None for type alone. Use a transparent PNG and choose Original to preserve its colors.
- Change the pitch to size the squares. Set speed to zero and adjust phase to choose a still.

## What to preserve

The recorded Nicola Romei page shows groups of square cells stepping along a faint grid. A second path comes back above the first, leaving room between them. Keep the turns on the grid, vary the strength of the ink along each run and let the headline determine the opening.

## Implementation

Give the surface a definite size. Measure the words in the loaded font, include the visible bounds of the mark, and fit alternative line breaks before routing the trails. The same metrics place the visible glyphs and set the limits for the moving squares. Keep the heading text available to assistive technology. The template supplies one level-two heading. Adjust the level to match the page when integrating.

Divide the width into whole columns and use that pitch on both axes. Extend the bounds of every line by the requested clearance. For each column, find the last safe row above the text and the first safe row below it. A vertical turn belongs in the column that can accommodate both endpoints. Keep pointer deflection and the short parallel runs inside these same limits.

Reuse the measured field until the font, mark or size changes. Rebuild routes on a change of pointer cell while retaining the current progress. Stop the clock on pause, respect changes to the motion preference and dispose of the mount before replacing it.

## Brand and content controls

1. Replace `headline` and choose a loaded font. Start with `wrap` on Auto to balance a phrase. Single keeps one line. Stacked uses two lines when there are at least two words. Adjust `tracking`, `leading` and `textScale` at the smallest intended size.
2. Set `position` to Inside to place a mark between word groups. A single word puts the mark at its end. Before and After move it to the outer edges. None removes it. Replace `image` with a local image or one that allows canvas sampling. Tint uses transparency, Original keeps the source colors, and Dark or Light pulls out artwork from a plain contrasting background. For a mark without words, set `markLabel` to a useful description.
3. Use `paper` and `ink` for the ground and type. Set `markInk` for a tinted mark. The four entries in `colors` are shared by the two moving runs on each path. The grid uses a fraction of the foreground ink.
4. Choose `pitch` for the nominal square size and `clearance` for the space around each line. The grid adapts to the frame. Use `branches` to vary the parallel runs and `tail` to shorten or lengthen each group. Set `centerX` and `centerY` between 0 and 1. The layout reserves enough room for both tracks.
5. To retain a still composition, set `speed` to zero, disable `interactive` and choose a `seed` and `phase`. Keep the activation control whenever the trails move automatically.

## Example adaptation

For a daytime event, set the headline to Day Trip. Put a pixel sun between the words, choose vermilion for its ink and mix blue and red cells on an ivory grid. Check the word spacing after swapping the mark. For a longer festival title, let the words wrap and move the mark to the end of the last line.

## Acceptance check

Try a longer headline, a wide logo and type without a mark. Resize while a train is turning. Move the pointer directly over the text and check that all cells stay outside the measured opening. On a phone, tap to stop and resume the animation. Check that the same control advances one step with reduced motion enabled. Confirm the still export includes both the words and mark.

## Reference

[Nicola Romei™](https://www.nicolaromei.com/) · [Awwwards](https://www.awwwards.com/sites/nicola-romeitm) · [Recording](https://www.awwwards.com/inspiration/404-page-nicola-romeitm) · Site of the Day · Feb 8, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### sprung · Bildleser

Pixel trails run around the file target. The original resting frog separates the verb from the object on the lilac surface.

Use a single line, the brand font and an isolated mark at its original color. Leave a small clear area around the file action.

Keep the drawing inert and place it inside the real label. A keyboard, file picker or dropped image can start the local reader. Replace the artwork with the chosen file.

### Voxtral · Correspondance

The entered word sits between two red and yellow routes. The same phrase lights up in each sentence beside it.

Use a single short word or initials in a clear face. Set the path colours in order of contrast. Add the long results and input outside this image.

Only the first word of the search belongs in the picture. Wait for a brief pause before redrawing. Keep the whole phrase for the search and always supply a fallback for an empty field.
