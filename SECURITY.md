# Security

tasteskill is a set of instructions for a coding agent plus Node scripts that the agent runs in the project it is building. It installs nothing, has no package dependencies, no install step and no API keys, and sends no telemetry. This file lists everything the scripts run, fetch and write, and how to report a problem.

## Reporting a vulnerability

Please report it privately through GitHub's private vulnerability reporting: open the repository's **Security** tab and choose **Report a vulnerability**. Do not open a public issue for it. Include the version or commit, the steps to reproduce and what an attacker gains. You will get an answer in the advisory thread; a fix is released and credited there once it is ready.

## What runs automatically

One thing runs without being called: in Claude Code, the skill's frontmatter (`skills/taste-skill/SKILL.md`) registers a **Stop hook** that runs `scripts/gate.mjs --hook claude` when the agent finishes a turn.

- It looks for the gate only in the skill's own install places (`$CLAUDE_SKILL_DIR`, `$CLAUDE_PLUGIN_ROOT`, `~/.claude/skills`, `~/.agents/skills`) and, last, in the project's own `.claude/skills` or `.agents/skills` copy for a skill installed only there. No project file names code for it to run: an older `build.json` that names a `gate.mjs` is ignored, and the scripts start node only on files inside the skill's own folder (`scripts/lib/proc.mjs`).
- In a folder where no build is armed, it exits at once: it starts no browser, sends nothing and writes nothing.
- A build is armed only by the skill's own start step (`gate.mjs --start`, or `start.mjs deal` and `plan`, which write `.taste-skill/build.json`). In an armed folder the hook runs the checks below on the armed page, at most 9.5 minutes, and records the result in that folder's `.taste-skill/`.

Everything else runs only when the agent or you call a script.

The default 2.6 workflow does not arm a build. `direct.mjs` reads a short, non-sensitive description from the command line and uses the local direction library. It has no project writes or network calls. As with other command arguments, a shell may retain the argument in history.

`look.mjs` opens a trusted local HTML build (served from the page folder or the specified build root on 127.0.0.1, ports 5460–5479) or a supplied loopback development URL. The page can load its own network resources. Use trusted pages only. The checker samples rendered content and scroll positions, without clicking controls or submitting forms. Screenshots can contain private information. It writes them and a JSON report to `.taste-skill/look/` or a named subfolder there. With `--against`, it reads the supplied JSON report for layout, tone and color comparison.

`look.mjs --assets` reads up to 24 image files directly inside the named directory and renders them as images in a blank offline browser tab. It starts no project server. It skips hidden names, links and images over 12 MiB, and caps the total at 48 MiB. The local `sources.jpg` preview includes filenames. Treat it as private whenever the inputs are private.

## What it runs

Every child process is started from `skills/taste-skill/scripts/lib/proc.mjs`; no script runs a shell.

