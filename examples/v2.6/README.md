# Four projects from Taste Skill 2.6 trials

These are browser screenshots of working sites for fictional clients. They show four selected results from development. Each agent received a brief, a direction from `direct.mjs`, the design and writing instructions, and a local typeface. The drawings are made in code. The examples stay outside the portable packages.

## Ink Club

[Open the workshop source](ink-club/index.html) or open `examples/v2.6/ink-club/index.html` in your browser from a local checkout. The page uses [Public Sans](../../skills/taste-skill/assets/fonts/public-sans/OFL.txt) from this repository. It works offline. There is no live booking system.

![A cream poster with pink and blue fish, two ink selectors and an alignment slider](ink.jpg)

Choose yellow for the top fish. Select **Line up the inks** and check the crosses in the corners. Tap the stripes to move the lens, switch to **Overlap only**, then try a one-millimetre shift. Save the poster as a PNG or an A3 SVG. Choose the afternoon session for two people. The note should say £56 and include both inks.

<details>
<summary>Read the original client brief</summary>

Build a public site for Ink Club, a two-colour poster workshop in Glasgow. Sunday 21 March 2027, 10 am to noon or 2 to 4 pm. Beginners can join either session. We print one A3 design on cream paper and take home five copies. £32 for one place, £56 for two together in the same session. Paper and ink included. Let a visitor play with one original poster before deciding. Choose any two different inks from fluorescent pink, blue and sunflower yellow. Show where the layers overlap, how a slight shift changes it and how to line it up again. Label the screen colours as a preview. Let them keep the design as a local image or printable file. They can also put their chosen time, two inks, number of places and exact cost into a copyable note. No address, live availability or booking endpoint yet. Friendly, everyday British English.

</details>

To run the same [interaction check](ink-club/steps.json) on a clean checkout, use Node 22+ and Chrome, Edge or Chromium. Run from the repository root. `--root .` makes the shared font available to the temporary local server. See [what the browser check runs](../../SECURITY.md).

```sh
node skills/taste-skill/scripts/look.mjs examples/v2.6/ink-club/index.html --root . --kind site --task examples/v2.6/ink-club/steps.json --full --edges --name ink-layout
```

Open `.taste-skill/look/ink-layout/page.jpg` to see the whole page at two widths. The first scripted choice deliberately asks for the same ink twice. Check that the warning suggests another colour and the note still shows two different inks.

To watch the interaction, change `--full --edges --name ink-layout` to `--quick --motion task --name ink-film`. Open [the viewer](../../tools/replay.html) locally and drop in both WebP files from `.taste-skill/look/ink-film/`. Choose **Pin frame**, then step forward with **Next**. Inspect the corners as the ink moves.

## Exit West

![A green and yellow library sign hangs above a staircase and projects into the margin of a design portfolio](exit.jpg)

The brief asked for a portfolio of two proposed wayfinding systems. The sign has to work from across the entrance hall. Compare the size of the destination with the directions beneath it, then check whether the floor is still obvious when the image is small.

## Rail

![A folding beech coat rack with an open hook and a blue scarf](rail.jpg)

The product had no photos. The drawing shows how one wooden slat folds into a hook. The same nine-centimetre spacing sets the number of hooks and the width a customer needs on the wall.

## Hörraum

![Museum audio dashboard with a waterfall chart of changes in starts and a breakdown by entry channel](audio.jpg)

The museum recorded 290 more starts in March. The chart accounts for the change one station at a time. The breakdown shows how the completion rate can fall at one station even as it rises in the app and stays level for QR visitors.

## What changed during the trials

Codex built these four sites. Ink Club and Rail went through a second pass after a visual review. Exit West and Hörraum are first drafts under different development versions of the skill. The images are unedited desktop captures at 1440 × 900. The runnable copy of Ink Club uses the shared font path, a demo tab title and a search indexing opt-out. The other three entries are screenshots. Running the skill again with the same brief can produce a different site.
