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

The optional newline marks a second phrase. The preview holds the typeface, weight and spacing fixed and measures the positions of actual word fragments in Chrome or Edge. Separate size limits can apply on either side of the layout breakpoint. If a word still splits or two neighboring labels overlap, the proof can give them separate rows on a narrow phone. It keeps unrelated rows in place and checks the new result before exporting. A very long word can still need a suggested hyphen or a different layout. Inspect any width listed by the tool. No JavaScript runs on the finished page for the fit.

## What we measured

Run `node tests/field/words.mjs` to repeat the offline check. The ten cases deliberately isolate word length. They include mismatches between copy and task, like a photography heading in a dashboard. The four type trials include light, medium and heavy settings. The test puts each through 84 site openings and 20 workspaces, including font choices the dashboard picker would usually exclude. Each title has 416 combinations.

| Title | Title before | Other labels before | All after, 15 fitted widths | All after, 18 other widths |
| --- | ---: | ---: | ---: | ---: |
| Ausstellungseröffnung am Freitag | 3,936 | 0 | 0 | 0 |
| Nachbarschaftswerkstatt | 4,543 | 0 | 0 | 0 |
| An independent cinematographer | 2,164 | 0 | 0 | 0 |
| Leni Auer | 0 | 0 | 0 | 0 |
| Hinter dem Hotel | 0 | 0 | 0 | 0 |
| Sing your own postcard | 0 | 0 | 0 | 0 |
| Alma Auer | 0 | 61 | 0 | 0 |
| Klein und groß | 0 | 149 | 0 | 0 |
| Sommerkonzerte | 2,180 | 18 | 0 | 0 |
| Rückenwind | 0 | 25 | 0 | 0 |

Counts represent views with at least one issue in the column, once per view. A title failure is a split or out-of-bounds word. The other column checks for split or overflowing labels, overlapping text regions or page overflow. The last two columns check both. The 18 extra widths play no part in sizing. For example, the word Landschaftsfotografie below a small name could split across two lines on a phone even though the entire heading fit.

Run `node tests/words.mjs` for a separate check on the exported HTML and CSS in 14 layouts at 29 widths, including real link and button elements. It also checks a vertical name at six screen shapes. A limit based on screen height keeps it together when the phone turns sideways. Run `node tests/frame.mjs` to check the base grids with long labels and a separate set of inline drawings that have only a viewBox. A graphic can disappear in a shrink-to-fit slot even when a photograph fits it perfectly.

Neither study scores the design. A word can remain perfectly intact over the wrong part of a photograph. Check the actual subject, contrast, line endings and the next section in the project. Changing the container, font, action or supporting material can change the fit.

## Set type over a photograph

On a small screen, [Braun](https://www.braun.de/de-de) and [Double Play](https://www.doubleplay.studio/) both moved the words outside the opening image in the versions we saw. Try that change on a narrow phone. On a wide screen a dark heading over snow can work with a light menu over trees. Check them separately.

```sh
node skills/taste-skill/scripts/style.mjs portfolio "Alpine photo essays" --media photo --from horizon --at low-left --start --type --words labels.json --image winter.webp
```

The layout measures the title, context, menu and action at 20 wide screen sizes. A dark leaf might cross a menu link only between two of those sizes. To catch it, the tool checks a band of the original picture for each line of text, using both ends of each crop range. It reads a preview up to 512 pixels on the long side. Very small details can still slip through.

Supply the actual labels. With `--title` alone it can only fit the title. It tries light or dark text. If the photo needs help, the tool checks how much of it would change with a fade from each edge or corner. For a title halfway up the left or right edge, it also tries a soft oval behind the words. This can leave the sky above them alone. Below 761 pixels the words sit on solid color. The CSS assumes a centered cover crop, the measured font and a full-width opening. Recheck changes to controls, zoom, faces or framing. A photo fit does not cover changes over time in a film.

The files contain the text and fitted colors. They leave out the photo, its path and metadata. Add the picture to `.work` in the project. Open it again in `proof.html` to see the crop. An edit without a loaded picture drops the old contrast rules. Reset the words or choose a picture to recover a measured export.

Run `node tests/exposure.mjs` for reproducible checks with generated pictures, actual links and buttons, the editor and CSS downloads. Check important detail by eye. For example, a title can read clearly across the face of a cat. For areas to keep clear, also try `layout.mjs --keep` on the original. The separate layout board includes a preview copy.
