# Choosing a design

Match an interaction to material you already have. The collection contains independent visual parts and examples of their use. Each file has an editable `meta.defaults` object and a `mount` function. Use the command from the project directory. Here `<skill>` is the installed design skill.

| Kind | What to bring | What to check first |
| --- | --- | --- |
| layout | A specific moment in a page | Which decision does it support? Inspect its parts individually. |
| component | A set of objects, images or data and an action | Does the input expose a real difference? |
| text | Real copy in the requested language | Does the longest line fit? Is the word still clear after movement stops? |
| transition | Two live views of related material | Is the handoff clear in both directions? Does keyboard focus stay usable? |

Small controls belong with the behavior they change. A switch, a card treatment and a recoloring do not count as separate compositions. A layout can demonstrate several parts together. It is an example of placement and pacing, never an entire page.

## Start with a question

```sh
node "<skill>/scripts/designs.mjs" --find "photo carousel" --kind layout --limit 3
node "<skill>/scripts/designs.mjs" --show half-turn --json
node "<skill>/scripts/designs.mjs" --show radial-proofbook --json
node "<skill>/scripts/designs.mjs" --take radial-proofbook --to ./print-wheel --images ./covers
```

Search returns a short list with paths to local stills. Open two different options at the same width before choosing a crop. Omit `--kind` to search across all four kinds. Use `--list --kind transition` to browse one family of work. To see the collection in a browser, run `--gallery`, open the printed loopback address and stop the process when done. Search, preview, switch to phone, scrub a transition, try keyboard input and change the content. Browser notes and pins stay in local storage on the same origin. Use a fixed available port with `--port` to return to them later.

Look first at the frame before the user moves. Two images that must be compared need a different treatment from an archive of thirty prints. A text effect cannot rescue a vague headline. If the task calls for a quiet reading surface, give it one.

## Fit the chosen part

1. Inspect `--show` for the actual inputs, bindings and defaults. Read the selected source. Bring real content, descriptive text, brand type, image rights and action handlers.
2. Keep the project's brand visible in the margins, crop, spacing and type scale. Take an ink, ground and accent from its identity or recurring material. If one image alone contains a saturated color, leave that color inside the image. Keep prose and controls legible across movement.
3. Build the state before movement and the destination first. The object of interest should survive both. Use a quiet boundary if the previous decision is complete. Let one movement explain one change.
4. Redraw narrow compositions around the key subject. Test 320px, 390px, the transition between compositions and desktop. Try a short list, the longest title, a reversal mid-action and reduced motion. Check that the host provides a measurable height and that the project's own controls still work.
5. Check every item, caption and credit after replacing photos. Update crop coordinates, outlines or registration points if the work depends on a silhouette. Check the behavior of custom overlays and every keyboard path.

## Carry a brand between layouts

Open the related thumbnails under a brand to inspect how its parts work across the sequence. The inspector can remember colours and type in the current tab. Save the style as JSON to reuse it later, or open a workbook result that contains a `palette`. The typeface has a separate checkbox so you can keep a headline's original width. Undo the last transfer if the result obscures a subject. The displayed contrast ratio compares solid ink with solid paper. Read text over actual images at more than one point in the animation.

Pass a palette file to the command to do the same from a script. Only matching fields are applied. A design can expose a subset. Its specific `--preset` values and part overrides still take precedence. An external font needs to be available in the host project.

```json
{
  "paper": "#f0eee3",
  "ink": "#132c25",
  "accent": "#ab3a24",
  "font": "Archivo, Arial, sans-serif"
}
```

```sh
node "<skill>/scripts/designs.mjs" --take half-turn --to ./edition --brand ./palette.json
```

## Edit a set of images or objects

Use the list controls for individual values. For a table of records, edit the fields in each row or switch to JSON to paste the full list. Reorder photos by dragging, using the arrow controls or pressing Alt and an arrow key. Check any linked captions, focal points and credits. The editor moves recognized lists of equal length together unless you turn this off. Reordering cannot correct a crop or a description for a newly chosen image.

Download the project to keep your changes. The ZIP contains `settings.json` alongside the referenced files. Import those settings and the requested images to resume a single design in the gallery, or pass that file to `--preset`. Keep the `media` folder next to the file when using the command. Repeat `--images` on a new extraction if that folder supplied your replacements. Use explicit relative paths in a preset for a selection you want to recall exactly.

## Export a sequence

When a layout has a curated series, open it in reading order. Keep the chapters that support the same task as the content you are building. The entire series is available from the gallery and the command. Select any layout from the set.

```sh
node "<skill>/scripts/designs.mjs" --take half-turn --series --to ./print-run
node "<skill>/scripts/designs.mjs" --take half-turn --series --to ./new-run --brand ./palette.json --preset ./print-run/settings.json
```

A single preset changes its named selection. Start with that layout's ID when you pass it with `--series`. A series file has the brand name and a `chapters` object keyed by layout ID. Values are individual presets. A partial set works too. An explicit setting wins over a shared palette. To import only one section into the gallery, open it and choose the matching series file.

The combined export keeps one copy of each required module. Read the ordered `chapters` array from `index.mjs`, call `mountChapter(element, id, options)` on a separate host for each section and release it with `destroy()`. For a single entrance on reaching the viewport, call `playOnEntry(element, controller)` and run the returned cleanup before destroying the controller. Moving focus into the section or using it first cancels the entrance.

In React, import the default `Series` or the named `Chapter` from `Series.tsx`. Set `edits` by chapter ID. The generated definitions list the exact settings and child overrides available in each chapter. Supply a `fallback` for every chapter with essential content and preserve navigation in the surrounding page. Use the generated font stylesheet if present. Include a measured height if you change the default section size.

```tsx
import Series, { Chapter } from './print-run/Series'

export function PrintArchive() {
  return <Series edits={{'half-turn': {props: {duration: 2100}}}} />
}

export function PrintSelection() {
  return <Chapter id="half-turn-register" options={{props: {frequency: 24}}} />
}
```

## What a single export contains

Download a ZIP in the gallery or use the command. The archive includes the current controls and local image replacements. Unzip it and open `preview.html` directly for an offline preview. Serve `index.html` over local HTTP for an editable test page. Import `index.mjs` for a native module or `Design.tsx` for React and Next.js. The adapter exposes the same typed settings, accepts a ref for replay and progress and mounts only on the client. Include a meaningful static fallback for server rendering. Keep essential headings, links and navigation available before the client starts. Use the generated `index.d.mts` and per-design README for the exact contract.

The host belongs to the design. It gets an open shadow root. For transitions give it two elements with slots `from` and `to` or pass two React nodes. Keep live interactive children in their original views. Destroy the controller on unmount. If a change updates a setting, pass that change through props or `update`. Use `seek` for scrub progress so content is preserved.

The command writes only to a new folder. It fails on name collisions. Supply `--images` to use your own material in numeric filename order. For precision, save JSON with this shape beside a `media` folder and pass the JSON path to `--preset`.

```json
{
  "id": "half-turn",
  "props": {
    "paper": "#f8f8f3",
    "ink": "#181c1b",
    "images": ["./media/almanac.webp", "./media/tides.webp"],
    "titles": ["Almanac", "Tides"]
  },
  "overrides": {
    "radial-proofbook": { "duration": 1900 }
  }
}
```

The example shows the structure. Use a full set of covers for a circular archive. Pass edited child properties under the exact part ID. For transition previews use `pair` with two local image paths and `words` with two optional labels. Only supply trusted settings, images and fonts. Include no private content in the skill itself. Preview artwork is illustrative. For production, replace it or check the accompanying source notes. Keep the supplied copyright and font notices.
