# Type and color across a page

Set the actual headline, one paragraph from the middle and the name at the end. You can compare these before building the page. A style that only works for the shortest title will show its limits here.

Save five pieces of public copy as `words.json`. Use a project file you control.

```json
{
  "brand": "Side B",
  "title": "Hear the concert from any seat",
  "heading": "How does the balcony sound?",
  "body": "We put a microphone in each section. Choose a seat and listen to the same part of the recording.",
  "action": "Choose a seat",
  "paper": "#f8f3ec",
  "ink": "#28111a",
  "accent": "#e24523"
}
```

```sh
node "<skill>/scripts/identity.mjs" words.json
```

Open the returned `proof.html`. Use a radio to see one trial at full size. Switch on **Type only** to keep ink, page, alignment and sizes the same across the three candidates. Look for an awkward word break or weak change of weight. Switch it off again before judging the whole page. Compare phone widths. The action inside each proof is a type sample. The switches above it control the comparison. Look at the spaces **between** words, the most awkward line ending, contrast in both sections and how the brand reads at the two sizes. Bring your own crop and layout to the site.

- Keep supplied colors. Add `"alt":"#241223"` for a second surface. Ink can shift for legibility. The report calls out a change to the requested base ink. Check the actual fills and focus states, especially over imagery.
- Add `"family":"Name Of Brand Face"` to hold a face constant. A font outside this kit needs to be available locally for the proof, and provided separately on the site. No remote font is fetched. The fit report marks these widths as unknown. Keep the approved weights and license.
- Add `"lang":"de"` for German, or another language tag. This kit measures its Latin type. Inspect fallback scripts with fonts that cover them.
- Use `"voice":"quiet"`, `"technical"`, `"sharp"`, `"open"` or `"printed"` when the work calls for it. With no voice, the length, spacing and subject of the words guide the first trials. The brand name keeps the same choices through small copy edits. To see another compatible set, add a whole number such as `"seed":7`. Keep that number with the project.

## Include work

An image needs local Chrome or Edge. Use a single public JPEG, WebP, PNG or AVIF you have permission to use. It stays local. For a photograph you can give the focus point in the copy file as `"focus":[32,70]` in percentages from the left and top. Inspect all three crops.

```sh
node "<skill>/scripts/identity.mjs" words.json --image auditorium.jpg --embed
node "<skill>/scripts/identity.mjs" words.json --image player.png --embed --screen
```

Only `--embed` keeps a preview inside the proof. Omit it for color only. With no brand colors, the image can supply them. Without either input the sheet uses black, white and gray. `--screen` fits the full screenshot to show the relationship with the page. Rebuild a legible detail for the actual phone interaction. A tiny screenshot is a poor mobile demo.

## Use the chosen settings

The trial creates a new directory under `.taste-skill/identity/`. Each variant has its own files. Keep the matching `OFL.txt` with bundled fonts. Use only the faces you need. If the project already has type or color classes, port the decisions into them.

- `font.css` provides `.ts-brand`, `.ts-title`, `.ts-subhead`, `.ts-reading` and `.ts-action`. A signature can grow on the final screen while the brand in navigation stays compact. Test the longest label at 320px.
- `pigment.css` applies to a `.ts-pigment` wrapper with optional `.ts-inverse` sections inside. Buttons take `.ts-action`. Text links take `.ts-link`. Test other surfaces separately.
- `--json` prints the paths, settings and estimated title lines for a desktop column and a 342px text area. There is no need to send the proof or its font data to the model.

## How the sizes work

A small regression gives a desktop starting size from the title length, available width and whether the subject is software. The inputs come from measurements of 234 readable headings on public sites across multiple fields at 1376px. The model uses log size, robust reweighting and a ridge penalty. Five folds grouped by domain gave mean absolute log errors of 0.297 for the fit and 0.352 for a training-fold median. On 19 further headings in a different mix of fields, the median did better (0.331 versus 0.432 for the fit). Use a real example in the same medium to set the final scale. These measurements cannot predict how much somebody will like a page.

The three proofs test different measures and sizes. The fitter reads local font advances and weight or width variations for the actual words. It tries short line breaks around punctuation and numbers. Phone estimates use a smaller column with their own limits. Kerning, shaping, browser balancing and fallback fonts can change the final breaks. Check a rendered page with the real controls before shipping.

## When there is no palette yet

Leave all color fields out of `words.json`. For an expressive site, try the `--studio` code from `style.mjs --story`. It selects the treatment of the whole page. When colors are open, `start.css` imports the font and palette of one trial. Use it in place of the scaffold font. Leave the two imported files in their subfolder and include its license. Keep the chosen trial’s weight, width and tracking unless the text needs an optical correction. Compare another whole trial if needed. For a known brand or an existing photo, omit this option. An explicit color or a sampled image wins.

```sh
node "<skill>/scripts/identity.mjs" words.json --studio product-7
```

You can replace `product` with `software`, `type`, `image`, `revision`, `sync` or `citation` and 7 with an integer from 0 through 4294967295. The same code repeats the three lighting choices. They give each part of the site a job. A colored opening can be a large picture on a quiet background. Treat the size of the picture as part of the color decision. Check that the selected action still stands out on the busiest screen.

Each folder has `pigment.css`. Use `.ts-pigment` around the page and `.ts-inverse` inside it where the selected proof changes light. The preview places the second surface on a reading passage or a closing signature. In the actual design move it to the relevant change in purpose. Keep a known brand's controls and test them at both light levels.

### Method

The eight rows in `studio.mjs` summarize a local study of 340 individually reviewed public sites. Nine positions per site were taken from the opening down to the last view. Each frame was sampled on a 60 by 36 grid. Weighted k-means grouped the sequences by OKLab lightness, colored area, dominant tone, edge density and change between views. The shipped values are rounded averages for five of these measurements on the first frame, the inner seven and the last frame. A pixel with chroma above 0.065 counted as colored. Photos, shadows, text and browser rendering all affect the result.

The groupings capture how large the light and colored areas were. The interpretation, subject fits and hue selection are design choices. No site's palette, image, copy, domain or individual measurements are needed to run it. The sample favors design galleries and technical products. It includes no labels for quality or visitors' preferences.

## Related cuts for different jobs

The Git kit has local Latin files. A trial embeds only the faces it uses. Keep its `OFL.txt` alongside the CSS. Set `"family"` when the brand already has a face. Check accents, symbols, and any extra scripts in the actual page.

- For technical work compare the shapes of the title, reading text and command with similar letters in the name. **Hubot Sans** has room to change width. The body in that proof uses its sibling **Mona Sans**. The frame gets narrower before the letters get smaller.
- **Recursive** can change weight without nudging a neighboring word. Use that for a live correction or a selection. Try `.ts-code` in the same trial to see the fixed pitch. Keep the more handwritten setting in display type.
- **Fraunces** has separate optical sizes for headline and subhead. Use this trial if the publication, work or shop has an editorial voice. Start by comparing the weight of the entire line with the work behind it.

The four unmodified files in `fonts/` come from Fontsource variable packages 6.0.0. Mona Sans and Hubot Sans use Latin standard upright. Recursive and Fraunces use Latin full upright. Each directory includes its upstream license and copyright. No font service is called.
