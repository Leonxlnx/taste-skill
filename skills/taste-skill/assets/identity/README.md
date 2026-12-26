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
