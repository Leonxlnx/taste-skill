**English** · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [Français](README.fr.md) · [Deutsch](README.de.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/taste-skill-wordmark-dark.png" />
    <img src="assets/taste-skill-wordmark.png" alt="Taste Skill" width="340" />
  </picture>
</p>

<p align="center">
  <a href="https://tasteskill.dev" title="Visit tasteskill.dev"><img src="https://img.shields.io/badge/website-tasteskill.dev-24292f?style=flat" alt="Visit tasteskill.dev" /></a>
  &nbsp;
  <a href="https://tastecode.dev" title="Visit tastecode.dev"><img src="https://img.shields.io/badge/new-TasteCode-ff6b00?style=flat" alt="New: TasteCode" /></a>
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-24292f?style=flat&amp;logo=github&amp;logoColor=white" alt="MIT License" /></a>
  &nbsp;
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/changelog-view-24292f?style=flat" alt="Changelog" /></a>
</p>

## V3 development branch

**[Try five independent briefs with your coding agent](V3.md)** · [Skill instructions](skills/taste-skill/SKILL.md) · [Component library](skills/taste-skill/assets/collection/README.md)

From an empty workspace, use Git and Node 22+ to get the full V3 kit and prepare five separate project folders.

```sh
git clone --depth 1 --single-branch --branch v3-dev https://github.com/Leonxlnx/taste-skill.git taste-v3
node taste-v3/tools/start-five.mjs
```

The checkout is a single local installation for all five sites. Each new session follows its own `TASK.md`. The branch contains 501 components, 100 text effects and 16 layout studies. For a different project point your agent at `taste-v3/skills/taste-skill/SKILL.md` and give it your brief.

---

## Stable release

The installation commands below describe the [stable release](https://github.com/Leonxlnx/taste-skill/tree/main). Use the branch command above to test V3.

**Taste Skill 2.6** helps your coding agent design and build websites, portfolios and dashboards. Give it a brief and your assets. It picks a layout, writes the copy and checks the result in a browser.

```sh
npx skills add Leonxlnx/taste-skill
```

Choose `design-taste-frontend` for design. It includes the writing guide. Choose `taste-copywriting` for writing on its own.

<p align="center">
  <img src="examples/v2.6/launch/tracewell.webp" width="49%" alt="Tracewell pairs a question about a slow request with a folded glass graphic" />
  <img src="examples/v2.6/launch/rimshot.webp" width="49%" alt="Rimshot drum machine with a custom wordmark and an orange waveform" /><br />
  <img src="examples/v2.6/launch/late-rally.webp" width="49%" alt="Late Rally table tennis night with a hand-drawn player on a blue court" />
  <img src="examples/v2.6/launch/haus-august.webp" width="49%" alt="Haus August guesthouse framed by two Alpine interiors" />
</p>

<details>
<summary>See the phone layouts</summary>

<p align="center">
  <img src="examples/v2.6/launch/tracewell-phone.webp" width="24%" alt="Tracewell pairs a question about a slow request with a folded glass graphic" />
  <img src="examples/v2.6/launch/rimshot-phone.webp" width="24%" alt="Rimshot drum machine with a custom wordmark and an orange waveform" />
  <img src="examples/v2.6/launch/late-rally-phone.webp" width="24%" alt="Late Rally table tennis night with a hand-drawn player on a blue court" />
  <img src="examples/v2.6/launch/haus-august-phone.webp" width="24%" alt="Haus August guesthouse framed by two Alpine interiors" />
</p>

</details>

[Motion, prompts and credits](examples/v2.6/launch/README.md) · [Install options](#install) · [Taste Copywriting](skills/taste-copywriting/SKILL.md)

<p align="center">
  <a href="https://tastecode.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme-tastecode-dark.webp" />
      <img src="assets/readme-tastecode.webp" alt="TasteCode is here. Taste Skill as a desktop app, with a design agent built in. Free and open source. Download at tastecode.dev" width="100%" />
    </picture>
  </a>
</p>

<h3 align="center">Sponsors</h3>

<table align="center">
  <tr>
    <td align="center" width="104">
      <a href="https://serpapi.com/?utm_source=tasteskill">
        <img src="assets/sponsors/serpapi-icon.svg" alt="SerpApi" width="72" height="72" />
      </a>
    </td>
    <td><a href="https://serpapi.com/?utm_source=tasteskill"><strong>SerpApi</strong></a> · SerpApi is the world's leading provider of search data, pioneering APIs that turn search engine results into structured, developer-ready information.</td>
  </tr>
  <tr>
    <td align="center" width="104">
      <a href="https://interfaces.dev/?utm_source=tasteskill&utm_medium=sponsorship">
        <img src="assets/sponsors/interfaces-dev-icon.webp" alt="Interfaces" width="52" height="52" />
      </a>
    </td>
    <td><sub><a href="https://interfaces.dev/?utm_source=tasteskill&utm_medium=sponsorship"><strong>interfaces.dev</strong></a> · A design engineering magazine by <a href="https://github.com/jakubkrehel"><strong>Jakub Krehel</strong></a></sub></td>
  </tr>
  <tr>
    <td align="center" width="104">
      <a href="https://reactbits.dev">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/sponsors/reactbits-icon-dark.svg" />
          <img src="assets/sponsors/reactbits-icon-light.svg" alt="React Bits" width="52" height="52" />
        </picture>
      </a>
    </td>
    <td><sub><a href="https://reactbits.dev"><strong>React Bits</strong></a> · animated React components for creative interfaces</sub></td>
  </tr>
  <tr>
    <td align="center" width="104"><a href="https://img.ly/"><img src="assets/sponsors/imgly-logo.svg" alt="IMG.LY" width="52" height="52" /></a></td>
    <td><sub><a href="https://img.ly/"><strong>IMG.LY</strong></a> · CreativeEditor SDK</sub></td>
  </tr>
  <tr>
    <td align="center" width="104"><a href="https://www.sent.dm"><img src="assets/sponsors/sentdm.png" alt="Sent.dm" width="52" height="52" /></a></td>
    <td><sub><a href="https://www.sent.dm"><strong>Sent.dm</strong></a> · messaging APIs for SMS, WhatsApp, and RCS</sub></td>
  </tr>
</table>

<p align="center"><sub>Want to sponsor? Send an inquiry to <a href="mailto:leon@tasteskill.dev">leon@tasteskill.dev</a></sub></p>

## Try 2.6

**Example prompt**

> Use Taste Skill to build a site for our Friday table tennis night in Manchester. Show first-timers when to come and what to bring. Make it easy to book from a phone. Use the poster I attached.

You can [install with your agent](#install) or download a ZIP and unpack it locally.

- [Design skill with the writing guide](https://github.com/Leonxlnx/taste-skill/releases/download/v2.6.0/design-taste-frontend-2.6.0.zip)
- [Writing only](https://github.com/Leonxlnx/taste-skill/releases/download/v2.6.0/taste-copywriting-2.6.0.zip)
- [Two interactive demos](https://github.com/Leonxlnx/taste-skill/releases/download/v2.6.0/taste-demos-2.6.0.zip)
- [SHA-256 checksums](https://github.com/Leonxlnx/taste-skill/releases/download/v2.6.0/SHA256SUMS.txt)

To build the two compact ZIPs yourself, use Git and Node 22+.

```bash
git clone --depth 1 --branch v2.6.0 --single-branch https://github.com/Leonxlnx/taste-skill.git taste-26
cd taste-26
node tools/pack.mjs
```

For a new project, unpack the resulting `.taste-skill/design-taste-frontend-2.6.0.zip` and point your agent at its `SKILL.md`. This small build contains the current instructions, writing guide, style selector, ten short design guides, offline design tools, local browser review, optional fonts and licenses. No global installation, account, API key or package install is required. The full clone also contains the earlier kit, assets, sub-skills and Claude Stop hook. You can point an agent directly at `skills/taste-skill/SKILL.md` there. Existing 2.5 kit builds should use the full clone.

**On the development branch**, run `node <skill>/scripts/material.mjs` to list photo sets and brand IDs offline. Try `set espresso` to compare photographs, `photo 99398571` to get one or `marks python typescript` for language tabs. These choices may go online. Keep the credits and review the [network details](SECURITY.md#requests-the-scripts-send).

**Try a typeface with your own words.** Run `node "<skill>/scripts/face.mjs"` for the offline list of variable fonts. Pick one ID, for example `node "<skill>/scripts/face.mjs" archivo`. This downloads the pinned Latin WOFF2 and license. Use `proof.html` to fit a real heading, check the narrow version and keep the license with the font.

For writing on its own, unpack `.taste-skill/taste-copywriting-2.6.0.zip` and point your agent at the included `SKILL.md`. This package contains [Taste Copywriting](skills/taste-copywriting/SKILL.md) and its license. It needs no browser or scripts. The design package already includes the same writing guide.

To try the two working examples without installing a skill, add `--demos` to the build command. Unzip `.taste-skill/taste-demos-2.6.0.zip` and open either [demo](examples/v2.6/README.md#try-both-demos-offline) in a browser.

The scripts use **Node 22+** and **Chrome, Edge or Chromium**. Set `CHROME_PATH` for a nonstandard browser location. The checked page runs its own scripts and may load network assets. Only check trusted local projects. Keep screenshots private when a page contains private information. See [SECURITY.md](SECURITY.md).

## Install

Run this in your project and choose your agent. For [Taste Copywriting](skills/taste-copywriting/SKILL.md) alone, use `--skill taste-copywriting` instead.

```bash
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
```

That installs the skill with the [`npx skills`](https://github.com/vercel-labs/agent-skills) CLI.


<details>
<summary>Claude Code plugin</summary>

Run these inside Claude Code. The skill is namespaced under `taste-skill:`, so it does not collide with your other skills.

```
/plugin marketplace add Leonxlnx/taste-skill
/plugin install taste-skill@taste-skill
```

`/plugin update` upgrades it later. On claude.ai, add the repository as a marketplace under **Customize > Plugins > Manage marketplaces** (`https://github.com/Leonxlnx/taste-skill`) and install taste-skill from it. The compact package excludes the full kit’s templates, asset library and hook.

</details>

<details>
<summary>Codex plugin</summary>

```bash
codex plugin marketplace add Leonxlnx/taste-skill
codex plugin add taste-skill@taste-skill
```

Start a new Codex session afterwards so the skill is loaded.

</details>

<details>
<summary>Pi Agent</summary>

Install the skill with Pi's package manager:

```bash
pi install git:github.com/Leonxlnx/taste-skill
```

Start a new Pi session or run `/reload` in an open session. Use `/skill:design-taste-frontend` to invoke the skill explicitly.

For the compact package, run the browser check directly. The Claude hook applies only to builds using the full kit.

</details>

<details>
<summary>From a clone, linked instead of copied</summary>

From a clone, `./install.sh` links both design and copywriting into Claude Code. Use `--codex` for Codex or `--all-agents` for both. Run `./install.sh --list` to see the names. To link just one skill, append its name. For example, `./install.sh --codex design-taste-frontend` links the design skill. `./install.sh --codex --uninstall design-taste-frontend` removes that link. Git Bash can use a directory junction on Windows. Local folders and links to other checkouts stay in place.

</details>

Already have the skill? Run the install command again; the install name did not change. Looking for one of the older skills? See [Moved skills](#moved-skills).

## How 2.6 works

**Give it the job and material.** For example, a studio needs to allocate two recording rooms without double-booking. The operator must be able to move a session and recover from a conflict. That calls for a working dashboard. A website selling the same studio’s services has a different purpose and needs a different design.

**Write the opening for the chosen subject.** On a public page, keep the heading and any explanation together. A guesthouse can show one room and link to a comparison. A software page can show one result and lead to the working sample. Keep prices with their terms and controls with the result they change. See [the opening tests](tests/field/hero.md).

[Taste Copywriting](skills/taste-copywriting/SKILL.md) works on its own for web copy, navigation and product states. The design skill includes the full [writing guide](skills/taste-skill/references/writing.md) in both the repository and the compact package.

**Build the middle first.** A guest looking at a room wants to know what they can see from the window. Take them through the door, then let them choose that room. A developer deciding whether to use an API can follow the same three values from an email to a JSON response. Let them change the email and copy the new result.

Try either brief from a project folder. Replace `<skill>` with your local skill path. These commands create files in `.taste-skill/`. You can preview the motion with the included artwork before adding your own.

```sh
node "<skill>/scripts/style.mjs" place "Small hotel with room bookings, a garden and a lake" --from auto --media photo --views 8 --pool 2 --start --type --story --scene auto --seed 31
node "<skill>/scripts/style.mjs" software "API for developers extracting fields as JSON" --from auto --media ui --start --type --story --seed 16
```

Open `chapter.html` in the story folder the command prints. Scroll slowly in both directions. The first example moves through two views of a place. The second picks up matching fields and leaves behind the rest of the message. Drop `--seed` for a new draw.

`--from auto` draws from up to five compatible directions. Use `--views 8` when you have eight usable pictures on the whole page. Here just two could lead, so `--pool 2` keeps the opening choice between them. To supply the two candidates, replace `--pool 2` with two `--image` flags.

<details>
<summary>Commands, design tools and browser checks</summary>

**Inspect supplied images, fonts and clips.** From your project, replace `<skill>` with the path to the skill folder. Point the command at your material before laying out the page.

```bash
node "<skill>/scripts/look.mjs" --assets images
node "<skill>/scripts/look.mjs" --assets fonts --name type
node "<skill>/scripts/look.mjs" --assets footage --name film
```

Open `.taste-skill/look/sources.jpg` to see the uncropped work with filenames and dimensions. Check the extremes of shape and scale, choose the sequence and identify details that deserve a closer view. The preview takes up to 24 files directly in that folder, 12 MiB each and 48 MiB in total. Keep private previews local.

The second command shows the actual type in `.taste-skill/look/type/sources.jpg`. It accepts TTF, OTF, WOFF and WOFF2, including folders with both fonts and images. For variable type, compare the first three axes individually at the minimum, default and maximum. The adjacent `fonts.json` lists the ranges reported by the browser. The preview flags font fallback in its Latin sample. Check your actual words and writing system on the page.

The third command previews up to four MP4 or WebM files within the same limits. Open `.taste-skill/look/film/sources.jpg`. Each strip includes the start, the end and three samples picked for changes in the picture and distance in time. Check the first frame before choosing a poster. The adjacent `films.json` lists dimensions, duration and seek positions in seconds. A browser can miss a cut or lack a decoder. Play the clip to verify the moment you want to use.

**Keep the subject in frame.** On the numbered image sheet, mark the part of a photo that has to survive a crop. Include a little breathing room. Read its left, top, right and bottom edges as percentages of the original from the upper left.

```bash
node "<skill>/scripts/look.mjs" --assets images --cover 1:15,10,75,90
```

Open `.taste-skill/look/cover.jpg`. The top row shows image 1 centered at five screen sizes with `object-fit: cover`. The bottom row keeps the yellow rectangle in view. Gray space means the frame needs to be narrower or shorter. In `cover.json`, use the suggested frame size and CSS `objectPosition` together. Recheck the layout between sizes.

If a colour repeats inside the selected subject, the strip below the photos shows one option for a solid background. `swatch.fill` and `swatch.ink` go together on that solid surface. Photos with only neutral or transparent samples give no swatch.

A dashed box shows room to try black or white lettering. The browser checks the pixels in that box at the preview size. It skips transparent areas. `title.xywh` gives the left, top, width and height in pixels inside the suggested frame. A missing box is a reason to try text outside the photo. Check the real type, contrast and crop in the built page. The source stays unchanged.

**Try your words on a photo.** For a title that shares space with a photograph, compare eight placements with the actual words. Mark the part of the original that has to remain visible. Add a second `--keep` rectangle for another subject.

```bash
node "<skill>/scripts/layout.mjs" hill.webp --keep 42,20,56,82 --title "Field work" --line "Alpine photography" --menu "Index,About" --action "Browse prints" --font figtree
```

Open `.taste-skill/layout/study/pairs.jpg` or the adjacent `index.html`. Edit the type, switch sizes, show the subject bounds or inspect a view at full resolution. Save one placement to JSON. Crop CSS includes the picture frame and any contrast fades. Position the live text in your own layout. Check legibility in the page, including between sizes. A solid margin keeps text off an unsuitable picture. The local board contains a preview of your image. Keep client work private.

**Make a moving poster from a headline.** Try this for a concert, print fair or type specimen without photos. The three colors set the paper, lettering and accent. The title stays selectable.

```bash
node "<skill>/scripts/style.mjs" site "Live percussion in Bristol" --start --type --title "Night Shift" --kinetic 161529,fffbef,ff482c --count 5 --sheet
```

To try just one layout, use `--from playbill` and omit `--count 5 --sheet`. Try `broadside` for folded paper, `register` for overlapping lines, `specimen` for an initial or `manifest` to move the print behind the words.

For all five, open the comparison sheet in `.taste-skill/start/`, choose **Edit words** and try **Move the poster**. The slider drives the desktop and phone layouts together. You can also move the pointer over either one. In `specimen`, draw again to change the initial.

Use `opening.html` with its CSS and fonts, keep `OFL.txt` and defer `kinetic.js` on your page. Keep `kinetic.webp` beside it when present. Wire up your own links and action. The artwork reacts to pointer movement, focus and native scrolling. With reduced motion or scripts off you get the still.

For a control that changes the print, dispatch a `taste:kinetic` event on the section with `detail: { x, y }`. Both values range from −1 to 1. Send zero on both axes at rest.

**Turn a photo series into a working opening.** Use the [gallery](skills/taste-skill/scripts/gallery.mjs) when browsing the work is the main action. Keep booking, checkout or a software demo in front if that's what people came to do.

Save `captions.json` with a short title, one name and an image description per photo. The optional focus point is a percentage from the left and top of the original.

```json
{
  "title": "Swimming pools",
  "images": [
    { "name": "Outside", "alt": "Blue tiles in the sun", "focus": [30, 45] },
    { "name": "Inside", "alt": "A diver at the deep end" }
  ]
}
```

```bash
node "<skill>/scripts/gallery.mjs" captions.json outside.jpg inside.jpg --layout corners
```

Pass 2 to 12 trusted local photos in the same order. Add `"credit"` to individual entries. Use `corners` for two contrasting views, `slash` for a centered subject or `index` to choose work by name. The cut in the cover turns the letters white over the photo. It moves with the image as you change shots. Open the full photo to check the crop. Try dragging, arrow keys and Escape on desktop, then check the vertical scroll on a phone.

If a short project name is part of the art direction, try `--layout through`. As you scroll, the letters grow until you see the whole photo. The opening uses the first photo’s `focus` coordinates to decide which side of the title to leave clear. Use percentages from the left and top. Check the crop on a phone. Reduced motion keeps the opening still and removes the extra scroll distance. Short windows and long titles can switch to standard text over the photo.

Open `.taste-skill/gallery/index.html`. Each run makes a new folder. The standalone page and `gallery.html` share `gallery.js`, `gallery.css`, `font.css` and the numbered WebP files. Keep `OFL.txt` with the fonts. Keep the output private until the photos and text are cleared for publication. The list also works with scripts disabled.

**Pass behind part of a photograph.** Mark a foreground subject in the [layers editor](skills/taste-skill/assets/layers/README.md) or give it rough points. It follows nearby edges and exports a responsive CSS mask. Move an illustration or lettering behind the subject while the page uses a single photo. Compare phone and desktop crops offline.

**Reveal a room through its windows.** The [aperture editor](skills/taste-skill/scripts/aperture.mjs) can pick out a strong silhouette or bright panes in one photograph. Use a still you trust with a clear difference between the subject and its surroundings.

```sh
node "<skill>/scripts/aperture.mjs" room.webp --mode light --fill hull --alt "Dining room looking out on the mountains"
```

Open `.taste-skill/aperture/light/index.html`. Draw around the windows in the source thumbnail. Adjust the light level until the panes separate. Try the tall view and scrub through the reveal. **Save scene** downloads a standalone HTML file with the full photo preview. Keep it private. When the edge falls apart, leave the original photo in place.

The files beside the editor keep the initial settings. Read `use.txt` to fit the transition into your site. One ordinary image remains when motion is reduced or scripts are off. To drive the shot yourself, set the `progress` attribute on `taste-aperture` from 0 to 1.

**Try colors from your picture.** Open a [local color study](skills/taste-skill/scripts/paint.mjs) with a still you trust. It needs Chrome or Edge.

```sh
node "<skill>/scripts/paint.mjs" hill.webp --mode edge --title "Alpine photography"
```

Open `.taste-skill/paint/study/index.html`. Try the sky as a margin, a shadow as a backdrop or the color of a jacket as a tint. Click a detail, use the arrow keys or open a second image. Save the CSS for both sections. The editor embeds the first picture and title. Keep it private.

The initial values in `palette.css` and `colors.json` stay intact. The tool groups colors in Oklab and considers how much of the picture each color reaches. A small stamp in one corner has less influence on a large background. The contrast ratios use the final sRGB values on solid backgrounds. Check text over a photograph again after cropping.

**Build a gradient from the subject.** A folded sheet, a beam through glass or a concert at dusk may have a useful color transition. Leave it out when it competes with the work. Pass two to six colors from base to highlight.

```sh
node "<skill>/scripts/gradient.mjs" 261022,981f2a,ee5931,ffc657,fff7e7 --shape fold --at low-left --angle 349 --seed 628
```

For `spectrum` and some software layouts, `style.mjs` suggests a text position and a seed for the light. Choose colors from the subject. Check the lettering in each crop.

Open `.taste-skill/gradient/study/index.html`. Edit the colors, drag the light or set its position with X and Y. The command writes two PNGs, a CSS file and a JSON recipe. Download edited versions from the page. Put the PNGs beside the CSS file and give a full screen section the class `taste-surface`. This works without a canvas or extra JavaScript on the site.

Use `--at` only for text. The tool reserves a flat area at each size and reports the [contrast ratio](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) of black or white against that area. Keep the letters inside its bounds. Check the real type and any overlapping content on both screens. The sample text and guides stay out of the images.

**Choose one direction that fits.** The [style selector](skills/taste-skill/scripts/style.mjs) starts with the task and material. It gives priority to forms the brief names, such as a foldout, and samples up to twelve compatible ideas from [56 site and 20 dashboard directions](skills/taste-skill/library/styles.json). Use `--all` for the whole matching set or `--single` for one supplied work. The last line proposes up to five IDs (`mix` in JSON). It considers the task, material, desktop layout, phone reading order, navigation and motion. Check the real content before drawing. For instance, drop a diptych if the two shots don't line up. Keep roughly five when they fit.

```bash
node "<skill>/scripts/style.mjs" portfolio "Alpine photo essays for magazine editors" --media photo
node "<skill>/scripts/style.mjs" portfolio "Alpine photo essays for magazine editors" --media photo --from salon,horizon,cameo,proofs,library --start --type --story
```

The second command draws one of your picks. Order is irrelevant. On a fresh site draw, related arrangements share a chance. For example, four variations on a spread and a single stepped layout give each of those two compositions an even chance. Later draws favor less recent layouts, menu positions, subjects and type. Read the one guide it names. For a single site, draw once. Use `--count 5` only when making five alternatives. For five ways to set type in one wide scene, try `--from horizon --count 5`. Each suggests a different title and menu position. Pin one with `--from horizon --at low-left`. Check where the words land on the actual subject at both sizes.

**Give one idea a fair trial.** For a product, the shortlist suggests a fact to look for before you write. Keep approved words and skip any angle the brief cannot support. Build the first draw that works at both sizes. For five allowed sample colors, add `--pool 5` and count from one in the original order. Keep the chosen sample consistent between the opening and its controls. A draw can suggest a viewpoint for original artwork and a way to set a new name. Respect existing images and marks. [See how much repeated across 512 draws of five](tests/field/subjects.md).

**Start with real material.** `--start` writes `opening.html` and `opening.css` to a new folder under `.taste-skill/start/` for each draw. Open both as source. The HTML comments identify the slots to fill. With `--type`, link `font.css` alongside `opening.css` and keep `OFL.txt`. The font file includes the selected fonts and a `.ts-title` class for custom layouts. The opening stylesheet applies the same weights and spacing directly. Move the fragment and styles into your stack, keep the heading, subject and navigation in the suggested relationship, then try the narrow view. Remove any slot the brief does not need and adjust the grid with it. Supply the actual words, colors, images and behavior. A dashboard gets a task surface, with space for the controls and evidence that belong together.

**Keep phone navigation short.** A public start includes optional `menu.css` and `menu.js`. For a static site, put direct links in the supplied `nav`, link the stylesheet and load the script with `defer`. Put `rel="home"` on the first link to keep it visible. Use `data-ts-menu="Menú"` on the nav for a custom label. It defaults to “Menü” in German and “Menu” otherwise.

For a public page, set `brand` in the label file below only when the name is separate from the heading. The name gets its own type and stays outside the menu. If it links home, replace the name’s `span` with a real link using `rel="home"`. Keep the name out of the list of links.

The links stay visible when they fit. On phones a crowded group opens beside the trigger in free space or on a solid background. With at least three destinations after home, put `data-ts-keep` on the last link if it deserves a [shortcut](tests/field/headers.md). It stays beside the trigger when space allows. The same links work without JavaScript. Check focus, Escape and the real destinations. For a framework, keep the app’s own navigation and test the same words on a phone.

**Fit the action.** Where the start includes an action, add `.ts-button` to the main link or button inside it. Use a link with a real destination for navigation or a button for a command. Connect the command and explain any disabled state. The label in `--words` can suggest a detail like the corner of a ticket or an opening door. In the proof, switching to a different task retires a mismatched symbol. Check the final action in the project. The label and target stay put while the surface responds to hover or press. The [browser test](tests/button.mjs) also tries a keyboard, enlarged text, reduced motion and system colors.

On a public page, leave one main link or button in `.action`. [The available width](tests/field/action-placement.md) sets the padding. A narrow slot drops a decorative icon to make room for the label. Check the actual words with text enlarged.

**Choose icons for controls.** Use the project's set first. [Glyph](skills/taste-skill/scripts/glyph.mjs) includes 323 outlines from [Heroicons 2.2.0](https://github.com/tailwindlabs/heroicons/releases/tag/v2.2.0) by Tailwind Labs. The portable ZIP has 80. Search offline with `glyph.mjs --find book`, or use `--list` to see every name. Give it all the names you need in one call.

```bash
node "<skill>/scripts/glyph.mjs" play pause speaker-wave speaker-x-mark
```

In `.taste-skill/glyphs/` choose `inline.html` for a local page, `Glyph.tsx` for React or `glyphs.svg` for a same-origin sprite. Keep the [notice](skills/taste-skill/assets/glyphs/LICENSE.txt) with the artwork. The icons inherit text color. Give the button its own name, such as `aria-label="Pause"`, and change it with the player state. Keep unfamiliar actions in words. For brand marks check the actual integration and the brand's guidelines.

**Try one control on its own.** Use [Button press](skills/taste-skill/scripts/button.mjs) to test a label at several widths or pause the movement. Pass public text and six-digit colors. Omit `--href` for a command.

```sh
node "<skill>/scripts/button.mjs" "Book tickets" --href "#tickets" --color e6411e --paper faf3ee
node "<skill>/scripts/button.mjs" "Apply changes" --kind dashboard --style key --suffix save
```

Open the new `.taste-skill/button/<shape>/index.html`. **Live** responds to your pointer or keyboard. Links stay in the preview. **Hover** and **Pressed** let you scrub the actual CSS transition when your browser allows motion. If the surface blends into the background, the editor adjusts the color and shows the value it used. Test it against the real page, especially over a photo.

Try `Read the story`, `Download PDF`, `Compare runs`, `Pick your inks` or `Get directions` with **Auto**. Watch [what moves](tests/field/gestures.md#a-gesture-that-belongs-to-the-action) and check the meaning with the effect turned off. Use `book`, `tray`, `compare`, `swatch` or `route` with `--style` to request one directly.

For a film link, try `--style iris`. `splice` cuts across the frame and `curtain` opens in the middle. These three styles use one `span` around the text. Keep it when changing the label. The [pixel test](tests/field/button-ink.mjs) compares the letters with a plain label while the colors switch. See the [public site study](tests/field/gestures.md) for what prompted the test.

Use `button.html` and `button.css` together. **Save ZIP** gives you the edited pair. Add a different `--suffix` for a second design on the same page. The exported control inherits your typeface and requires no animation library.

**Draw a new wordmark.** Try [Sign](skills/taste-skill/scripts/sign.mjs) when the brief calls for a new identity. Keep existing logos. Use live type for ordinary headings, labels and controls.

```sh
node "<skill>/scripts/sign.mjs" "Haus August"
node "<skill>/scripts/sign.mjs" "North Loop" --cut block --align left --motion
node "<skill>/scripts/sign.mjs" "Halb Acht" --cut block --upright --layout stack --profile 76,117,131,117,76
```

Open `proof.html` at different widths. The first command compares four drawings. Choose `--cut stamp` for mixed case and a hand-cut edge. The other three use capitals. Look for a connection to the subject. In a building with arched windows, the A and U can share a post. Try `--separate` if that makes the name hard to read.

In the bakery example the top of the name follows the curve of a loaf. In `index.html`, open **Shape the top line** and draw across the points or adjust them with the arrow keys. You can also edit the name, spacing, line breaks and colors. Set the preview to the actual width on your page. Select a drawing and use **Save ZIP** to get the files for that version.

Use the chosen `sign.html` inside a heading or home link with a defined width. Link `sign.css` once. The drawing follows the text color and the space available. Narrow layouts can break at a word. When space gets too tight the original spelling appears in live type. With `--motion`, defer `sign.js` to let a pointer widen the letters under it. Standalone SVGs keep their own ink color. Check the [letter spacing](tests/field/sign.md) and spelling.

**Turn a name into artwork.** If the material matters, try [Cast](skills/taste-skill/scripts/cast.mjs) on one short display word. For a knitwear label, use `node "<skill>/scripts/cast.mjs" "Merino" --material wool`. Chrome, lacquer and glass can also react to the pointer with `--motion`. Open `index.html` in Chrome or Edge to change the material, shape the type and save the web files together. Check the proof at phone size against the real background. Keep the text in `mark.html` and use the included CSS and transparent WebP. The moving version adds one optional script. Leave ordinary headings and controls as live type.

**Bring a word into 3D.** The full Git install includes [Solid](skills/taste-skill/assets/solid/README.md). Run `node "<skill>/scripts/solid.mjs" "Echo" --ink 233BDB --render`. It gives you a transparent PNG, a model you can light in a 3D scene, and a React or JavaScript version you can turn as the page changes. Use `--mask mark.png` instead of a word to start with your own silhouette.

**Show a proposal in place.** For a poster, cover or sign, [Mount](skills/taste-skill/scripts/mount.mjs) fits your artwork to a flat surface in a photo you may use. It prints CSS and leaves the photo intact. Measure the full image and the artwork in pixels. Trace the four corners of the blank area clockwise from the top left. For an 800 × 500 photo and a 360 × 540 poster, try

```sh
node "<skill>/scripts/mount.mjs" hall 800x500 360x540 92,41,231,69,223,399,98,422
```

Save the output in your stylesheet. Put the uncropped image inside `<div data-ts-mount="hall">`. Follow the image with `<div data-face="1" inert aria-hidden="true">` containing the poster at its design size. Repeat the last argument for more panels on the same photo, numbering them from 1. Keep the crop identical at all sizes. Give the piece a readable flat view and identify it as a proposal. Browsers without the required transforms show the original photo. The overlay needs no JavaScript.

**Give the heading its own voice.** With `--type`, a short title in a wide scene has more room to spread. A narrow column or a long word can use a narrower face. The draw takes the brief and available space into account. Navigation keeps the reading font. Dashboards keep a single family. For an explicit direction, use `--display wide`, `condensed`, `stacked`, `rounded`, `poster`, `contrast` or `geometric`. Use `same` to keep one family. Use `serif` only on request. Omit `--type` for an existing identity. The included subsets cover common Latin characters. Check the actual names in your language.

For a two-line event name, try `--display stacked --title "NORTH SEA"` with `--start --type`. Or give the title one line break in `--words`. The [fitter](tests/field/stacked.mjs) measures the outer edges of the letters. It changes the width and weight of each line in Anybody when both fit. The result is a single heading in HTML and CSS. Keep `.title` and its `.line` in `opening.css`. After changing the name, refit it in `proof.html`.

**Check the real title.** Add `--title "Field recordings"` to a `--start --type` draw or save your public labels as UTF-8 JSON and use `--words labels.json`. Only the title is required.

```json
{
  "title": "Field recordings",
  "lang": "en",
  "brand": "Low Tide",
  "context": "Listen to birds along the Wadden Sea.",
  "menu": ["Recordings", "About"],
  "action": "Play the oystercatcher"
}
```

Open `proof.html` in Chrome or Edge. It checks 15 widths and lets you change the words, compare line breaks and download the HTML and CSS. The proof checks for touching accents and descenders on adjacent lines. It also tries to keep [names and quantities together](tests/field/headings.md) on short headings. That can change the width of the adjacent photo. Check the crop after fitting. To specify a break, put `\n` in the title in JSON. With Anybody it can try a [narrower width](tests/field/width.mjs) before shrinking the type. The proof keeps all the labels. The HTML includes the title plus context and brand where those have a slot. Add your own image, links and working controls. With a supplied face, pass `--media type` and omit `--type`. That preview uses a system font. Check again in your face.

**Compare fitted openings.** If three ideas fit, add `--count 3 --sheet` with `--title` or `--words`. The command prints a new folder. Look at `sheet.jpg` to judge what reads first at both sizes. Open `index.html` to put any two choices side by side, inspect the type at 100% or edit one set of words. The stills show up to 900 px at desktop width and 844 px on the phone. For an eligible photo layout, add `--story --scene auto`. Choose **Try motion** below each pair to open that scene. Keep the `start` and `story` folders together. For photos add `--embed` and keep the entire folder private. Skip `--sheet` for a faster single draw.

**Turn a flat label into a product preview.** For a cylindrical tin or a drink can, start with the actual wrap artwork. Put the front in the center. Use an opaque print between 1.2 and 4.5 times as wide as it is tall, without crop marks.

```sh
node "<skill>/scripts/wrap.mjs" label.png --form tin
```

Open `index.html`. Drag to turn it, inspect the seam and use **View label** to unroll the whole print. For a drink can, use `--form can`. Add `--lang de` for German controls. The shape follows the aspect ratio of the label. Compare the proportions, appearance and text with the real product before publishing.

Use `wrap.html`, `wrap.css` and deferred `wrap.js` with the two WebP files. Describe the product and keep important information in page text. Without scripts, the viewer shows a still and a link to the artwork. For a configurator, pass a canvas to update the design as someone types. See the example in `use.txt`. Keep the original file for printing.

**Let someone choose a product.** Supply two to four flat labels and one name for each. The first file sets the opening. Use a short heading.

```sh
node "<skill>/scripts/wrap.mjs" mint.png rose.png --form tin --shelf "Tea for two" --name Mint --name Rose
```

Open `index.html`. Scroll down to choose a design, then inspect it from all sides or open the flat print. Try another choice and scroll back up. The moving product leaves room for the name and the other products. When there is too little space or reduced motion is on, both views stay still.

Use `shelf.html` with its local files and font notices. Each product links to its flat label when scripts are off. Keep the labels and names private until cleared. This builds the opening and selection for a larger page.

**Show the app at work.** For a software page, use a real screenshot and a title that says what someone can do. Redact private data first. Use one or more of these five layouts.

```sh
node "<skill>/scripts/style.mjs" software "Edit audio loops" --media ui --image editor.webp --embed --from window,instrument,showcase,measure,viewport --start --type --title "Cut a loop by ear" --count 5 --sheet
```

Add a second `--image phone.webp` for narrow screens. Use `--words labels.json` in place of `--title` for the whole message. The layout samples colors from the first shot. To use brand colors, add `--light fbfcfd,ce401c,ff926e,e2e8ed,13191e`. The gradient sits behind the full screenshot and leaves controls visible.

In `opening.html`, connect the menu and action, describe the screenshot and keep the link to the larger image. Load `screen.js` with `defer` for zoom, keyboard controls and Escape. Check the real page on both screens. Keep the output private. It contains copies of the captures.

**Draw with two to six colors.** For an abstract idea such as the rhythm of a loop, try a light study. The first color is the page background. Supply public words, leave media flags off and use an opening that fits the idea.

```sh
node "<skill>/scripts/style.mjs" software "Edit audio loops" --from instrument,track,spectrum --count 3 --sheet --start --type --title "Cut a loop by ear" --light 001506,155911,48c888,e1ff9b,ffffec
```

`spectrum` makes a gradient around the words. `instrument`, `window`, `track`, `viewport`, `afterimage` and `showcase` draw a three-dimensional arrangement of colored sheets. In `track` the lower edge shows the same movement close up. `afterimage` pairs a flat print with a lit version. `viewport` puts the action above the art. Open `proof.html` for a still. Keep the `light*.webp` files with the HTML. On a page with the finished action, try `<script defer src="light.js"></script>` when that file is present. Point to the drawing or focus the main control with the keyboard. Reduced motion keeps the still. The artwork is decorative. Use a real example to show how the product works.

For a music tool, the shapes can become a row of beats as you scroll. For a print studio they might line up as swatches. With `viewport` or `instrument` and `--light`, put the [second graphic](tests/field/arrival.md) at the start of the next section. Use a `div` with `data-ts-landing` and `aria-hidden="true"` around 2–64 empty spans. Style each with a solid background. Keep the labels, values and controls outside. Leave both drawings complete with scripts off.

The following layouts include optional code for the main interaction.

- For `sampler`, put two to five images or pictures inside `<taste-fan>` and load `fan.js` with `defer`. Give each print a matching button in `.other`, in order. Put the initial choice last. A tap on an exposed print or its button brings it forward. `fanchange` bubbles with a zero-based `event.detail.index` for updating details or prices. Call `fan.select(i)` to bring a choice back.
- For `foldout`, link `paper.css` and defer `paper.js`. Wrap 2–12 image links in `<taste-paper>`. For a single panorama, use one image link in `<taste-paper panels="auto">`. Give every image its size and alternative text. Check the folds at phone width.
- For `ledger-room`, give the scroll area an accessible name. Use table headers and a caption. If there are controls in the cells, defer `table.js` so they stay in view when you tab past the first column.

**Try two inks on paper.** Make a web illustration from one photo or two drawings. Each drawing uses black for ink and white or transparent for paper. Give both the same pixel dimensions.

```sh
node "<skill>/scripts/ink.mjs" --image moth.jpg --inks 1731ba,ff4136 --alt "A moth on a window"
node "<skill>/scripts/ink.mjs" --plate wings.png --plate spots.png --alt "A garden tiger moth" --motion
```

Open the new `index.html` locally. Choose a pattern, check each ink and zoom in. **Save PNG** keeps both inks. The ZIP also gives you separate layers. To change colors in CSS, link `ink.css` and put `ink.html` alone inside the `.work` slot in `register`. Set `--ts-ink-a`, `--ts-ink-b` or `--ts-stock` on the parent. The layers need no script.

Use `--editor` to start with a blank sheet. Keep the editor private. It can contain your source image. Check a physical proof for a real print run.

**Compare two periods.** More people can check in while attendance as a share of tickets falls. Use [rates.mjs](skills/taste-skill/scripts/rates.mjs) when both counts are available for the same groups. Each ticket must belong to one group. Use public totals only.

```sh
node "<skill>/scripts/rates.mjs" --example
node "<skill>/scripts/rates.mjs" --help
```

Open the new `index.html`. Switch from **Checked in** to **Attendance**. The first chart compares headcounts on a common scale. The second uses a full bar for 100%. The mark shows the earlier value. Press **Compare** to exclude one venue from both periods. **Include all** restores it.

For your own data, follow the JSON in `--help`. Put the earlier pair of counts first. A known zero total has no rate. Supply every count. Keep missing or overlapping data out of this tool. Add `rates.html` to your dashboard, link `rates.css` and defer `rates.js`. Set `--rates-color` to your action color if white type stays legible.

**Use a picture in the draw.** If the color is open, add `--image hill.webp` to a `--start` draw with `--media photo` or `--media work` outside dashboards. Repeat `--image` for up to 24 equally strong subjects in source order. The number of pictures sets the pool. A small file size bucket helps recognize repeat picks when order changes. Different files can share a bucket and a new export may change it. Only the chosen lead determines the colors. Use trusted JPEG, PNG, WebP or AVIF files up to 12 MiB and 50 MP each. The colors go in `opening.css`. The opening HTML and CSS omit the picture and its filename. For a full scene, apply the colors alongside or after it. Keep supplied brand colors.

**Carry one color through the page.** With `--story`, check `body.css` for optional `data-ts-ground` rules. Put the empty attribute on `body` and `data-ts-ground="turn"` around a change of scale, for instance where a printed detail fills the page. With `--image` both color pairs come from the chosen picture. Otherwise set `--ts-dye` to one opaque sRGB color from the work. Use the same source on detail pages. Keep the existing identity on a redesign. Check links, forms and text over images after styling.

With `--title` or `--words`, a full photo layout can also test text colors against the centered crop at 20 screen sizes. By default, the proof uses the lead photo’s dimensions. Load the photo in `proof.html` to check the crop. Verify it again after adding controls.

For a private offline proof, add `--embed`. This saves up to four re-encoded photos inside `proof.html`, including areas outside the crop. The chosen lead appears in the main position. Other prints follow the supplied order. **Try a picture** replaces the lead for both screen sizes. **Restore** brings it back. The two download buttons export the opening HTML and CSS without photos.

```sh
node "<skill>/scripts/style.mjs" portfolio "Coastal photo essays" --media photo --from proofs --start --type --title "Atlantic coast" --image beach.webp --image cliff.webp --image port.webp --embed
```

If you have equally suitable subjects but no files yet, give `style.mjs` their count in source order with `--pool 3` (2–100, outside dashboards). Separate draws favor leads outside the last four picks when possible. Within one `--count` run, both `--pool` and `--image` favor using every available position before repeating one. Keep these numbers off the page.

The draw remembers up to ten sets of [design choices](SECURITY.md) for sites and ten for dashboards on this device. When several openings fit equally well, a single `--story` draw can use the rest of the page to break the tie. It checks recent sections, artwork, motion and footers. Use `--fresh` or `TASTE_SKILL_RECENT=off` to skip this. To repeat a result, keep the same facts, material and flags and use the printed ID, seed and position.

**Carry one choice through the whole site.** On the development branch, make a draw with `--story --pace showcase` for an ambitious campaign. A visitor could pick a camera angle, zoom in on a joint, change its material and open a project sheet showing that exact choice. Try it with a model or your own work.

```bash
node "<skill>/scripts/style.mjs" portfolio "Prototypes, rotating desk lamp, joint detail, finishes and specifications" --from auto --media model --single --type --start --story --pace showcase
```

Open `sequence.txt` for the full plan and `stage.html` to scrub through it. Test two or three moves together. Bring the shipped `Stage.tsx`, `stage-run.mjs`, type declaration and CSS into React, or load the module and CSS in plain HTML. Replace the study prints with your own layers and build the actual control. Use `--pace calm` for restraint or `--pace still` for a static design. A dashboard starts with the task and skips the sequence.

The full Git install also includes [tools for moving between sections](skills/taste-skill/assets/continuity/README.md). Drive several changes with one scroll position, keep labels in sync with camera frames or unfold a live grid of buttons. A visitor can take over without losing the item they clicked.

**Fold your own artwork.** In the full install, run `node "<skill>/scripts/paper.mjs"` to [open a print in seven shapes](skills/taste-skill/assets/prints/README.md). Try your own text or a local picture. Export a transparent PNG or use the same print in a moving scene with the included JavaScript and TypeScript declarations. The editor works offline.

**Animate a word in your own font.** Run `node "<skill>/scripts/contour.mjs"` in the full install. The [lettering editor](skills/taste-skill/assets/contours/README.md) traces a short word, including the spaces inside the letters. Save a transparent SVG or PNG, or export the outlines once and drive them with scroll progress or a recording.

**Open a picture into a grid.** Run `node "<skill>/scripts/panels.mjs" wide,tall,square,short` in the full install. In the [panel editor](skills/taste-skill/assets/panels/README.md), pick a local photo, choose the cuts and frame each detail. The neighbouring panels give it room when selected. Save a working HTML example and a typed React component. For an ordinary responsive grid use `bento.mjs`.

**Keep the selected film in view.** For a festival site, choose the interaction that fits the material. The full Git install includes three local editors. Run one command from your project and open the HTML file it prints.

* [Exhibit](skills/taste-skill/assets/exhibit/README.md) lets visitors browse posters and turn one over to read the programme on its back. Supply both sides.
* [Typeset](skills/taste-skill/assets/typeset/README.md) moves a line from the programme into the title of the chosen film. Enter the two texts and drag to check the transition.
* [Units](skills/taste-skill/assets/units/README.md) gives each screening one ticket. Pick a screening, then switch from day to cinema and follow the same ticket.

```bash
node "<skill>/scripts/exhibit.mjs" --layout ring --seed 38
node "<skill>/scripts/typeset.mjs" --mode orbit --seed 41
node "<skill>/scripts/units.mjs" --layout seats --mark ticket --seed 56832
```

Connect the result to the film page by ID. With motion off, the same film should still be selected.

**Plan the rest of the page.** Add `--story` to a draw or run the [story builder](skills/taste-skill/scripts/story.mjs) on its own.

```bash
node "<skill>/scripts/story.mjs" portfolio horizon --task built --seed 20 --move reveal
node "<skill>/scripts/story.mjs" dashboard inline --task triage
```

Open the new `.taste-skill/story/<id>/index.html`. Edit the sequence, try a different arrangement and check how it reads on a phone. Use the editor’s download button to save your changes and the editor in a ZIP file. To begin with your own notes, add `--notes notes.txt` with one `short name | what visitors can see or do` per line. Start with the opening. The editor accepts up to 18 lines. Keep private details out of shared copies.

- With no art yet, pass only the facts of the task. For some subjects the plan suggests a way to draw with the content. The durations of festival sets might shape a print of the visitor’s own evening. Keep existing artwork and brand instructions first.
- Read `sequence.txt` as a plan. Replace guesses with things the visitor can actually see or use. Write the public copy separately.
- For a site, adapt `body.html` and `body.css` after the opening. The builder draws from 40 layouts. It [compares picture sizes on wide screens and reading order on phones](tests/field/sequence.md). Use `sequence.txt` to check what each section shows. Full sites start with at least eight sections. A dashboard gets four states to test on the same screen. A custom notes file sets its own length.
- Plan the last screen with the footer. The [builder](skills/taste-skill/scripts/lib/end-layout.mjs) can pair a festival date with its venue, bring a selected product back into view or use finished work as navigation. Keep the lead element visible when you fill in the links. A visit might end with a landmark from the route beside the opening hours. If credits are unnecessary, removing that slot preserves the layout. The footer is separate from the eight sections.
- For motion, try the preview with one or two local images. Set a pivot or draw a route. The pictures stay in the tab. Put your own art in `transition.html`, set the aspect ratio in `transition.css` and load `transition.js` once with `defer`. Keep text, controls and essential information outside the moving layers.
- A site follows native scroll. A dashboard follows `data-state="before"` or `"after"` on the illustrated result. Reduced motion shows the current result immediately. For a route change, dispatch a `taste:detach` event on the section before unmounting it.
- To move a subject from one section into another, run `story.mjs` with `--carry`. A few site directions include it automatically. Try `carry.html`, then adapt `carry-template.html`. Mark text and controls with `data-carry-keep`. Include both stills for narrow spaces and reduced motion.
- Add `--gsap` to reuse GSAP and, on sites, [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) if your project exposes them on `window`. The builder includes a native fallback and downloads no libraries.

**Let the timetable draw the closing artwork.** Try this draw for a festival that already lets people save sets.

```sh
node "<skill>/scripts/style.mjs" site "Music festival, two stages and a personal timetable" --from auto --story --seed 7
```

Open `print.html` in the story folder. Pick two acts and watch the marks change. Each set occupies its own time on the page. A longer set gets a wider mark. Overlapping sets share the paper.

Link `print.css` and defer `print.js` once. Keep the empty `data-ts-print` slot in the footer. For each set, tag one existing checkbox or one button that uses `aria-pressed`. For example, `data-ts-set="1 1110 1150"` means stage 1 from 18:30 to 19:10 in minutes after midnight. Use a fixed bill of 2 to 32 sets on up to four stages. Times after midnight can continue past 1440. A checkbox needs a `change` event when updated in code. Keep the schedule, choices and conflict warnings usable without the drawing. To match the page, set `--ts-print-ink` and `--ts-print-accent` or inherit the text colour.

**Join sections.** A chapter keeps one subject in view while its purpose changes. The story builder leaves forms and checkout outside the moving artwork. Open `chapter.html` to see the example. In the page, use the markup already in `body.html` once. The comment at the top lists the CSS and scripts it needs. Replace empty image slots, labels and example data. The separate templates are for adapting one part on its own.

| What visitors follow | Chapter | What to supply |
| --- | --- | --- |
| The view through a doorway | `passage` | One photo per section. Set `data-focal="55 40"` to aim at a point 55% across and 40% down. |
| A shoot or collection | `field`, `reel`, `prints` | Give every crop a different job. In a field, group up to three related pictures around a main view. |
| A sequence of uncropped pictures | `drift` | Set each image’s real width and height. The next picture can enter over the first. Each settles into full view in turn. |
| A performance or a book | `arc`, `album` | Put the stills or spreads in reading order. Keep credits with the work. |
| A result or a source | `track`, `drawer` | Use a real example. Let someone check the original behind the answer. |
| Two inks in a print | `register` | Use two transparent SVG layers with one shared viewBox. At rest they form one image. |
| A route or process | `frieze` | Draw each half as a complete view. Join their edges at desktop width. Mark one stroke per SVG with `pathLength="1" data-tc-line`. |
| The inside of an object | `cutaway` | Draw the outside and a section through the same silhouette. Make the second layer opaque. Show both states separately when motion is reduced. |
| An extracted value or set of fields | `transfer`, `planes` | Mark the same short text at both ends. Use `data-tc-key` for one value or `data-tc-value` for two to four. |

The three drawing modes use two consecutive sections. The sample print, route and watch appear only in the preview. Fill the empty art slots with your own work. Keep controls and descriptions outside the moving parts. To sync a detail, `--ti-out` on each `.tc-art` falls from 1 to 0 as the view settles. Default to 0 for the still. Send `taste:detach` to the group before removing it.

Use `--chapter off` to keep sections independent. For a shared background, `--surface window` or `canopy` casts light on a pale page. Try `beam` or `pool` on a dark one. The `ridge` option draws a fictional landscape in layers. Check the moving light behind live text in `surface.html` and again on the page. Use `--surface off` to skip it.

For a real ferry trip try `--surface crossing`. On an open coast, `--surface shore` follows a sailboat. The drawing sits between the last action and the footer. Copy `surface-art.css` beside `surface.css`. Set `--wake-sky`, `--wake-ink` and `--wake-base` to the page, text and footer colors. For a sunny sky the optional `--wake-sun` takes an existing accent. Check the join at phone size and with motion off. These decorative masks use local SVG data URLs. If your site blocks them, leave out the drawing. Keep real directions in text.

```sh
node "<skill>/scripts/story.mjs" place horizon --chapter passage --surface window --seed 20
node "<skill>/scripts/style.mjs" portfolio "Concert photography for a festival" --media photo --from horizon --views 6 --story --scene halftone --chapter field --seed 16
```

**Use the original material.** Keep credits, instructions and essential facts in readable text.

- A round bottle on a plain background can turn a little as you scroll. Run `aperture.mjs bottle.jpg --mode studio --largest`. If a side shadow sticks to the base, try `--mode bottle` on one upright front view. It keeps the largest piece and can trim one flared edge near the base using the opposite edge. Check the original beside the cutout. Keep studio mode for handles, asymmetric objects and real details that protrude. If the outline fits, inspect `turn.html` and the label edges. A front photo only shows one side. Use `turn-template.html` with `mask.css`, `turn.css`, `photo.webp` and deferred `turn.js`.
- For music, [score.mjs](skills/taste-skill/scripts/score.mjs) measures an excerpt and draws a form that follows the recording. Keep the player and a text alternative. Regenerate after editing the sound.
- For places, [relief.mjs](skills/taste-skill/scripts/relief.mjs) draws a view of two to four stops. The example uses an invented island. For a real one, pass a local area file with coordinates and heights as described in `--help`. Credit the source and explain that the height is exaggerated. Never use this illustration for navigation.

```sh
node "<skill>/scripts/score.mjs" chimes.wav --title "Train chime" --shape shell --tint ffa667
node "<skill>/scripts/relief.mjs" --example
```

For sound and terrain, open the new `index.html`. Use `section.html` and the setup in `use.txt` for your own site. Check playback or the last stop on a phone, with keys and with reduced motion.

**Let the work change shape.** Try one of these layouts on a portfolio, product, place or general site.

```bash
node "<skill>/scripts/style.mjs" portfolio "photography for print" --media photo --pool 8 --from horizon --story --scene auto --seed 18
node "<skill>/scripts/story.mjs" portfolio horizon --task built --scene wall
```

| Use | When | What visitors can do |
| --- | --- | --- |
| `--scene expand` | A view that explains where the subject sits | Scroll from a close crop to the full landscape. |
| `--scene panes` | One still with a strong line through it | Bring three offset pieces together as one photograph. |
| `--scene loupe` | A label, print or fine detail | Tap, hover or use the arrow keys to inspect the picture. Escape closes the lens. |
| `--scene halftone` | Concert poster or film still | Roll the print off a photograph to see it in color. |
| `--scene pairing` | An ingredient and a dish | Change the meal and see which pack to use. |
| `--scene arch` | A place to visit | Look through an opening onto the final view. |
| `--scene mapfold` | Arrival or meeting details | Fold a panorama beside the chosen visit. On phones the picture opens above the details. |
| `--scene curtain` | A performance | Part the curtain and carry the selected show into the last action. |
| `--scene fold` | Explicit requests for a paper fold only | Never selected automatically. |
| `--scene cut` | 2 to 12 related views | Choose a title or swipe to cut from one picture to the next. Set `--crop` to fit the subject. |
| `--scene wall` | 3 to 12 works | Turn a curved row of prints into a contact sheet. Pick one and return to it. |
| `--scene ripple` | One underwater image or print | Make small waves with a pointer or a tap. Switch back to the still. |

For `mapfold`, choose a wide image with the subject on one half. Put it on the left or add `data-right` to the section for the right half. Check the folded crop and adjust `--tm-crop`. Keep the actual time, place and action in `.tm-notes`. Tab to the action during the fold to check its focus. A page with little room to scroll keeps the final layout.

```sh
node "<skill>/scripts/style.mjs" place "Guided hikes with departures from the harbour" --media photo --views 6 --from horizon --story --scene mapfold --seed 8
```

For `halftone`, set `--ts-ink`, `--ts-paper` and `--ts-crop` on the wrapper. Add `data-left` to reverse the roll.

For `expand`, `panes` and `loupe`, start with one still. Use `data-focus="36 50"` on the figure to put the subject 36% across and halfway down. The exact crop can change with `--crop` and `--position`. For the loupe, translate `data-label` into the language of the page. A normal photograph stays whole when animation is off.

The water effect is by request only. It needs WebGL and a same-origin image. Preview on localhost or embed the image for an offline file. The still remains available when motion is reduced or the image cannot be used as a texture.

With `--story`, the style tool occasionally suggests one for a matching visual brief with a known image count. Use `--scene auto` to request one, or `--scene off` to skip these layouts. Check the fit before using it. Keep booking, forms and checkout separate.

**Try your pictures in motion.** Add `--image`, `--title` or `--words` for the text, and `--embed` to a `--start --type --story` draw with an explicit `--scene` choice. The private `scene.html` can show the chosen lead. Cut, wall, curtain and pairing can use up to three additional images. If you supply too few, the preview keeps the sample art. The storyboard ZIP omits your pictures.

```bash
node "<skill>/scripts/style.mjs" portfolio "Coastal photo essays" --media photo --image beach.webp --image cliff.webp --image port.webp --from horizon --start --type --title "Atlantic coast" --story --scene cut --embed
```

Try `scene.html`. Look for `data-taste-scene` in `body.html`. If the sequence assigns it to the opening, put `scene-template.html` there. For cut and wall, fill each figure with an image, alt text and a short plain-text caption. Keep links outside. Swap a wide poster for a tall one with a `<picture>` and a media query. To start a print partly folded in the first screen, set `data-crease="0.5"` on the fold container. Link `scene.css` and defer `scene.js` once. The figures work without scripts. Keys and touch work with reduced motion. For a route change, dispatch `taste:detach` on the element with `data-taste-scene`.

**Keep a photo in view when opening a project.** A `--story` draw for photos, work or linked detail pages can include `via.css` and `via.js`. Use these only for separate HTML pages on the same origin. On both pages put this in the head, before the first paint.

```html
<link rel="stylesheet" href="/via.css">
<script src="/via.js"></script>
```

Keep the normal link to the project. Give its thumbnail and the large image the same `data-ts-via="lake"` on the two `img` elements. Use a short lowercase slug per work. Set dimensions and load the destination photo eagerly. Preload just that lead photo before the stylesheets when its URL is known. Match any responsive sources. If it is still loading, keep the normal navigation. Choose one opaque `--ts-via-paper` on `:root` if either page has a transparent body or a busy background.

For a `next` footer, place that same `img[data-ts-via]` first inside the project link, followed by its title. Use an existing cover with the original proportions. On entry the picture opens into the next work. The title stays still. Tab reveals the complete image. Following the link is always a choice.

Check the link with Enter and the browser’s Back button on a phone. A matching image travels while the rest of the page changes. Navigation still works with reduced motion, late images, missing keys or no support. Skip this effect if the site already handles page transitions.

**Draw a character that reacts to a control.** The [motion editor](skills/taste-skill/scripts/mascot.mjs) comes with six original drawings. Each has a different action. The first command lists them. The second draws from a shortlist. The third uses [your own art](skills/taste-skill/subskills/character/drawing.md).

```bash
node "<skill>/scripts/mascot.mjs"
node "<skill>/scripts/mascot.mjs" --from shell,mole
node "<skill>/scripts/mascot.mjs" --drawing art.json --rive
```

Open `.taste-skill/mascot/<id>/index.html`. Edit colors, drag parts and change the timing of each pose. Save Drawing JSON to keep working later. Try the action in `example.html`. The web export uses an inline SVG and a small script. It responds to a real control, follows reduced motion and can reuse GSAP. Keep the action and label usable on their own.

`--rive` also writes editable [Rive](https://rive.app/docs/cli/getting-started) source with a state machine. The app controls selection. For a clickable prototype, add `--tap`. There is no compiled .riv file in either export.

**Get a single brief analysis.** The original direction tool is also available.

```bash
node "<skill>/scripts/direct.mjs" dashboard "Recording studio room bookings, sessions and schedule conflicts"
node "<skill>/scripts/direct.mjs" place "Recording studio rooms for private hire and rehearsal sessions"
```

The direction connects two independent facts when it recognizes a useful pair. For instance, session timing and room capacity can shape the same booking decision. Omit names and private details. The first line proposes how to frame the opening.

For photographs, try `node "<skill>/scripts/direct.mjs" portfolio "Still life photographer selling prints" --media photo --seed 6`. Lay out a sequence around one large frame. Pick a photograph near the edge. Can you see the whole image, return to its place and try it as a print? Use the actual image proportions when you set the sizes. Leave out `--seed` on a new project.

**Fit a title around a moving subject.** The [poster editor](skills/taste-skill/scripts/poster.mjs) measures the outside of the letters and the room a drawing needs as it moves. Start with a short title, a cutout or a drawing. Use the site’s own face if its identity is already set.

```sh
node "<skill>/scripts/poster.mjs" "Post aus Wien" --figure hoopoe
node "<skill>/scripts/poster.mjs" "Studio visit" --image clay.webp --alt "Blue jug"
```

Open the new `index.html` under `.taste-skill/poster/`. Compare the word breaks on phones and larger screens. Change the title, weight or colors. Try `--drawing art.json` with artwork from the motion editor. Test the line at both ends of a movement. Carry the web files into the project with `use.txt`. Keep actions and prices outside the drawing.

This tool uses the Latin subset of [Anybody](https://github.com/Etcetera-Type-Co/Anybody) by The Anybody Project Authors, bundled from [Fontsource](https://fontsource.org/fonts/anybody/about) 5.3.1 with its [license](skills/taste-skill/assets/poster/anybody/OFL.txt). Its width axis changes letter shapes. Text remains selectable and wraps if the measured setting fails. Use Chrome or Edge to set new type.

**Try a typeface on your own words.** For a new identity using Latin text, add `--type` to `direct.mjs`. It suggests one local variable font and starting weights for the title and navigation. For display text it suggests letter spacing for that face and weight. Try it on your actual words at both sizes. Keep menus, dashboards, data and UI previews at native spacing. Copy the named folder from the skill into the project with its `OFL.txt`. Load its `font.css` and set `font-family` to the suggested name with a suitable fallback. The CSS declares the face and leaves your components alone. Check actual characters, numbers, line breaks and navigation labels. Keep supplied fonts. With `--media type` the extra suggestion is silent.

The `title-spacing` hint in `look.mjs` compares a large heading to the spacing in the generated `font.css` for the same family. If it is tighter, try the original spacing and find a better break or size. Keep deliberate lettering that reads well at both widths.

The [type spacing check](tests/field/type-spacing.mjs) measures pairs of letters and digits in the four reading fonts. Run `node tests/field/type-spacing.mjs` with a local browser to compare the suggested values with the default spacing and tight tracking. It estimates where letters may touch. Some pairs, ligatures and writing systems need a separate look.

The optional faces are [Figtree](https://fontsource.org/fonts/figtree), [Instrument Sans](https://fontsource.org/fonts/instrument-sans), [Public Sans](https://fontsource.org/fonts/public-sans) and [Familjen Grotesk](https://fontsource.org/fonts/familjen-grotesk). Each folder contains the unmodified normal Latin weight file from its `@fontsource-variable` package at 5.3.1 plus its copyright and [SIL Open Font License](https://openfontlicense.org/open-font-license-official-text/). A project using one file adds 19–31 kB of font data. There is no font service request.

For headings, `style.mjs` can reuse the variable width of [Anybody](skills/taste-skill/assets/poster/anybody/OFL.txt) or include one additional face from Fontsource. The [headline check](tests/field/lettering.mjs) measures 18 settings at four sizes. Each font below is the original normal Latin subset. Keep both notices in the generated `OFL.txt` when you ship two fonts.

| Headline | File | Source and license |
| --- | --- | --- |
| Rounded | Variable weight, 41 kB | [Bricolage Grotesque 5.3.2](https://fontsource.org/fonts/bricolage-grotesque) · [OFL](skills/taste-skill/assets/lettering/bricolage-grotesque/OFL.txt) |
| Poster | Regular, 19 kB | [Anton 5.3.1](https://fontsource.org/fonts/anton) · [OFL](skills/taste-skill/assets/lettering/anton/OFL.txt) |
| Contrast | Regular, 19 kB | [Tenor Sans 5.3.1](https://fontsource.org/fonts/tenor-sans) · [OFL](skills/taste-skill/assets/lettering/tenor-sans/OFL.txt) |
| Geometric | Variable weight, 27 kB | [Jost 5.3.1](https://fontsource.org/fonts/jost) · [OFL](skills/taste-skill/assets/lettering/jost/OFL.txt) |
| Requested serif | Regular, 22 kB | [Newsreader 5.3.1](https://fontsource.org/fonts/newsreader) · [OFL](skills/taste-skill/assets/lettering/newsreader/OFL.txt) |

Use `--media` for supplied material. With no assets, `--invent` gives a starting point for an open product shape, an industry-neutral software example or a portfolio graphic study the client explicitly requested. Label proposals as proposals. The options are mutually exclusive. Leave both out when the subject is set but the source material is missing. A folding bicycle still needs to fold.

With `direct.mjs`, use `--pool` for equally strong subjects. For example, `portfolio "three new poster and ticket designs" --invent --pool 3` gives each proposal one way to make the artwork. For a longer list it covers the lead and the next two, wrapping around.

`direct.mjs` uses the working directory to vary the framing. No history is stored. Repeat from the same directory to reproduce the suggestion, use the same `--seed 17` in different folders to compare, or add `--variant 1` for an alternative. The builder can discard an idea that misses the point. New builds use the project’s own markup, assets and styling.

For several jobs in sibling folders add `--series 1`, then `--series 2` and so on. Within one family of views, such as the ten photographic openings, the first ten positions use different arrangements. With `--type` on open website designs, twelve consecutive positions try all four faces at three title weights each. Data, UI and dashboard work keeps a steady weight. Equally suitable leads cycle when exhausted. The tool still matches the subject and the visitor's task first. For unrelated directories use one shared `--seed` with the positions. No previous job or list of prompts needs to be saved. Independently generated pages can still look similar. Compare what the builders actually made.

For an alternative to an existing opening, first save that page with `look.mjs --name first`. Give the same report to both commands for the next version.

```bash
node "<skill>/scripts/direct.mjs" product "Desk calendar, try a date" --against .taste-skill/look/first/report.json
node "<skill>/scripts/look.mjs" index.html --kind product --against .taste-skill/look/first/report.json --name second
```

The first command checks where the old heading sat relative to the main visual at 1440px. If there was no measured visual, it uses the main action. It leaves out that arrangement and suggests one new opening. This overrides the usual framing rotation. The second command compares the actual results. Check the layouts by eye too, especially when a drawing includes a lot of empty space. Skip the first command’s `--against` on dashboards.

**Check the work.** Run this from the project directory on a built HTML page or replace the filename with a loopback development URL.

```bash
node "<skill>/scripts/look.mjs" index.html --kind dashboard
```

Open `.taste-skill/look/overview.jpg` to see the desktop, phone and narrow openings together. For scroll or interaction sequences open `story.jpg`. Check fine detail in the full-size captures listed under `views[].image` in `report.json`. A single size with `--at` goes straight to the full-size capture. The browser samples 1440, 390, 1024, 768 and 320 CSS pixels. The last view requests reduced motion. A quick revision can use `--quick` for desktop and phone. Save an earlier run with `--name first`, then use `--against .taste-skill/look/first/report.json` to compare composition. It can flag mirrored light, recurring grids and similarly placed questions even when the numbers change. At matched desktop and phone sizes it also compares how the title and main visual move together, even across a change of palette. The report stores coarse brightness averages, a color class and whether a headline question contains digits. A common brand or a deliberate series can justify a match.

**Check a batch for repeated layouts.** Run the comparison tool from your local repository with two to 26 trusted `look` reports. You can compare work from different project folders.

```sh
node tools/lineup.mjs .taste-skill/look/first/report.json .taste-skill/look/second/report.json
```

Open `.taste-skill/lineup.html` offline. The letters follow your input order. Hatching represents the media, dark blocks the title, small strokes the menu and an outline the main action. These diagrams measure existing pages. Pick two pages, slide from blue to orange and switch to the phone width. Do the title and photo land in the same place again? Try changing their relationship before changing the colors. The tool uses the same checks as `--against`. It counts a clickable photo once. You can inspect any pair with a shared size. The tool stays outside the skill ZIP.

Open **Type and color** to compare heading size, weight, line height, letter spacing and the fill of a short control outside navigation. The report stores rounded CSS values for these details. It omits font names and button text. Gradients or transparent fills may give no result. In a group of at least three, the overview can flag a repeated heading treatment or button hue even when pictures and positions change. Treat a shared brand as a reason to keep useful consistency.

For a side-by-side preview add `--screens` before the report paths. Keep each original set of JPEGs next to its report. The output now contains reduced screenshots, so keep it private. Switch between the photos and measured boxes or use Reveal to slide one opening over the other. The tool also compares color and detail inside the measured pictures. It can catch one photograph that moved across the page. A different crop can escape this check. Review the pictures yourself, especially when several openings use the same material.

To compare the rest of the site, use `--pages` in place of `--screens`. Each report needs its original `--full` set including `page.jpg`. Open **Below the opening** and try the same pair halfway down and at the end. You can also see both full lengths. The joined screenshots are for judging composition. A pinned item can appear twice and missing stretches leave gaps. Check the original sites for motion and small type.

Look for a repeated arrangement of light and dark areas below the first screen, even on opposite sides. Either screenshot option can flag recurring fine diagonal textures across several desktop openings. A photo of water or fabric may trigger this. Check whether the designs really repeat before changing them.

An `image-text` hint points to a line that may be hard to read over a picture or gradient. The check compares the text color with small patches of the first screenshot at each size. Open that image and look for the letters crossing a busy or similarly colored edge. Shadows, transparency, clipped text and later scroll positions can need a separate check. This hint gives no measured contrast ratio.

A `tracking` hint means two large Latin letters may overlap. The checker draws a sample of tightly spaced pairs using the font on the page and the measured distance between letters. Look at the full-size word before changing it. An intentional join in a logo can be fine. A `word-gap` hint concerns the space between words.

A `covered` hint means a different layer received hit tests at five points on a visible control. Check stacking and positioning, then try the control on a phone. An open dialog or a custom gesture may need separate testing.

A `keyboard` hint can flag a link with `display: contents`. Its children can register a tap even when Tab skips the link. Keep a box on the control. Try a subgrid to align its contents with adjacent rows. Check the focus outline and press Enter at phone width.

The full check also saves the opening at each remaining size as `1024x768.jpg`, `768x1024.jpg` and `320x720.jpg`. Use the filenames in `views[].image` from the current report. To inspect just one size and run any tasks there, replace `--quick` with `--at 320` or specify an exact size like `--at 820x1180`. Use a preset width listed above or a width of 280–1920 and a height of 320–1440. Widths under 600 use touch input. A width of 320 also requests reduced motion.

At 320px an ordinary run also tries larger [browser font settings](https://chromedevtools.github.io/devtools-protocol/tot/Page/#method-setFontSizes) after saving the opening. Use `--at 320` to repeat. Check `views[].reflow` and open any `reflow-*.jpg` named there. A price may split between digits even if the page fits. Wrap the row or move a control before reducing type. Keep long tables in their own scroll region. The samples use 16, 20 and 32px default type when supported. Fixed pixel sizes may stay unchanged. Use `--at 320 --task steps.json` to check the final state of a completed task too. Try ending just after a selection reveals its price options. See `task.reflow` or `tasks[].reflow` in that view. Motion runs skip these samples. Also [check browser zoom](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and try the controls.

For gaps between previews, add `--edges` to the default or quick run. After the desktop capture the checker resizes that tab at 900px height. It tries up to 36 widths from 320 to 1920px, including values either side of readable CSS media queries in px, em and rem. `views[0].edges` holds pairs of width and extra horizontal pixels. A `resize` hint gives a width to recheck with `--at`. Try a fresh load and a real resize there. Late layout changes, container queries and inaccessible stylesheets can escape this sample.

For a local HTML file, the preview server supports single byte ranges for video and audio. You can scrub directly to a moment in the file. Check playback on the deployment host too, as file delivery and codec support vary.

To check a saved state, quote the local filename with its query or fragment. For example, `node "<skill>/scripts/look.mjs" "index.html#pair/rain/wind/marks" --name pair` opens that pair directly in a site that implements this route. Check that the selected work and controls agree. Scroll samples begin where the link lands. Keep private data out of addresses and workflow files.

### Review the whole page

For a complete website, landing page or portfolio, add `--full` to the browser check. It includes the closer scroll samples and estimates where sections start on the sampled views. Compare `views[].shape.bands` with the actual page. Develop at least eight distinct sections including the opening unless the brief sets a smaller scope. A gallery, purchase form or plan comparison counts once. Keep navigation, footer and dialogs out of the count. The estimate can miss scenes that share one viewport or appear on scroll, so judge the sequence visually. Dashboard tasks have no length target.

Open `page.jpg` first to compare the scroll on desktop and phone. Look for an identical split repeated down the page or a choice that visitors keep having to make. Check whether each return to the subject changes what they know. This contact sheet reuses the scroll frames. A dark gap separates areas with missing coverage. A sticky header, moving image or late layout change can show up twice at a join. Use `story.jpg` to verify the individual views.

On a desktop `repeated-split` asks about three consecutive picture and text rows. Mirroring a row or cropping its picture can leave the same composition. Try a different scale or connect two steps through one object. Keep a consistent grid when people need it to compare items. The check looks at headings and media boxes, so inspect layered or moving work in the browser.

On public pages `--full` flags small text groups spread across the opening, including on phones. Inspect a `scattered-copy` finding at full size. Try one readable paragraph beside the heading, then put the detailed example where visitors can use it. Look inside artwork and diagrams too. The counter reads page text.

At desktop widths `--full` also calls attention to a large rounded inset beside a heading, many small labels in a prominent view or a dense opening. The estimate uses rendered geometry. Hidden or clipped text can still affect it. Inspect the actual picture before making changes. A real device may need a frame. A visitor may need the price and its conditions together. Keep the detail available even if it moves down the page.

`loose-lines` looks for short pieces of prose scattered through a desktop section. `repeated-point` checks whether a short section starts with terms already used together. Read it beside the earlier passage. Keep useful labels, safety reminders and facts needed at the point of choice. If the second passage adds nothing, bring a real view, result or comparison forward. Only a scroll position and a suggestion enter these findings.

At the end of a full desktop check, `short-notes` asks whether several short sections are really one passage. Leave useful facts together. `flat-exit` asks about a small group of links at the foot of a long page. View it with the scene above. If the scene already closes the story, keep the links compact. Otherwise try bringing the chosen work, destination or result into the footer. Adding height alone changes very little. Both findings are suggestions.

Compare [598 openings at two widths](tests/field/paired.md) to see how a subject, menu or caption can change position on phones. In the [study of 640 first screens](tests/field/first-views.md), composition varied by subject. Try replacing the product in a screenshot with another client's. Which part of the layout would have to move?

### Watch the transition

`--strip` takes closer stills. It can flag lettering that disappears over an image and a large pinned visual that barely changes. An intentional pause can be fine. Check the indicated range in motion.

For trusted local HTML with no live actions or network dependencies, record a short scroll in either direction. For example, watch the approach to a close-up and the way back on a phone.

```bash
node "<skill>/scripts/look.mjs" index.html --quick --motion 0:1600 --name approach
node "<skill>/scripts/look.mjs" index.html --at 390 --motion 1600:0 --name return
```

Open the [animated WebP](https://developers.google.com/speed/webp/docs/riff_container#animation) files named in `views[].motion.file` and the timed samples in `story.jpg`. Add `--strip` to keep the full stills sequence in `story.jpg` and save timed samples as `motion.jpg`. These files stay local. No video encoder or extra install is needed.

For a closer look, open [tools/replay.html](tools/replay.html) in a browser from your local checkout. Drop in one or two of the recorded WebPs. Pause halfway and choose **Pin frame**. Press **Next** or drag the timeline to see where the edges move. Use **Changes only** to hide areas that match the pinned frame. A stationary edge goes black. Compression can leave faint marks. Playback uses the recorded times. Desktop and phone start together, though actions can happen at different times. This optional viewer works offline and stays outside the skill ZIP.

Offsets are absolute document positions in CSS pixels, at least 32 px apart. The browser tries a wheel gesture or touch swipes up to three screens. Review the measured start and end. A swallowed swipe, nested scroller or short page can prevent playback. Each clip keeps the timing of the sampled browser frames and pauses briefly before repeating. The computer, headless renderer and recorder can all affect timing. Verify smoothness on the intended device.

Exit 1 identifies observed breakage and exit 2 an incomplete run. Review hints call for judgment. Inspect the work and try the primary task yourself. A screenshot cannot prove a workflow, a contrast sample cannot certify accessibility, and different geometry cannot guarantee originality. See the [comparison method](tests/field/compare.md) and [pilot results](tests/field/pilot.md), including where the strong prompt won.

### Try a local interaction

For a self-contained HTML prototype, a short task can replace the scroll strip. Give the same interaction to a desktop pointer and a phone touch screen. Each starts with separate browser storage. Save a JSON array in `steps.json` using your own selectors and sample text.

```json
[
  ["tap", "#edit"],
  ["see", "dialog[open]", "Change selection"],
  ["key", "Escape"],
  ["see", "#edit:focus"]
]
```

```bash
node "<skill>/scripts/look.mjs" index.html --quick --task steps.json --name edit
```

Open `.taste-skill/look/edit/story.jpg`. It includes the opening, each visible checkpoint and the first unmet step for each width. Check whether the image, wording, price or record changed as expected. A failed step returns exit 1. Check the selector too.

To watch a transition between checkpoints, record a single task in the same tab.

```bash
node "<skill>/scripts/look.mjs" index.html --quick --task steps.json --motion task --name opening
```

Open the WebPs in `views[].motion.file` and the timed samples in `motion.jpg`. Follow one action through the middle of the change. Does the selected item stay in sight? Can you see what changed beside the control on a phone? The clip shows the interaction even when the page stays still. A failed checkpoint ends the recording. Run tasks that use `reopen` separately without `--motion task`. Use sample data only. The recording can show everything in the viewport.

To check several independent paths in one browser launch, repeat `--task` up to three times. Add `--strip` for the scroll study in the same run.

```bash
node "<skill>/scripts/look.mjs" index.html --strip --task steps.json --task undo.json --name review
```

This saves the scroll sheet as `story.jpg` and the two workflows as `task-1.jpg` and `task-2.jpg`. Without a separate scroll pass the first task occupies `story.jpg`. Use the filenames in `report.json` under `taskSheets` for the current run. Each workflow gets fresh storage on each device. A failed step ends that path. The other paths still run.

- `tap` clicks or taps the center of one visible target, scrolling it into view if needed. For a hidden radio, tap its visible label. To place a pin, try `["tap","#art",20,70]` at 20% across and 70% down the artwork.
- `["drag","#art",80,50,20,50]` moves left across that surface with a mouse on desktop and touch on the phone. Coordinates are whole percentages of the full target measured from its top left. Keep the gesture visible and at least eight pixels long. Check its effect with `see`.
- `["scroll","#total"]` brings a single element into view without clicking it. Use this before `see` to read a later section or check a disabled control. Use `see` alone when the result should already be visible.
- `see` checks a CSS selector in the viewport. For a keyboard focus check like `["see","#dial:focus"]`, the four visible edges of a ring can establish focus even when another control occupies its center. An optional third string checks case-sensitive text. Use a narrow selector to distinguish a changed value from its old label. At successful checkpoints the tool rechecks overflow, cut text and visible text on solid backgrounds. It skips this extra pass during task recording.
- `key` sends Tab, Shift+Tab, Enter, Escape, Space, Home, End or an arrow key such as ArrowDown.
- `type` inserts sample text in a focused search field, text input or textarea. In a number field use digits and a decimal point without units, as in `["type","245.5"]`.
- Use `["reopen"]` once between steps to check saved work in a new tab. It opens the original file and fragment. The task keeps its local storage. Each new workflow and width starts fresh. For example, try `[["tap","#save"],["see","#status","Saved"],["reopen"],["see","#plan","Saturday"]]`.

Use at most 24 steps and 8 checkpoints per task. End with `see`. Use only trusted static files with local assets, synthetic data and no live actions. This mode rejects server URLs and restricts requests from the test tab to the static preview. Pages can still run scripts. Keep secrets, live submissions and downloads out of the test. For a live development app, use its existing test environment.

</details>

## Earlier kit builds

The [2.5 workflow](skills/taste-skill/references/kit.md) remains available for an active kit build or an explicit kit request. It uses a dealt plan, shared assets and its own finish gate.

## Optional full-kit tools

These are available in the full repository. The default 2.6 workflow above can run without them.

[Website studies](skills/taste-skill/assets/studies/README.md) includes 232 editable components and 6 layouts based on observed interactions. Run `node skills/taste-skill/scripts/studies.mjs --gallery` from the repository root. Choose **Customize** and **Get files** to export the current settings with React, TypeScript, plain HTML and the selected media.

| Tool | What it does |
| --- | --- |
| `scripts/start.mjs` | Deals a palette and a Google Fonts pairing for the page kind and prints the `<head>` links and `:root` tokens. |
| `assets/layout/deal.mjs` | Chooses an opening from the full kit. Use `assets/layout/check.mjs` to test long headlines. |
| `scripts/photos.mjs` | Deals vetted photographs by trade, enforces image weight and writes the one footer credit line. |
| `scripts/icons.mjs` | Resolves real brand and interface icons into local SVG files. |
| `scripts/effects.mjs`, `scripts/moments.mjs` | Deal shader grounds for tech, gaming and software pages, and the moments for every kind. |
| `scripts/gate.mjs`, `scripts/copy-lint.mjs` | The finish gate (also a Stop hook) and the copy linter it runs. |
| `scripts/consistency.mjs` | The checker: renders the page in headless Chrome over HTTP at `1440`, `1024`, `820`, `768` and `390` and prints PASS, WARN or FAIL per rule. |
| `scripts/perf.mjs`, `scripts/shoot.mjs` | Page weight and speed, and full-page and per-section screenshots. |

For the full sequence and its additional checks, follow the [kit guide](skills/taste-skill/references/kit.md).

## Moved skills

This repository includes `design-taste-frontend` and `taste-copywriting`. The older specialist skills now live in separate repositories and keep their original install names.

| Install name | Where it lives now |
| --- | --- |
| `high-end-visual-design`, `minimalist-ui`, `industrial-brutalist-ui`, `gpt-taste`, `stitch-design-taste`, `design-taste-frontend-v1`, `design-taste-frontend-v2-experimental` | **[Leonxlnx/taste-skill-classics](https://github.com/Leonxlnx/taste-skill-classics)** |
| `imagegen-frontend-web`, `imagegen-frontend-mobile`, `brandkit`, `image-to-code` | **[Leonxlnx/imagegen-skills](https://github.com/Leonxlnx/imagegen-skills)** |
| `redesign-existing-projects` | Part of `design-taste-frontend`, which audits an existing page in a real browser before changing anything |
| `full-output-enforcement` | Removed. For the same problem, see **[Leonxlnx/unlazy](https://github.com/Leonxlnx/unlazy)** |

Install a moved skill from its new repo under the same name:

```bash
npx skills add https://github.com/Leonxlnx/taste-skill-classics --skill "high-end-visual-design"
```

## Common Questions

**What does the skill need?**
Node 22 or newer and Chrome, Edge or Chromium. In the full kit, ffmpeg is optional for WebP output and photo crops. The local browser loads whatever the page references. The full Claude hook checks only an armed kit build. See [SECURITY.md](SECURITY.md).

**Where do the pictures come from, and can I use them?**
Start with the client’s material. Use licensed, clearly identified stand-ins only when they depict the right subject. The full kit offers a [photograph guide](skills/taste-skill/references/photos.md) and credit tooling. Never present someone else’s work as a client project.

**Does it work with React, Vue, Svelte, plain HTML?**
Yes. Keep the existing stack and design system. Point the browser check at the local development URL or a static export. A new empty folder can use plain HTML, CSS and JavaScript.

**When does a page get shaders or scroll effects?**
Use movement to clarify a change in the actual subject, and check its resting states and reduced-motion behavior. A dashboard usually needs clear feedback during a task. A portfolio might use an ambitious transition from an overview into one work.

## Support the project

If Taste Skill helps you, consider sponsoring:

[Sponsor on GitHub](https://github.com/sponsors/Leonxlnx)

### Open Source Supporters

<table align="center">
  <tr>
    <td align="center" width="104"><a href="https://www.kimi.com"><img src="assets/sponsors/kimi-icon.png" alt="Kimi" width="52" height="52" /></a></td>
    <td><a href="https://www.kimi.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://kimi-file.moonshot.cn/prod-chat-kimi/kfs/4/1/2026-06-05/1d8h69mt3v89kkekg24gg" /><img alt="Kimi Open Source Friends" src="https://kimi-file.moonshot.cn/prod-chat-kimi/kfs/4/1/2026-06-05/1d8h69fudcmosb3pipls0" height="42" /></picture></a><br /><sub><a href="https://platform.kimi.ai?track_id=track-20f0d64bcaba419bb425a3e8c306f65d&aff=taste-skill"><strong>Get a Kimi API key</strong></a>: taste-skill users get 10% bonus API credits on their first purchase.</sub></td>
  </tr>
  <tr>
    <td align="center" width="104"><a href="https://vercel.com/open-source-program"><img src="assets/sponsors/vercel-logo.svg" alt="Vercel" width="52" height="52" /></a></td>
    <td><a href="https://vercel.com/open-source-program"><img src="assets/vercel-oss-program-badge.svg" alt="Vercel Open Source Program" height="28" /></a></td>
  </tr>
</table>

### Community Sponsors

<p>
<a href="https://github.com/dnakov"><img src="https://github.com/dnakov.png" width="40" height="40" style="border-radius:50%" alt="dnakov" title="dnakov" /></a>
<a href="https://github.com/AkramReshad"><img src="https://github.com/AkramReshad.png" width="40" height="40" style="border-radius:50%" alt="AkramReshad" title="AkramReshad" /></a>
<a href="https://github.com/ajmalaksar25"><img src="https://github.com/ajmalaksar25.png" width="40" height="40" style="border-radius:50%" alt="ajmalaksar25" title="ajmalaksar25" /></a>
<a href="https://github.com/krikkkk"><img src="https://github.com/krikkkk.png" width="40" height="40" style="border-radius:50%" alt="krikkkk" title="krikkkk" /></a>
<a href="https://github.com/navanchauhan"><img src="https://github.com/navanchauhan.png" width="40" height="40" style="border-radius:50%" alt="navanchauhan" title="navanchauhan" /></a>
<a href="https://github.com/robinebers"><img src="https://github.com/robinebers.png" width="40" height="40" style="border-radius:50%" alt="robinebers" title="robinebers" /></a>
<a href="https://github.com/JKc66"><img src="https://github.com/JKc66.png" width="40" height="40" style="border-radius:50%" alt="JKc66" title="JKc66" /></a>
<a href="https://github.com/u2393696078-rgb"><img src="https://github.com/u2393696078-rgb.png" width="40" height="40" style="border-radius:50%" alt="u2393696078-rgb" title="u2393696078-rgb" /></a>
<a href="https://github.com/a-human-created-this"><img src="https://github.com/a-human-created-this.png" width="40" height="40" style="border-radius:50%" alt="a-human-created-this" title="a-human-created-this" /></a>
<a href="https://github.com/AtharvaJaiswal005"><img src="https://github.com/AtharvaJaiswal005.png" width="40" height="40" style="border-radius:50%" alt="AtharvaJaiswal005" title="AtharvaJaiswal005" /></a>
<a href="https://github.com/ghughes7"><img src="https://github.com/ghughes7.png" width="40" height="40" style="border-radius:50%" alt="ghughes7" title="ghughes7" /></a>
<a href="https://github.com/mccun934"><img src="https://github.com/mccun934.png" width="40" height="40" style="border-radius:50%" alt="mccun934" title="mccun934" /></a>
<a href="https://github.com/techmedic5"><img src="https://github.com/techmedic5.png" width="40" height="40" style="border-radius:50%" alt="techmedic5" title="techmedic5" /></a>
<a href="https://github.com/bytewerk-dev"><img src="https://github.com/bytewerk-dev.png" width="40" height="40" style="border-radius:50%" alt="bytewerk-dev" title="bytewerk-dev" /></a>
<a href="https://github.com/LuisGot"><img src="https://github.com/LuisGot.png" width="40" height="40" style="border-radius:50%" alt="LuisGot" title="LuisGot" /></a>
<a href="https://github.com/oskar-collab"><img src="https://github.com/oskar-collab.png" width="40" height="40" style="border-radius:50%" alt="oskar-collab" title="oskar-collab" /></a>
<a href="https://github.com/denvit"><img src="https://github.com/denvit.png" width="40" height="40" style="border-radius:50%" alt="denvit" title="denvit" /></a>
<a href="https://github.com/onedollarstock"><img src="https://github.com/onedollarstock.png" width="40" height="40" style="border-radius:50%" alt="onedollarstock" title="onedollarstock" /></a>
<a href="https://github.com/KANA-33"><img src="https://github.com/KANA-33.png" width="40" height="40" style="border-radius:50%" alt="KANA-33" title="KANA-33" /></a>
<a href="https://github.com/emilkowalski"><img src="https://github.com/emilkowalski.png" width="40" height="40" style="border-radius:50%" alt="emilkowalski" title="emilkowalski" /></a>
<a href="https://github.com/AnthonyLiuVa"><img src="https://github.com/AnthonyLiuVa.png" width="40" height="40" style="border-radius:50%" alt="AnthonyLiuVa" title="AnthonyLiuVa" /></a>
<a href="https://github.com/Wolfy18"><img src="https://github.com/Wolfy18.png" width="40" height="40" style="border-radius:50%" alt="Wolfy18" title="Wolfy18" /></a>
<a href="https://github.com/Gigslol"><img src="https://github.com/Gigslol.png" width="40" height="40" style="border-radius:50%" alt="Gigslol" title="Gigslol" /></a>
<a href="https://github.com/moritz-mode"><img src="https://github.com/moritz-mode.png" width="40" height="40" style="border-radius:50%" alt="moritz-mode" title="moritz-mode" /></a>
<a href="https://github.com/gabrielbaumgratz"><img src="https://github.com/gabrielbaumgratz.png" width="40" height="40" style="border-radius:50%" alt="gabrielbaumgratz" title="gabrielbaumgratz" /></a>
</p>

<p align="center">
 <a href="https://www.star-history.com/leonxlnx/taste-skill">
  <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/badge?repo=Leonxlnx/taste-skill&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/badge?repo=Leonxlnx/taste-skill" />
   <img alt="Star History Rank" src="https://api.star-history.com/badge?repo=Leonxlnx/taste-skill" />
  </picture>
 </a>
</p>

<sub>Feedback: open an issue or pull request, DM [@lexnlin](https://x.com/lexnlin) or [@blueemi99](https://x.com/blueemi99), or email [hello@tasteskill.dev](mailto:hello@tasteskill.dev).</sub>

<sub>Taste Skill has no official token, coin, or crypto project. Any token using my name, image, or project is unaffiliated and not endorsed by me.</sub>

## License

[MIT License](LICENSE) · Copyright (c) 2026 Leonxlnx
