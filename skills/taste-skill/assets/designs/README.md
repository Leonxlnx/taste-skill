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

Search returns a short list. Use `--list --kind transition` to browse one family of work. To see the collection in a browser, run `--gallery`, open the printed loopback address and stop the process when done. Search, preview, switch to phone, scrub a transition, try keyboard input and change the content. Browser notes and pins stay in local storage on the same origin. Use a fixed available port with `--port` to return to them later.

Look first at the frame before the user moves. Two images that must be compared need a different treatment from an archive of thirty prints. A text effect cannot rescue a vague headline. If the task calls for a quiet reading surface, give it one.

## Fit the chosen part

1. Inspect `--show` for the actual inputs, bindings and defaults. Read the selected source. Bring real content, descriptive text, brand type, image rights and action handlers.
2. Keep the project's brand visible in the margins, crop, spacing and type scale. Take an ink, ground and accent from its identity or recurring material. If one image alone contains a saturated color, leave that color inside the image. Keep prose and controls legible across movement.
3. Build the state before movement and the destination first. The object of interest should survive both. Use a quiet boundary if the previous decision is complete. Let one movement explain one change.
4. Redraw narrow compositions around the key subject. Test 320px, 390px, the transition between compositions and desktop. Try a short list, the longest title, a reversal mid-action and reduced motion. Check that the host provides a measurable height and that the project's own controls still work.
5. Check every item, caption and credit after replacing photos. Update crop coordinates, outlines or registration points if the work depends on a silhouette. Check the behavior of custom overlays and every keyboard path.

## What an export contains

Open `preview.html` directly for a snapshot. Serve `index.html` over local HTTP for an editable test page. Import `index.mjs` for a native module or `Design.tsx` for React and Next.js. The adapter exposes the same typed settings, accepts a ref for replay and progress and mounts only on the client. Include a meaningful static fallback for server rendering. Keep essential headings, links and navigation available before the client starts. Use the generated `index.d.mts` and per-design README for the exact contract.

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