| Program | Started by | When |
|---|---|---|
| `node` (the running Node, on the skill's own scripts only) | `gate.mjs` (its checkers, linters and a watchdog per check, `scripts/lib/watchdog.mjs`), `start.mjs plan` (`assets/layout/deal.mjs`, `moments.mjs pick`, `effects.mjs pick`), `assets/backgrounds/check.mjs` (`start.mjs`) | when those scripts run; the gate also from the Stop hook in an armed folder |
| Chrome, Edge or Chromium, headless (`CHROME_PATH` or the usual install places) | `scripts/lib/browser.mjs`, for `look.mjs`, `shoot.mjs`, `consistency.mjs`, `perf.mjs`, `effects.mjs shot/perf`, `moments.mjs shoot`, `icons.mjs measure`, `assets/layout/check.mjs` and three maintainer scripts | when a check or a screenshot runs |
| `taskkill` (Windows only) | `scripts/lib/proc.mjs killTree` | to stop a process tree the skill itself started, by its PID |
| `ffmpeg`, when it is on the PATH | `photos.mjs fetch`, `photos.mjs grade` | to convert a downloaded photograph to WebP, make a hero's phone crop, and read and write a photograph's pixels for the grade (the originals kept in `assets/img/original/`); every input is opened as a file or the pipe only (`-protocol_whitelist file,pipe`), never as a URL |

## The browser

Chrome is started with `--remote-debugging-pipe`: the DevTools protocol runs over two pipes to the script that started it, and no debugging port is opened, so no other program on the machine can attach to it. Each run gets a fresh profile folder (in the OS temp folder, `$TASTE_SKILL_TMP` or the project's `.taste-skill`), removed when the browser closes; the browser is closed in a `finally` and stopped by its own PID if it does not exit.

## Local servers

A page is served to that browser over http, because Chrome runs no module script from `file://`. `scripts/lib/serve.mjs` is the only server:

- it listens on `127.0.0.1` only, on a port in the script's documented range (never 3000), for the length of the run (`effects.mjs serve` and `moments.mjs serve` until you stop them);
- it answers `GET` and `HEAD` only, and only requests whose `Host` is `127.0.0.1`, `localhost` or `[::1]`;
- it serves a file only when its real path, after the URL is decoded, `..` is resolved and every symbolic link and junction is followed, is inside the served folder or the skill's own `assets` folder; it serves no hidden file or folder (`.git`, `.env`), except `.well-known` and the hidden folders on the page's own folder path, there only (a page in `sub/.env/` never opens the project's `.env`); it opens the file without following a link where the system allows (`O_NOFOLLOW`) and checks the open file is the regular file it checked;
- the served folder is the page's folder, lifted only as far as the page's `../` links need and never above its project (the current folder, else the nearest folder holding `.taste-skill`, `.git` or `package.json`), by its real path too (a link on the way up never lifts it out), or `--root` when you give one. A page or root that a project's `.taste-skill/build.json` names counts only inside the project, so the Stop hook in a cloned project never serves the folders around it.

## What it fetches, and from where

Every request the scripts send goes through `skills/taste-skill/scripts/lib/net.mjs`, which refuses any host not in this table, checks every redirect, and gives each request a time (60 s) and a body size (32 MiB) unless the script names others (`bake.mjs`: 180 s and 128 MiB for one Overpass query).

### Requests the scripts send

Only on an explicit command; never from the Stop hook.

| Host | What and when |
|---|---|
| `commons.wikimedia.org` | `photos.mjs search`: the Wikimedia Commons search API (the search words are sent) |
| `upload.wikimedia.org` | `photos.mjs fetch`: a Commons photograph the build chose |
| `picsum.photos` | `photos.mjs fetch`: a photograph of the skill's library (Unsplash photographs served by Lorem Picsum) |
| `fastly.picsum.photos` | the same, where `picsum.photos` redirects |
| `cdn.jsdelivr.net` | `icons.mjs fetch`, `scan`, `check`: brand and file icons from npm and GitHub packages at pinned versions |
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

These appear in links, credits and namespaces; nothing is requested from them: `www.w3.org` (SVG namespaces), `unsplash.com`, `commons.wikimedia.org`, `creativecommons.org`, `www.openstreetmap.org`, `simpleicons.org`, `www.flickr.com`, `github.com` (credit and licence links), and `example.com`, `app.brand.example`, `127.0.0.1`, `localhost` (examples and the local server).

`tests/security-static.mjs` fails when a host outside these three lists appears in the skill's code or pages.

## What it writes, and where

- **The project**: the page and its assets when you ask for them (`photos.mjs fetch` and `grade`, `icons.mjs fetch`, `tools/share.mjs --icons`), and the skill's own state in `.taste-skill/` (`build.json`, `gate.json`, `gate-blocks.json`, the copy notes and plan, `history.json`, check reports and crops, `perf.json`).
- **Outputs you name**: `--out`, `--json`, `--save`, `--tiles` paths.
- **The OS temp folder** (or `$TASTE_SKILL_TMP`): browser profiles (removed after each run), the icon download cache (used only when it is the user's own folder), and reports of a check run on a URL.
- **The skill's own folder**: `.taste-skill/recent.json` inside the skill (where the installer's link points), the ids of the recent deals shared across projects on this machine (palette, pairing, hero, big moment, section patterns, photographs), so two builds do not start from the same deal; never a project's name, path or words. `--no-recent` leaves it out for one run, `TASTE_SKILL_RECENT=off` turns it off, `TASTE_SKILL_RECENT=<file>` or `--recent <file>` names another file. When it cannot be written the deal goes on without it.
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
