# Source-backed components

Run from the skill folder. Node 22 or later reads the local files. The collection needs no account, image generator, browser extension or external web request.

~~~sh
node scripts/parts.mjs --groups
node scripts/parts.mjs --find "photo reel"
node scripts/parts.mjs --find "Tastatur"
node scripts/parts.mjs --list --group field --limit 8
node scripts/parts.mjs --list --site "Mistral AI"
node scripts/parts.mjs --list --preferred
node scripts/parts.mjs --find "focus" --type text
node scripts/parts.mjs --list --type layout
node scripts/parts.mjs --show N28
node scripts/parts.mjs --take N28 --out ./matrix
node scripts/parts.mjs --take T001 --text "Eine Zeile" --out ./focus
node scripts/parts.mjs --sources
~~~

Add `--json` for machine-readable results. The [full index](parts.json) keeps the original observation, source page and adaptation together. The default search covers 501 components. Separate filters cover 16 layout studies and 100 text motions. The seven starred studies came from the initial review. More specialized entries are labelled. The older [study archive](../studies/README.md) is separate. Its reference count is never added to these totals.

### Browse the full collection

Run `node scripts/browse.mjs` from the full V3 skill folder. Open the printed local URL. Append `?lang=de` or `?lang=en` to choose a language. The original study titles, observations and code stay in English. A direct link such as `#N28` opens that study. Append `?set=M04,N28,T052` for a mixed selection of up to 64 study codes. This does not change bookmarks.

- Search names, brands and codes. Press `/` to focus the search field. Select a category or restrict the results to award winners, Mobbin or official pages.
- Click a study to try it. Fit uses the space available. The other views render at 1280 × 800 and 390 × 844. Replay restarts it. Left and right move through the results and Escape closes the preview.
- Download ZIP returns the same template files as `--take`, including source notes and licences. Start with `preview.html` and follow the package README for a live project.
- Bookmark any study. Saved keeps the codes in this browser on this port. Save list gives you a Markdown file with the observed behavior, adaptation, commands and direct source URLs. For one to twelve entries it also includes one command to build a standalone comparison board. Sources opens a searchable directory with a separate export of all matching entries.
- Use `--port 47644` for the same local address across runs. Press Ctrl+C to stop the server. It serves only the skill’s assets and requires no account. A source link opens the original external page only when clicked. Some original references require access to Mobbin.

The stills in `explore/plates` are screenshots of the local export previews. The gallery applies search and category selection patterns studied in the [Framer component library](https://www.framer.com/marketplace/components/) and [Vercel templates](https://vercel.com/templates). It reuses the project wordmark, the included Archivo font and the [Lucide licence](board/lucide-LICENSE.txt).

### Match a workbook to the collection

Use the same kind and JSON as the workbook. The file stays local. Run from a project folder with a path to the skill scripts.

~~~sh
node "SKILL/scripts/parts.mjs" --brief product --file brief.json
node "SKILL/scripts/parts.mjs" --brief product --file brief.json --out ./proposals
node "SKILL/scripts/parts.mjs" --board R234,A03,N30,T024 --out ./comparison
~~~

The first command is read-only. Add `--json` to get an object with `sections` and `board`. Each section uses its original row number, role, available material, number of views and whether the same selection continues there. It gives a reason to inspect one reference, sometimes a replacement, or a reason to keep the view plain. A type treatment or a layout is a separate option. The default `board` list prioritises the individual objects. There is room for twelve studies. Inspect later rows and alternatives by code.

The other commands create **new directories**. Open `index.html` without a server. Select a row, try the preview, switch widths, replay it and compare the adaptation with the source observation. The source links go online only if opened. Only one preview runs at a time. Use **Keep** to mark options, then **Save list** to download a Markdown file with the kept IDs, source links and paths. The current row, preview width and kept IDs live in the URL fragment. Share the folder and the list together. Moving the HTML file alone breaks its relative paths.

Each `parts/CODE/` is the same self-contained HTML and React package as a single `--take`. Read its `SKILL.md`, the editable example and notices. Only move selected packages or needed files into the product. Keep the comparison tool, briefs and draft captures private.

- Different rows can have different materials. A list of times should not inherit the hero's ten images. A product scale comparison needs real measurements. An illustrated calendar cannot validate a booking.
- Treat the suggestions as evidence to inspect. The matcher cannot see whether two photos actually align or whether a stated benefit is true. Its example content is still the catalogue sample. Replace it with cleared material and verify behaviour in the target design.
- Keep the alternatives separate. A single implementation can carry several views. An empty board means that no useful study matched. Read the row again or use a precise search. Do not invent a task to fill the gap.
- With `motion: "still"`, use the final composition only. The comparison tool intentionally shows the underlying examples. Follow the actual device motion preference in the product and test both modes.

### Select for a task

- A component represents an object, relationship or change a visitor needs. Start with a material, a visitor action or a placement. A button or a site-wide block alone is a different scale.
- A layout is a study of where content sits and how the visit progresses. Recompose around the actual work. Skip editing interfaces on the public page.
- A text motion has one legible resting state. Keep the existing typeface. Use a short movement linked to the change in meaning. Avoid making a visitor wait to read an instruction, address, price or schedule.
- Treat a source as evidence for one interaction. Inspect the live original if available and record what changed. Respect each work’s rights. A source link is never a licence to reuse assets.

### Take one

Use `--out` with a **new folder**. Open `preview.html` directly to inspect the packaged starting point. That snapshot stays fixed. Edit the working version, render both widths and keep the result that fits this job. Each package includes local instructions, implementation, declarations, licences and a `reference.json` record.

For React or Next.js, import the package's `Component.tsx`. A server page can render its defaults or supply plain serializable options. Read the exported `example` object inside a client component when adapting nested fields or supplying callbacks. Keep options stable between renders. Check how the framework emits local asset URLs. For plain HTML serve the exported directory, edit `example.json` and revisit `index.html`. Use a real local server for module imports. Read `designs/<id>/index.d.mts` for the available controls. Call the disposer on route change.

Text exports use `settings.json`, `replay.mjs` and `Component.tsx`. Where included, `live.js`, `title.mjs` and `LiveTitle.tsx` can act directly on the existing heading. Follow the individual guide. Use the actual host type. Keep a plain text fallback and test the end frame.

### Keep the whole visit coherent

1. Replace example content, links, fonts and imagery with material you can publish. Use the component’s lists to change item counts. Preserve meaningful labels for keyboard and assistive technology. Keep only the faces and assets actually used.
2. Connect a changing part to the page state. Select a different item and verify that the title, image, price, route, saved file or share target changes with it. Clear stale state after navigation and respect reduced motion.
3. Judge mobile and desktop in the actual page. Verify the opening, middle, exit, reverse and static state. A standalone preview is insufficient evidence of fit.

The optional exports keep the media licences for the supplied examples. Check `credits.json`, `PHOTO.txt`, model notices and font notices whenever present. A few local files are shared with the sibling study archive by exact path. Copy the full skill together or use the individual package exporter.
