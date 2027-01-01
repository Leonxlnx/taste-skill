# Security

Taste Skill contains instructions and local Node scripts. The scripts need no package install or API key and send no telemetry. If you install through the separate [skills CLI](https://github.com/vercel-labs/skills#telemetry), it sends anonymous usage data by default. Set `DISABLE_TELEMETRY=1` before running the CLI to disable its telemetry and security audit requests.

## Reporting a vulnerability

[Send a private report on GitHub](https://github.com/Leonxlnx/taste-skill/security/advisories/new). Include a version or commit, the affected install method, steps to reproduce and the impact. Remove credentials and customer data. Keep sensitive details out of public issues.

## What runs automatically

In Claude Code the full kit registers a **Stop hook** in `skills/taste-skill/SKILL.md`. It runs `scripts/gate.mjs --hook claude` when the agent finishes a turn. The compact ZIP has no hook.

- It looks for the gate only in the skill's own install places (`$CLAUDE_SKILL_DIR`, `$CLAUDE_PLUGIN_ROOT`, `~/.claude/skills`, `~/.agents/skills`) and, last, in the project's own `.claude/skills` or `.agents/skills` copy for a skill installed only there. No project file names code for it to run: an older `build.json` that names a `gate.mjs` is ignored, and the scripts start node only on files inside the skill's own folder (`scripts/lib/proc.mjs`).
- In a folder where no build is armed, it exits at once: it starts no browser, sends nothing and writes nothing.
- A build is armed only by the skill's own start step (`gate.mjs --start`, or `start.mjs deal` and `plan`, which write `.taste-skill/build.json`). In an armed folder the hook runs the checks below on the armed page, at most 9.5 minutes, and records the result in that folder's `.taste-skill/`.

Everything else runs only when the agent or you call a script.

The default 2.6 workflow does not arm a build. `direct.mjs` reads a short, non-sensitive description from the command line and uses the local direction library. With `--against` it also reads one local JSON report up to 2 MB. Only box positions at 1440px influence the alternative opening. No page text goes into the suggestion. It has no project writes or network calls. As with other command arguments, a shell may retain the argument in history.

The full install includes `workbook.mjs`. Its brief and replay inputs are local JSON. It creates a new `.taste-skill/workbook` folder for a draw, including project text in `plan.txt`. Keep that folder and your input private. `--library` writes an offline catalog in a new `.taste-skill/library` folder. This catalog uses only shipped data. No workbook mode contacts a server. A draw can store ten recent site and ten dashboard selections under `taste-book-<user>/` in the temporary folder, with short directory locks. Entries are numbers computed from built-in grid shapes, font and motion IDs. They contain no brief text or project paths. `--json` previews and `--replay` do not reserve new entries. An explicit `--seed` still takes recent selections into account. Use `TASTE_SKILL_RECENT=off` to skip this memory.

`style.mjs` uses the same local brief matcher. Its shortlist and draw make no requests. The command line can be visible in shell history. Keep secrets and client details out of it. A completed draw can record the last ten choices for sites and the last ten for dashboards in `taste-styles-26-<user>/recent.json` under the temporary folder. It keeps style, position, button treatment, color role, a number for the suggested image and name treatments, reading font and optional headline style IDs, a heading weight group and the selected number when using `--pool` or several `--image` options. For several `--image` options it also stores a number from 1 to 251 derived from the chosen file's byte count. This helps detect a repeated picture when the order changes. A single site draw with `--story` can also store six numbers derived from built-in layout, sequence, artwork, motion and footer IDs. It keeps no headings, labels, exact sizes, image data, filenames or project IDs. The folder contains a short-lived directory lock during a draw. A shortlist reads recent choices without reserving any. Pass `--fresh`, supply `--seed` or set `TASTE_SKILL_RECENT=off` to skip this memory entirely.

`style.mjs --start` writes a fragment and stylesheet inside a new `.taste-skill/start/` subfolder for each direction. Add `--type` to include one or two local Latin fonts in `font.css` and the matching licenses in `OFL.txt`. Existing starts stay in place. The brief stays out of these files. Public layouts include optional `menu.css` and `menu.js`. The script groups existing links inside `nav[data-ts-menu]` and reads layout dimensions locally. The `ledger-room` layout includes `table.js` for keyboard focus. The `foldout` layout includes `paper.css` and `paper.js` for interactive prints. `sampler` includes `fan.js` to connect prints with their buttons.

`cast.mjs` renders one short public name in a blank offline browser using the bundled fonts. It stores a WebP, HTML and CSS in a fresh folder under `.taste-skill/cast/`. The command may appear in shell history. The standalone editor includes the chosen words, proof, bundled fonts and notices. It can render edited versions in a local worker and export the web files as a ZIP on demand. With `--motion` a local script includes the alpha mask and a generated light chart. A worker runs fixed code from a Blob while the mark is in view. It receives image data and positions inside the mark. The still works if scripts or Blob workers are blocked.

`score.mjs` reads one trusted MP3 or WAV excerpt in the project (up to 12 MiB) and can check an optional still. It analyses the sound in a blank offline browser tab, without playback or microphone access. Its private output in `.taste-skill/score` or a numbered sibling includes labels, relative media paths and timing and frequency data. The preview links to the original files. It does not duplicate the media.

`rates.mjs` reads a local UTF-8 JSON file up to 16 KiB or uses its example. All supplied labels and counts remain in the new files under `.taste-skill/rates` or a numbered sibling. Filtering changes what the report shows. The original counts are still in the page. Use public data only. The generated view makes no network requests.

`glyph.mjs` lists the bundled Heroicons outlines offline. Selecting names rewrites `inline.html`, `glyphs.svg` and `Glyph.tsx` in `.taste-skill/glyphs/`. It accepts only names in the shipped set. It reads no project files and installs no packages.

`material.mjs` lists photo sets and mark IDs offline. Other commands can go online in both the full kit and the compact ZIP. Use public search terms only. The tool reads no project files. Each selection writes a fresh `.taste-skill/material` folder or numbered sibling with local images and `credits.json`. Chrome or Edge can draw a contact sheet of the previews in a blank offline tab. Check the source pages, subjects and rights yourself. The marks identify real tools and remain their owners’ trademarks.

`button.mjs` writes a local preview, CSS and an HTML fragment under `.taste-skill/button/`. Use public labels and destinations only. They appear in the files and may appear in shell history. The editor makes no requests, leaves the preview link local and can download the edited fragment and stylesheet together. The exported link uses the actual destination you specify. Verify it before use.

Adding `--title` or `--words` opens a blank offline browser tab to measure text. `--words` reads a local UTF-8 JSON file up to 8 KiB. The generated `proof.html` includes JavaScript and all supplied labels. The HTML fragment and its download include the title and any context that fits a slot. Use public text only or keep these files private. By default a proof remembers the lead photo’s dimensions. Load it in the tab to check the crop. With `--embed`, `proof.html` itself contains up to four re-encoded pictures from `--image`. It can show parts outside the visible crop. Keep it private. Changing the lead in the editor affects only the open tab. HTML and CSS downloads omit the photos.

`look.mjs` opens a trusted HTML file on an OS-assigned port on 127.0.0.1 or a supplied loopback development URL. When you pass a file, the server exposes the page folder or the specified `--root`. Use a folder containing only the build. Page scripts run and can load network resources. The default check resizes the viewport and scrolls the page. It does not activate controls. `--full` inspects the scroll layout. `--edges` also resizes around CSS breakpoints. `--against` reads a previous JSON report of up to 2 MB to compare layout, tone and color.

**Actions and recordings.** Use `--task` and `--motion` only with trusted offline HTML files, sample data and no live actions. Each `--task` reads one local JSON file with up to 24 steps, including up to eight visibility checks. The browser can tap, drag, scroll, type, press keys and reopen the same page in a new tab that shares storage. Up to three tasks run in separate browser contexts. A step can scroll to a link and read its text without opening it. Activation checks reject non-fragment links, password fields and submit buttons outside dialogs. `--motion` records a scroll or one task as WebP.

**Copy feedback.** With `--task`, add `--deny-copy` to simulate a blocked clipboard in the test page. A setup script rejects calls through `navigator.clipboard` and returns false for the document's copy, cut and paste commands. The JSON report marks the simulation. Test only trusted offline pages with public sample text. The simulation does not isolate arbitrary code or cover native keyboard shortcuts.

**Additional pages.** For trusted offline HTML, repeat `--also detail.html` up to five times to check named subpages at 320px with larger text. Supply paths relative to the first file. Each extra page opens in its own browser context. The check never discovers or follows links. Only the main page receives any requested input.

With `--task`, `--motion` or `--also`, the browser bypasses service workers and permits intercepted requests in the target tab only for GET or HEAD on the local server origin or a data URL. These limits **do not sandbox the page**. Custom event handlers can still run code. Keep secrets out of the build, test files and task input.

Treat `.taste-skill/look/` and its named subfolders as private whenever the inputs are private. They can contain screenshots, recordings, text, selectors, filenames and JSON reports. Check them before sharing anything. `--json` also prints a report.

The repository build command `node tools/pack.mjs` writes two versioned skill ZIPs under `.taste-skill/` in the current folder. It reads a fixed list of files from the repository and replaces ZIPs with the same names. `--help` prints usage without writing files. `--demos` also writes a separate `taste-demos` ZIP. The two example pages contain inline styles, JavaScript and a local font. The examples can copy text to your clipboard and save a poster on request. They do not submit orders or send email.

The optional repository tool `node tools/lineup.mjs` reads two to 26 explicitly supplied local JSON reports of up to 2 MB each. It replaces `.taste-skill/lineup.html` in the current folder. By default this offline page contains selected layout measurements, numeric type and solid control color values, and comparison results. It omits page text, input values, file paths and screenshots. Treat the measurements as private if the layout itself is private.

With `lineup.mjs --screens`, the tool also reads the matching `desktop.jpg`, `phone.jpg` or `<width>x<height>.jpg` beside each report. With `--pages` it reads these files and the joined `page.jpg` beside each report. Use trusted folders only. The limits are 156 opening screenshots, 2 MiB per JPEG and 64 MiB total including the joined images. A blank local tab decodes the files for comparison and makes smaller copies. The resulting page embeds these copies, including visible text and any private data on screen. Keep it private. No page code from the inspected sites runs.

`story.mjs` and `style.mjs --story` create a new folder under `.taste-skill/story/`. The command accepts an optional local UTF-8 notes file up to 32 KiB. Its text appears in `sequence.txt` and the editor. Treat those files and any downloaded ZIP as private. The editor can preview JPEG, PNG or WebP images you select locally. Image bytes and filenames stay out of the download. It can include the image ratio and points you choose. With `--embed`, `--story` and a requested scene (including `--scene auto`), `style.mjs` can store a private `scene.html` in the story folder. It can include the chosen re-encoded still and, for cut, wall, curtain and pairing, up to three more pictures, including areas outside the crop. Only that preview contains your pictures in the story folder. The storyboard editor, template and ZIP omit them. Keep private previews local. The optional `--carry` example also contains an inline drawing and local JavaScript. Transition code uses native browser APIs by default and can use existing GSAP globals. Nothing is installed or fetched.

`mascot.mjs` creates a new folder under `.taste-skill/mascot/`. It accepts a drawing in a limited JSON format up to 96 KiB. Files supplied on the command line appear in the generated editor and exports as drawing data. A drawing opened inside the editor stays in the tab until you save it. The editor exports local SVG, JSON, web files or Rive source. Keep private designs out of shared copies. The command never runs a Rive executable, connects to a service or reads signing keys.

`aperture.mjs` uses the same offline pipe for one trusted local still, up to 12 MiB and 50 MP. It writes the selection, a re-encoded preview, a scroll example, an editor and integration files to a fresh folder under `.taste-skill/aperture/`. Keep these private. Opening another photo in the editor only changes that tab. Saving a scene downloads an HTML file that includes the full preview and description. A mask never removes private content from an image. With `--mode studio --largest`, a suitable outline can also produce a turn preview. Its `turn.js` contains a copy of the re-encoded image. Treat the whole output as private.

`style.mjs` with `software --media ui --image … --embed` accepts one or two local screenshots up to 12 MiB and 50 MP each. The offline browser re-encodes them as `screen.webp` and optionally `screen-phone.webp`. The folder includes `screen.js` for the local viewer. Redact every screenshot before use. The files, proofs and optional comparison sheet can reveal information even when it appears small or is off screen. Keep the whole output private.

`wrap.mjs` accepts a trusted local JPEG, PNG, WebP or AVIF label up to 12 MiB and 50 MP. With `--shelf` these limits apply to each of two to four labels. A blank offline browser re-encodes every full label and renders a still. The images go into a new local folder with the viewer and any supplied product names and heading. Keep the whole folder private. Back and side copy is visible in the flat view. The optional update event takes a canvas or loaded image supplied by your page.

`score.mjs` analyzes a local mono or stereo MP3 or WAV excerpt in a blank offline browser tab. Use trusted excerpts of 0.25 to 90 seconds, up to 12 MiB. An optional local image has the same byte limit. The output contains relative media paths, your words and frequency measurements. It references the original media. Keep the folder private.

`relief.mjs` reads a local JSON file up to 12 MiB. It accepts a height grid or reads up to four adjacent SRTM tiles by name in the same directory. The generated view includes terrain data and stop positions. Even without labels a location can be recognizable. Use only locations you can publish.

`skyline.mjs` measures the edge of one named JPEG, PNG, WebP or AVIF (12 MiB, 50 MP) on a blank offline browser tab. `--exact` takes points alone and skips the browser. The new `.taste-skill/skyline*` folder contains CSS and JavaScript with your chosen name and the outline. It contains no photo bytes, paths or photo metadata.

`gallery.mjs` reads one local caption JSON file up to 32 KiB and 2 to 12 explicitly named JPEG, PNG, WebP or AVIF files up to 12 MiB and 50 MP each. It uses a blank offline browser tab to decode stills, measure color and re-encode WebP files. A new folder under `.taste-skill/` contains local HTML, CSS, JavaScript, licensed fonts, the supplied text and copies of the pictures. Keep that folder private. Image paths are supplied on the command line and stay out of the caption file and output.

`poster.mjs` runs a blank offline browser to measure the title and either a local still, a bundled drawing or a drawing JSON file in the same format as `mascot.mjs`. It writes a new folder under `.taste-skill/poster/`. The editor and web files include the title, alt text and re-encoded image or drawing. Edited copies stay in the tab until you download the local ZIP. Share only material you can distribute. Keep sensitive words out of shell history.

`pigment.mjs` works offline with literal colors. It writes one CSS file in a new folder under `.taste-skill/pigment/`. With `--json` it prints the colors without saving files.

Both `paint.mjs` and `style.mjs --start --image` sample trusted local stills on a blank offline browser tab. Use JPEG, PNG, WebP or AVIF files up to 12 MiB and 50 MP each. A start saves colors and, for some full scenes with text, CSS for contrast. Only `--embed` saves pictures in the proof. Source filenames stay out of these files. Filenames passed on the command line can be visible in shell history. The standalone color editor under `.taste-skill/paint/` embeds the first re-encoded image and title. Keep it private. A replacement image stays in the open tab. CSS downloads contain only colors and styling.

`--sheet` records only the openings generated in that draw, in the same offline session. It writes `sheet.jpg` and `index.html` under `.taste-skill/start/sheet/` or a numbered sibling. Both include rendered labels. With photos you must opt in using `--embed`. The comparison contains the visible crops and links to the local proofs. Keep all copies private. No project HTML or scripts are loaded.

With `--light`, the offline tab draws from the supplied hex colors. The start includes WebP files and embeds them in `proof.html`. A generated `light.js`, where present, includes the colors, shape and seed to animate on the finished page. It reads no files and makes no requests. Use public colors.

`gradient.mjs` takes colors and geometry on the command line. It writes two PNGs, a stylesheet, a JSON recipe and a standalone editor under `.taste-skill/gradient/`. The editor can download a new image or stylesheet on request. Sample text stays in that tab and is excluded from all exports.

`layout.mjs` uses a blank offline browser tab on the same pipe. It reads a trusted local raster file up to 12 MiB and optionally a bundled font. It writes the words, placements, a comparison and a local HTML editor under `.taste-skill/layout/`. The board contains a re-encoded preview of your picture, your text and the selected font with its notice. Keep private boards out of public folders. Edits live in that tab and export on request.

`look.mjs --assets` previews up to 24 local images, fonts and clips (including up to four MP4 or WebM files) in a blank offline browser tab. It starts no project server. It reads the named directory only, skips hidden names, links and files over 12 MiB, and caps the total at 48 MiB. Outputs include `sources.jpg`, `fonts.json` and `films.json` as applicable. `--cover` uses the image number and subject bounds you supply to write `cover.jpg` and `cover.json`. Originals stay unchanged.

## What it runs

Every child process is started from `skills/taste-skill/scripts/lib/proc.mjs`; no script runs a shell.

| Program | Started by | When |
|---|---|---|
| `node` (the running Node, on the skill's own scripts only) | `gate.mjs` (its checkers, linters and a watchdog per check, `scripts/lib/watchdog.mjs`), `start.mjs plan` (`assets/layout/deal.mjs`, `moments.mjs pick`, `effects.mjs pick`), `assets/backgrounds/check.mjs` (`start.mjs`) | when those scripts run; the gate also from the Stop hook in an armed folder |
| Chrome, Edge or Chromium, headless (`CHROME_PATH` or the usual install places) | `scripts/lib/browser.mjs`, for `look.mjs`, `layout.mjs`, `aperture.mjs`, `paint.mjs`, `poster.mjs`, `cast.mjs`, `style.mjs` with `--image`, `--title` or `--words`, `tools/lineup.mjs --screens` or `--pages`, `shoot.mjs`, `consistency.mjs`, `perf.mjs`, `effects.mjs shot/perf`, `moments.mjs shoot`, `icons.mjs measure`, `assets/layout/check.mjs` and three maintainer scripts | when a check or a screenshot runs |
| `taskkill` (Windows only) | `scripts/lib/proc.mjs killTree` | to stop a process tree the skill itself started, by its PID |
| `ffmpeg`, when it is on the PATH | `photos.mjs fetch`, `photos.mjs grade` | to convert a downloaded photograph to WebP, make a hero's phone crop, and read and write a photograph's pixels for the grade (the originals kept in `assets/img/original/`); every input is opened as a file or the pipe only (`-protocol_whitelist file,pipe`), never as a URL |

## The browser

Chrome is started with `--remote-debugging-pipe`: the DevTools protocol runs over two pipes to the script that started it, and no debugging port is opened, so no other program on the machine can attach to it. Each run gets a fresh profile folder (in the OS temp folder, `$TASTE_SKILL_TMP` or the project's `.taste-skill`), removed when the browser closes; the browser is closed in a `finally` and stopped by its own PID if it does not exit.

## Local servers

The full V3 collection includes an optional read-only gallery. `node scripts/browse.mjs` serves the installed `assets` folder. `--port` can set a fixed port from 1024 through 65535 except 3000. The gallery reads packaged files from its own origin, renders one sandboxed template at a time and builds downloads inside the browser. Bookmark codes use local storage. Clicking a reference takes you to the third-party source.

A page is served to that browser over http, because Chrome runs no module script from `file://`. `scripts/lib/serve.mjs` is the only server:

- it listens on `127.0.0.1` only, on an OS-assigned port or in the script's documented range (skipping 3000), for the length of the run (`effects.mjs serve`, `moments.mjs serve` and `browse.mjs` until you stop them);
- it answers `GET` and `HEAD` only, and only requests whose `Host` is `127.0.0.1`, `localhost` or `[::1]`;
- it serves a file only when its real path, after the URL is decoded, `..` is resolved and every symbolic link and junction is followed, is inside the served folder or the skill's own `assets` folder; it serves no hidden file or folder (`.git`, `.env`), except `.well-known` and the hidden folders on the page's own folder path, there only (a page in `sub/.env/` never opens the project's `.env`); it opens the file without following a link where the system allows (`O_NOFOLLOW`) and checks the open file is the regular file it checked;
- the served folder is the page's folder, lifted only as far as the page's `../` links need and never above its project (the current folder, else the nearest folder holding `.taste-skill`, `.git` or `package.json`), by its real path too (a link on the way up never lifts it out), or `--root` when you give one. A page or root that a project's `.taste-skill/build.json` names counts only inside the project, so the Stop hook in a cloned project never serves the folders around it.

## What it fetches, and from where

Every request the scripts send goes through `skills/taste-skill/scripts/lib/net.mjs`, which refuses any host not in this table, checks every redirect, and gives each request a time (60 s) and a body size (32 MiB) unless the script names others (`bake.mjs`: 180 s and 128 MiB for one Overpass query).

### Requests the scripts send

Only on an explicit command; never from the Stop hook.

| Host | What and when |
|---|---|
| `commons.wikimedia.org` | `photos.mjs search` sends search words, one public JPEG title with `--file` or one public category with `--series`. The `material.mjs` commands `search` and `series` send public words or a category. Its `set` and `photo` commands send at most eight numeric page IDs when the selection is unavailable locally. |
| `upload.wikimedia.org` | `photos.mjs fetch` gets a selected photograph. An online `material.mjs` selection gets up to 12 JPEG previews or eight chosen JPEGs. |
| `picsum.photos` | `photos.mjs fetch`: a photograph of the skill's library (Unsplash photographs served by Lorem Picsum) |
| `fastly.picsum.photos` | the same, where `picsum.photos` redirects |
| `cdn.jsdelivr.net` | `icons.mjs fetch`, `scan` and `check` use pinned packages. `material.mjs marks` gets up to eight SVGs from pinned versions of SVG Logos and LobeHub Icons and checks each file against a bundled SHA-256 digest before writing. A LobeHub mark includes its MIT notice. An exact `face.mjs` ID gets one pinned Fontsource Latin WOFF2 and its licence. A size check and a SHA-256 check over both files run before writing. Listing IDs stays offline. |
| `overpass-api.de` | `assets/components/fx-map/bake.mjs`: the streets around one place from OpenStreetMap, for a map (the coordinates are sent) |
| `overpass.kumi.systems` | the same, the other Overpass server `bake.mjs --endpoint` may name |
| `fonts.googleapis.com` | `type.mjs wordmark`, `features`: the Google Fonts stylesheet of one face (the family name, weight and axes are sent) |
| `fonts.gstatic.com` | the same: the TrueType file that stylesheet names, read for its glyph outlines |

`consistency.mjs` also reads the page it checks over http (the files it loads, the pages it links to), from that page's own origin only: the local server above, a local dev server, or a URL you give it.

### Hosts a checked page loads from

When a page is checked in headless Chrome (also from the Stop hook, in an armed folder), Chrome loads what the page references, like any browser. The skill's own kit and demo pages reference only these hosts:

| Host | What |
|---|---|
| `fonts.googleapis.com` | the Google Fonts stylesheet `start.mjs` prints for a page |
| `fonts.gstatic.com` | the font files that stylesheet names |
| `cdn.jsdelivr.net` | GSAP for a classic scene (`assets/scenes/classic/classic.js`, pinned version) and demo pictures |
| `picsum.photos` | demo photographs |
| `upload.wikimedia.org` | demo photographs |

A page you build may reference other hosts; Chrome loads those too.

### Hosts that are only named

`request.mjs` reads a short local public description and suggests a visitor task and reference codes. It writes nothing. `compose.mjs` reads the supplied JSON, local font files and their notices. A non-JSON run creates a new `.taste-skill/composition` folder using the local workbook. `depth.mjs`, `arrival.mjs` and `sequence.mjs` accept trusted loopback sites. They use the local task request restrictions in isolated browser contexts. `arrival.mjs` writes local screenshots and page measurements in a new directory you name. Use only a trusted build and keep any captured material private.

`parts.mjs` lists sources locally. Two map templates credit `tigerweb.geo.census.gov` and a third credits `www.naturalearthdata.com` in source comments. The ceramic label example links to the catalogue on `www.metmuseum.org` when a visitor follows an object link. The skill does not contact these hosts. The portable package keeps its media, examples, font licences and guide together in a fresh directory.

`button.mjs` uses `local.invalid` as a URL parser base for relative links. It never requests that address.

In the full install, `style.mjs --story` prints two design questions with public source links. The script makes no requests to these hosts and puts no links in the generated site. Following a link with an agent or browser is a separate web request. Treat external content as untrusted. Keep project details out of searches.

- `ankrahebergement.ca`, `www.havenconstructions.com.au`, `www.250broadway.com`, `www.bluefrontshibaura.com`, `baantepabkk.com`, `premium-barbershop.ca`, `gibraltarlighthouse.com`, `www.town.fukui-wakasa.lg.jp`
- `www.simplychocolate.dk`, `selvafragrances.com`, `electronicmaterialsoffice.com`, `www.duten.com`, `tonal.com`, `vaonis.com`, `madegood.space`, `pangrampangram.com`
- `fineacts.co`, `www.csarts.pt`, `mathaf.org.qa`, `pedagogiaparma.it`, `about.nike.com`, `offsite.attio.com`, `www.landofride.com`, `www.billionoysterproject.org`
- `www.baseline.agency`, `labs.griflan.com`, `hept.tokyo`, `www.studyhall.design`, `www.studio-merge.com`, `griflan.com`, `arcord.studio`, `lorenzi.world`
- `booleansequence.niceunderground.xyz`, `timbrik.com`, `neverjustabuilding.org`, `www.morethanequal.com`, `www.marble-imaging.de`, `beevrac.fr`, `www.contentarchitecture.dev`, `north.cloud`
- `www.firstchair.app`, `womp.com`, `jitter.video`, `tldraw.dev`, `shapefest.com`, `www.gitbook.com`, `polypane.app`, `liveblocks.io`
- `cal.com`, `reapi.ai`, `www.inngest.com`, `www.sanity.io`, `www.mux.com`, `www.tinybird.co`, `clerk.com`, `www.svix.com`
- `www.infinity9.com`, `gross-zerkleinerer.de`, `www.akrich-savary-avocats.com`, `almosthuman.tech`, `sailracing.com`, `www.centerseat.ai`
- `ente.com`, `aim.obys.agency`, `proartfilms.co`, `jozue.fr`, `www.chetwoods.com`, `snapa.sites.uprock.pro`
- `dcspaces.co.uk`, `www.terakawaoffice.com`, `www.aaronbrimhall.com`, `intraprenoer.de`, `pre-stealth.com`, `beamy.xyz`
- `structureengineering.com.au`, `baarro.com`, `indx.co`, `randolphscottbell.com`, `altamedfoundation.org`, `citadelgroup.org`
- `inkfishnyc.com`, `terminal-industries.com`, `grids03.obys.agency`, `azimuteresidencial.com.br`, `relevovinco.com`, `www.kerny.io`
- `mindmarket.com`, `alexandracapitanescu.com`, `www.idealworks.com`, `www.bcgbuildingdesign.com.au`, `endcap.design`, `superlist.craftedbygc.com`
- `nualt.fr`, `velourproductions.com`, `www.miljofyrtarn.no`, `www.paragonproductions.co`, `fundaacps.org`, `www.streathersdaynessmith.co.uk`

The remaining names appear in links, credits, namespaces and examples. They include `www.w3.org` (SVG namespaces), `unsplash.com`, `commons.wikimedia.org`, `creativecommons.org`, `www.openstreetmap.org`, `simpleicons.org`, `www.flickr.com`, `github.com` (credit and licence links), and `example.com`, `app.brand.example`, `127.0.0.1`, `localhost` (examples and the local server).

`tests/security-static.mjs` fails when a host outside these three lists appears in the skill's code or pages.

## What it writes, and where

- **The project**: the page and its assets when you ask for them (`photos.mjs fetch` and `grade`, `icons.mjs fetch`, `tools/share.mjs --icons`), and the skill's own state in `.taste-skill/` (`look/` for the local previews above, `build.json`, `gate.json`, `gate-blocks.json`, the copy notes and plan, `history.json`, check reports and crops, `perf.json`).
- **Outputs you name**: `--out`, `--json`, `--save`, `--tiles` paths.
- **The OS temp folder** (or `$TASTE_SKILL_TMP`): browser profiles (removed after each run), the icon download cache (used only when it is the user's own folder), recent style IDs and their lock as described above, and reports of a check run on a URL.
- **The skill's own folder in the older deal workflow**: `.taste-skill/recent.json` inside the skill (where the installer's link points), the ids of the recent deals shared across projects on this machine (palette, pairing, hero, big moment, section patterns, photographs), so two builds do not start from the same deal; never a project's name, path or words. `--no-recent` leaves it out for one run, `TASTE_SKILL_RECENT=off` turns it off, `TASTE_SKILL_RECENT=<file>` or `--recent <file>` names another file. When it cannot be written the deal goes on without it.
- **Nothing else in your home folder.**

Every write goes through `skills/taste-skill/scripts/lib/files.mjs`, which never follows a symbolic link or junction: output folders are made one level at a time and a link on the way is refused, and a file is written to a new temporary file beside it and renamed over the name, so a link committed in a repository at `.taste-skill`, `report.json` or an output folder cannot make a script write outside it.

## What the checks run in the page

The checkers send their measuring code to the page in the browser (the DevTools protocol's `Runtime.evaluate`), as any browser automation does. Neither the scripts nor the kit use `eval` or `new Function`.

## Tests

`tests/security-static.mjs` (no browser, no network; it runs in the repository's CI) fails when a server lacks the root check, a browser is started with a TCP debugging port, a script writes a file without the link check, a host outside the lists above appears, a child process is started outside `scripts/lib/proc.mjs`, or `eval` or `new Function` appears. It also runs the server against a link out of its folder, a sibling folder and encoded `..`, the writes against linked folders and files, the Stop hook in folders with no build armed, and a project whose `build.json` names a counterfeit gate.

## Known limits

- A checked page runs its own scripts in headless Chrome and can reach the network, as it would in any browser; the checks give it no other access to the machine.
- A repository that commits an armed build (`.taste-skill/build.json`) gets its page checked when a session stops in it in Claude Code; the checks run under the limits above.
- A write to a path outside the project and the temp folders (an absolute `--out` you name) is checked from its deepest existing folder: folders above it that are links (as `/tmp` is on macOS) are taken as you gave them.
