# Does the name still read?

The subject comes first. If a location already has a sign above its door, use the actual identity. If the task is a headline, a price, or navigation, set live type. Only draw a wordmark for a new identity. Confirm the spelling with whoever owns it.

## References

I compared the largest display words in a group of public pages at two widths. Three decisions worth testing in a different brief were

- [Reframed](https://www.awwwards.com/sites/reframed) changed the arrangement of the letters as the space changed. For a name with several words, try a break at a space before making every letter smaller.
- [Monolith](https://www.awwwards.com/sites/monolith-studio) left room around a single large word. Remove the second name, kicker and other labels before judging the silhouette.
- In [Pentagram’s account of The Meteor](https://www.pentagram.com/work/the-meteor), one letter relates to the subject. Look for an equivalent reason in the brief, such as a pair of tall windows or the angle of the turn on a track.

For a bakery, [Wim](https://www.itsnicethat.com/articles/kevin-hogger-wim-bakery-graphic-design-project-100725) and the [Bread&Co sketches](https://jmillans.es/en/projects/breadco) suggest a useful question. Which physical feature distinguishes the thing made here? Try that shape on the first line and compare it with a straight version. In this example the loaf rises in the middle.

For a print studio, compare [Print Club London](https://www.pentagram.com/work/print-club-london) and [Parla](https://www.pentagram.com/work/parla). The first separates expressive lettering from simpler supporting type. The second uses the relationship between neighbouring letters to give the name character. In your own proof, try the mark next to a real paragraph and an action. Can you tell where the words end?

`stamp` started as a two-word mark for an illustrated print studio. This cut keeps mixed case. Its lowercase letters have a high x-height, short descenders and uneven edges. Test names with accents, including next to a tall letter. The art places the caron beside the ascender of ď and ť. See the [Google Fonts diacritics guide](https://github.com/googlefonts/googlefonts.github.io/blob/main/gf-guide/diacritics.md?plain=1).

The alphabets here were drawn from scratch. No font files, borrowed letter paths, screenshots or network calls are needed.

## How to check it

```sh
node skills/taste-skill/scripts/sign.mjs "Haus August" --motion
node skills/taste-skill/scripts/sign.mjs "Büro Auen" --cut arch --separate
node skills/taste-skill/scripts/sign.mjs "Halb Acht" --cut block --upright --layout stack --profile 76,117,131,117,76
node skills/taste-skill/scripts/sign.mjs "Größe" --cut stamp
node tests/sign.mjs
node tests/sign-board.mjs
node tests/field/sign.mjs
node tests/field/sign-profile.mjs
```

In `index.html`, try the actual name at the width of the narrowest place it will appear. If the four small previews run out of room, they show initials or a few letters. Select each to see the full name. Check color contrast on the finished page. Save ZIP includes just the chosen drawing and the files for the site.

Open the wide and narrow previews. Ask someone to read the name without seeing the prompt. Watch the A and U, the counters of B and 8, the space on both sides of I, the tips of diagonals, and the dot spacing above Ü. If a letter looks like another one, change the cut or keep the name in text. Keep the capitalization in the HTML even when the mark is in capitals.

`arch` can join an adjacent A and U. They turn in opposite directions and share a short post. `block` starts with filled outlines and applies one common slope after spacing. `loop` leaves room for the round stroke ends. Spacing starts with each outline, its neighbours and a minimum clearance. Line selection measures groups of whole words. Use `--layout 2` to force a break after word two.

The browser test in this folder draws each letter again with Canvas Path2D at three pixels per design unit. It checks all pairs at the tightest setting with joins off. It measures the horizontal gap on each scan line, before the common shear. The test in the parent folder checks joins, the full command, the accessible name, motion, forced colors and the fallback with no stylesheet. None of these measurements can certify that a name reads well.

The optional profile accepts two to nine integer heights in percent, from 72 to 144. The first is on the left. The tool softens steep slopes across a short name and checks spacing after moving the points. The baseline and subsequent lines stay level. Open **Shape the top line** and draw across several points, then tab through them and use the arrow keys. Straighten the line and compare the lettering at its actual size. Use `--upright` if you want the straight stems in Block. The profile test renders all glyphs again with extra space around each drawing so clipping is visible in the pixels.

The optional movement redistributes width within each line. It restores the original paths on exit. Test it near the first and last letters, then turn on reduced motion. The hit area and name should stay still throughout. Check the real page color too. The standalone artwork contains its own ink color. The HTML follows the host's text color.
