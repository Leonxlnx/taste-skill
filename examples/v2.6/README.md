# Five projects from Taste Skill 2.6 trials

Looking for the video examples? [See Rimshot, Tracewell, Late Rally, Haus August and Screen Door](launch/README.md).

These are browser screenshots of working sites for fictional clients. We selected five examples from development. Each agent received a brief, a direction from `direct.mjs`, the design and writing instructions, and a local typeface. The drawings are made in code. The examples stay outside the portable packages.

## Try both demos offline

From the repository root, run `node tools/pack.mjs --demos` with Node 22 or later. This adds `.taste-skill/taste-demos-2.6.0.zip` alongside the two skill packages. Unzip it and open `ink-club.html` or `orbit.html` directly in a browser. Each file includes its own styles, script, font and licenses. You can move either page on its own. The demos send nothing.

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

## Orbit

[Open the calendar source](orbit/index.html) or open `examples/v2.6/orbit/index.html` in your browser from a local checkout. The calendar uses the same local font as Ink Club. The final step makes a draft you can copy. It cannot send an order.

![A red paper desk calendar with 23 and Sep showing through two cutouts above brass pins](orbit.jpg)

Tap the day. Watch the old and new numbers turn around the same pin. Scroll down to the wheels. Drag one by its rim, tap a label or use the arrow keys. Try 31 January, then move the month forward. This calendar has no year, so it stops at 29 February.

Pick cobalt, add a note and scroll through the postage section. Does the right calendar go into the envelope? Scroll back to unpack it. If you prefer reduced motion, the envelope stays open. Check the date, note and £27 total in **Preview email**.

<details>
<summary>Read the client brief, with the demo address omitted</summary>

Please build a complete site for Orbit, a perpetual desk calendar by Leaf Press in Bristol. The day and month turn on separate paper wheels. Only the chosen number and month show through the two cutouts on the front. Turn them by hand to change the date. Each calendar is 19 cm wide, 14 cm tall, 6 cm deep on the desk. It folds flat to post. We print it in tomato red or cobalt on 600 gsm board. It costs £24. One calendar fits one envelope. UK post is £3 per envelope. We can set it to a date before we send it as a gift and write a note of up to 100 characters on the back, both free. It has no year. Let a visitor try it, pick a colour and a meaningful date, preview their note and prepare an email to order one. We confirm by email. No money changes hands on the site. We have no photos. Please draw the product in code and use everyday British English.

</details>

To check [the order](orbit/steps.json) and [the wheels](orbit/turn.json) from a clean checkout, use the same setup as Ink Club. Each task starts with a fresh calendar.

```sh
node skills/taste-skill/scripts/look.mjs examples/v2.6/orbit/index.html --root . --kind product --task examples/v2.6/orbit/steps.json --task examples/v2.6/orbit/turn.json --full --edges --name orbit-layout
```

Open `.taste-skill/look/orbit-layout/task-2.jpg`. On phones the day wheel surrounds the month wheel. After the first three steps the readout should say **23 November**. Follow the focus ring when the task switches wheels.

```sh
node skills/taste-skill/scripts/look.mjs examples/v2.6/orbit/index.html --root . --kind product --task examples/v2.6/orbit/turn.json --quick --motion task --name orbit-film
```

Drop both WebP files from `.taste-skill/look/orbit-film/` into [the viewer](../../tools/replay.html). To watch the date turn inside the opening windows, use `steps.json` in place of `turn.json` and change the output name.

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

Codex built these five sites. Ink Club and Rail went through a second pass after a visual review. The runnable copy of Ink Club uses the shared font path, a demo tab title and a search indexing opt-out. Orbit grew from a test of a close-up opening. We then added direct control of both wheels, the moving paper under the windows and the envelope sequence. We also changed the email action to a local preview.

Exit West and Hörraum are first drafts under different development versions of the skill. These two sites and Rail appear as screenshots only. All five images are unedited desktop captures at 1440 × 900. Running the skill again with the same brief can produce a different site.
