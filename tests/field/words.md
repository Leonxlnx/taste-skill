# Fit a heading to its actual column

At [Residenztheater](https://www.residenztheater.de/) the vertical theatre name on the right moves into a normal header on a phone. At [TypeMates](https://www.typemates.com/) a large first-line indent survives the change of width. [OH no Type](https://ohnotype.co/) keeps the identifying text together while cropping the specimen beside it. These are observations of public pages during one visit. A choice that suits lettering inside a picture can make a real menu or a project title hard to read.

Use the actual words before finishing the opening. Leave a useful indent alone when it works. Try a wider title area if the entire word is longer than its column. If a vertical name has to wrap, try it horizontally and look at the new relationship to the picture.

## Try it locally

```sh
node skills/taste-skill/scripts/style.mjs portfolio "Alpine photo essays" --media photo --from portrait --start --type --title "Landschaftsfotografie"
```

Open `proof.html` beside the generated files. Compare Original and Fitted, then drag each width to check intermediate breaks. Change the text, try a local still, and inspect at actual size. Only the heading and any supplied context go into the HTML. Fill in the links, controls and artwork. Keep the two CSS files and font license together.

For punctuation that would be awkward in a shell, supply a local UTF-8 file with `--words labels.json` in place of `--title`. Only the title is required. The preview file includes the supplied text. Use public words.

```json
{
  "lang": "de",
  "title": "Die Alpen\nim Winter",
  "context": "Drei Fotoserien von Leni Auer.",
  "menu": ["Serien", "Bücher", "Kontakt"],
  "action": "Fotos ansehen"
}
```

The optional newline marks a second phrase. The preview holds the typeface, weight and spacing fixed and measures the positions of actual word fragments in Chrome or Edge. Separate size limits can apply on either side of the layout breakpoint. If a word still splits, try a full row for that heading where the other material can stay visible. A very long word can still need a suggested hyphen or a different layout. Inspect any width listed by the tool. No JavaScript runs on the finished page for the fit.

## What we measured

Run `node tests/field/words.mjs` to repeat the offline check. The six cases deliberately isolate word length. They include mismatches between copy and task, like a photography heading in a dashboard. The four type trials include light, medium and heavy settings. The test puts each through 84 site openings and 20 workspaces, including font choices the dashboard picker would usually exclude. Each title has 416 combinations.

| Title | Word breaks before fitting, 15 widths | After fitting, 15 widths | After fitting, 16 other widths |
| --- | ---: | ---: | ---: |
| Ausstellungseröffnung am Freitag | 3,980 | 0 | 0 |
| Nachbarschaftswerkstatt | 4,562 | 0 | 0 |
| An independent cinematographer | 2,023 | 0 | 0 |
| Leni Auer | 0 | 0 | 0 |
| Hinter dem Hotel | 0 | 0 | 0 |
| Sing your own postcard | 0 | 0 | 0 |

Counts are views with a split or out-of-bounds word, once per view. The extra widths play no part in sizing. The study also checks menu, context and action text. Run `node tests/words.mjs` for a separate check on the exported HTML and CSS in six layouts at 29 widths, including real link and button elements.

Neither study scores the design. A word can remain perfectly intact over the wrong part of a photograph. Check the actual subject, contrast, line endings and the next section in the project. Changing the container, font, action or supporting material can change the fit.

## Set type over a photograph

On a small screen, [Braun](https://www.braun.de/de-de) and [Double Play](https://www.doubleplay.studio/) both moved the words outside the opening image in the versions we saw. Try that change on a narrow phone. On a wide screen a dark heading over snow can work with a light menu over trees. Check them separately.

```sh
node skills/taste-skill/scripts/style.mjs portfolio "Alpine photo essays" --media photo --from horizon --at low-left --start --type --words labels.json --image winter.webp
```

The layout checks the part of the picture behind the title, context, menu and action at 20 wide screen sizes. Supply the actual labels. With `--title` alone it can only fit the title. It tries light or dark text, softens an edge when needed and can bring the page margin in behind a word halfway up a busy image. Below 761 pixels the words sit on solid color. The CSS assumes a centered cover crop, the measured font and a full-width opening. Recheck changes to controls, zoom, faces or framing. A photo fit does not cover changes over time in a film.

The files contain the text and fitted colors. They leave out the photo, its path and metadata. Add the picture to `.work` in the project. Open it again in `proof.html` to see the crop. An edit without a loaded picture drops the old contrast rules. Reset the words or choose a picture to recover a measured export.

Run `node tests/exposure.mjs` for reproducible checks with generated pictures, actual links and buttons, the editor and CSS downloads. Check important detail by eye. For example, a title can read clearly across the face of a cat. For areas to keep clear, also try `layout.mjs --keep` on the original. The separate layout board includes a preview copy.
