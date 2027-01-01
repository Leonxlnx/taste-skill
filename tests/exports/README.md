# Verify exported components

The catalogue is a set of independently exportable folders. These optional developer checks use `filesFor`, the file builder behind `parts.mjs --take`. The standalone render checks fulfil requests in memory from the selected export. The gallery checks use the installed asset server on loopback and block remote requests. These checks use existing dependencies and leave the installed skill unchanged.

Start with `node tests/collection.mjs --all` for the dependency-free structural check. The checks below use Node 22 or newer and local development dependencies. The skill and preview users do not need to install them.

| Check | Local dependencies | What a pass says |
| --- | --- | --- |
| `browse` | playwright-core and a local browser | Search, filters, keyboard navigation, viewports, bookmarks and Markdown downloads work in English and German. Every distinct reference URL occurs in the directory. |
| `gallery` | playwright-core and a local browser | An isolated frame renders the selected study. Every path and byte in its real browser ZIP agrees with the CLI. |
| `plates` | playwright-core, a local browser and sharp | Produces the actual desktop frames for the gallery. Use `--all --out NEW_DIR` to review the images before updating the gallery. |
| `typecheck` | TypeScript 5.9, @types/react 19, @types/react-dom 19 | Every exported adapter and declaration compiles with strict settings, ES2022, React JSX runtime, bundler resolution and full library checking. |
| `board` | playwright-core 1.66 and a local browser | Six actual exports in a new temporary directory open over file URLs. Test the live preview, exact viewport dimensions, keyboard, mobile choice, restored state and exported shortlist. |
| `preview` | playwright-core 1.66 with Chromium, sharp 0.35 | The animated desktop preview and the narrow reduced-motion entry render content, resources load and the viewport has no horizontal spill. A near-uniform first frame gets a second check after the opening. |
| `react` | playwright-core 1.66 with Chromium, esbuild 0.27, react and react-dom 19 | The adapter bundles, mounts in React StrictMode, remounts with a new key and external progress, and unmounts without live observers, animation frames or leftover host contents. |

Run `node tests/section-studies.mjs` with just Node for the workbook rules. Use `node tests/exports/board.mjs chromium` for the offline board, with `firefox` and `webkit` as alternatives. The board test creates and removes its own temporary directory. The switches described below apply to the other checks.

Use an existing development environment or install the packages in a separate scratch directory. When using a separate folder, set `NODE_PATH` to its absolute `node_modules` path. Playwright uses its matching installed browsers. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an existing matching Chromium executable. Headless rendering requires WebGL for some designs.

Run from the root of the repository.

~~~sh
node tests/exports/typecheck.mjs
node tests/exports/preview.mjs
node tests/exports/react.mjs --only N28,N31,R196,T052
node tests/exports/preview.mjs --only N28,R196 --engine webkit --images --out thumbnails
~~~

TypeScript checks the full catalogue by default. Browser checks default to a selection across four kinds of output, including slower openings, a bundled worker and an embedded font. Use `--all` to run a complete browser pass. Select any comma-separated set with `--only`. Choose an installed browser via `--engine chromium`, `--engine firefox` or `--engine webkit`.

No report is saved unless `--out` names a **new directory** in an existing folder. For `preview`, images are only saved with both `--out` and `--images`. Run `node tests/exports/browse.mjs chromium` to check navigation and `node tests/exports/gallery.mjs --all` to check every ZIP. Check the exit code and inspect flagged rows. Visual contrast, typography, visitor interaction, original-source fidelity and integration with a specific framework still require a human or agent with a browser.
