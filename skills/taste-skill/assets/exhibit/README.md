# Exhibit

Use this for a real set people need to explore. A portfolio can open a jacket to its track list. A map can turn to show the timetable printed on its reverse. Keep unrelated views as separate works. For one picture and its details try [Panels](../panels/README.md).

From the project directory, point `<skill>` at the Git checkout's `skills/taste-skill` folder.

```sh
node <skill>/scripts/exhibit.mjs --layout ring --seed 38
```

Open the printed file. Choose 3 to 24 front views together. Select a work to add a reverse. Set its name and describe each side. Save the starter for a working HTML page, React component, TypeScript definitions and data. The editor runs locally. Its sample prints only demonstrate the camera.

To skip the editor, put `works.json` next to trusted photos. Keep paths relative and inside that folder. Each `second` is optional.

```json
{
  "title": "Station prints",
  "works": [
    { "name": "Night train", "src": "night.jpg", "alt": "A black locomotive against a yellow moon",
      "second": { "name": "Departures", "src": "back.jpg", "alt": "Departure times printed on the back of the poster" } },
    { "name": "The coast", "src": "coast.png", "alt": "A red train crossing a bridge" },
    { "name": "Platform 7", "src": "dawn.webp", "alt": "The first train through the station at dawn" }
  ]
}
```

```sh
node <skill>/scripts/exhibit.mjs --set works.json --layout wall --ratio 4:3 --fit contain
```

Choose the table to see prints in rows, the wall to browse a panorama or the ring to encircle a short name. On small stages the table tries different row counts and a shallower angle to keep the back row usable. If distant targets still shrink too much, the camera falls back to the wall. Use the actual layout in `data-exhibit-layout` when labeling a switch. A seed fixes the angle. The frame accepts 1:2 through 9:4. Fit with `contain` to preserve edges or `cover` for full frames. Inspect the crop and put any essential details in text.

Use local PNG, JPEG or WebP up to 8 MB and 24 megapixels each, 40 MB total. The browser editor accepts up to 120 megapixels in one selection. **The starter includes original files and their metadata.** Check rights, credits and privacy before sharing. Only use images you can redistribute with the site.

## Wire it to another section

Copy `ExhibitView.tsx`, `exhibit.css`, `exhibit.mjs`, `exhibit.d.mts` and `works.json` from the generated folder. Serve the photos at the paths in the data. In a React client component, pass the current work into the rest of the page.

```tsx
const [choice, setChoice] = useState<Selection>({ index: 0, side: 'index', layout: 'table', back: false })
return <>
  <Exhibit {...collection} layout="table" ratio={4 / 3} seed={38}
    selection={choice} onChange={setChoice} className="prints" />
  <a href={details[choice.index]}>Read about {collection.works[choice.index]?.name}</a>
</>
```

Import `useState` from React, `Exhibit` from `./ExhibitView`, `type Selection` from `./exhibit.mjs` and `collection` from `./works.json`. Provide a detail URL for each work. Change the frame with `--te-size`, `--te-fit`, `--te-point`, `--te-mount`, `--te-shadow` and `--te-focus` on the section. Translate previous, next, flip and all with the `labels` prop.

For plain HTML, copy the section and CSS from the starter. Mount `exhibit(section, options)` once. Call `show(index, 'front')`, `flip()`, `close()` or `arrange('ring')` to link a selection. Use `onError(index, side)` for a failed image and `destroy()` on removal. Each front remains a normal link without the driver.

For a gallery of large photographs, pass `preview` and `src` on each side in the React app. Both files should use the same crop. Keep the original in `src`. The grid uses the smaller file until someone opens a side, then upgrades that view when the full image decodes. Only two images retain their large sources. Existing `picture` and `srcset` sources keep their native behaviour.

```tsx
const print = {
  name: item.title,
  src: item.highRes, preview: item.thumb, alt: item.description,
  second: { name: item.reverseTitle, src: item.back, preview: item.backThumb, alt: item.reverseDescription }
}
```

With plain HTML, set the small URL in `src` and the corresponding full URL in `data-exhibit-full` on the image. Use trusted local files. A failed upgrade leaves its preview visible and calls `onError`. These optional fields belong to the component. The offline editor and the local JSON importer export self-contained files as before.

Check arrows, Enter, Escape, swipe, the reverse and reduced motion. Run `node tests/exhibit.mjs` from the repository root for offline browser and projection checks.
