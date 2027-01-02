# One identity through the visit

Use Node 22 or later from the project. Set SKILL to the installed skill directory in these examples. The brief is the same private workbook brief. The profile belongs in a separate folder with licensed WOFF2 files and notices under `fonts/`.

~~~sh
node "SKILL/scripts/compose.mjs" site brief.json --profile identity/brand.json --json
node "SKILL/scripts/compose.mjs" site brief.json --profile identity/brand.json
~~~

The first command validates the chosen palette, fonts, weights and sample roles without writing. The second runs the workbook with that identity fixed. Each proof has a fresh local folder. Open `type.html`, check the real title and one particularly difficult section heading at 320, 390 and desktop width, then verify the actual implementation. The proof tries one line, then two. A red outline means shorten the words or free more width. Never hide overflow to pass.

### Example profile

These numbers illustrate the file format. Use values from the actual brand. The role sizes describe measured type at widths 390 and 1440. Use the real supported range for each font and contrast-check every text or interactive colour pairing. Set `mode` to `dark` on a dark ground.

~~~json
{
  "title": "Karo",
  "display": "Bricolage Grotesque",
  "body": "Bricolage Grotesque",
  "weight": 800,
  "read": 455,
  "ink": "#3b0b0b",
  "paper": "#ffdfd2",
  "accent": "#ad0b2b",
  "secondary": "#ffbcd3",
  "controlPairs": [["accent", "paper"], ["accent", "secondary"]],
  "textPairs": [["ink", "paper"], ["ink", "secondary"]],
  "fonts": [
    {"family": "Bricolage Grotesque", "file": "bricolage-grotesque-latin.woff2", "weight": "200 800", "notice": "bricolage-grotesque-OFL.txt"}
  ],
  "roles": {
    "title": {"phone": 47, "desktop": 127, "weight": 800, "tracking": -0.052},
    "chapter": {"phone": 32, "desktop": 72, "weight": 590, "leading": 1.03},
    "body": {"phone": 16, "desktop": 21, "weight": 455},
    "action": {"phone": 16, "desktop": 17, "weight": 600}
  },
  "sampleHeading": "Deine Karo-Schnitte"
}
~~~

### Review a complete visit

Use one command for the first paint, text and heading checks, content depth, last screen, motion and reduced motion. Give it a new private directory. Test only a trusted local build with non-sensitive sample data. The screenshots and visible words belong to the review, outside public assets.

~~~sh
node "SKILL/scripts/review.mjs" http://127.0.0.1:3000/ --out .taste-skill/visit-1 --ink
~~~

For a moving product, portfolio or story add `--compact`. It repeats the live and reduced-motion scroll at 1440 × 588 and 390 × 568. Compare each width with its taller visit. The **Short window** notes flag a marked effect that changed in the tall view and showed less evidence in the short one. Verify it by eye. A different crop, a single delayed entrance or a still alternate shot may be correct. Local film and photo sequences count as changing when visible decoded pixels differ. A picture may be swapped into the same slot. A new URL with the same pixels is still a static picture. The check never presses play.

- Trace the signature action with the project’s own material. Examples include a stack separating into real layers, a selected glyph resolving to its row or the next photograph entering a moving strip. Let a later section show the result. Keep the primary action and reading order stable.
- Test the actual embed with its toolbar in place. If a sticky composition no longer fits, reframe the subject, condense its caption or run a shorter unpinned version. Preserve full section boundaries. Avoid a height rule that silently disables the whole sequence.
- Stop halfway through a pinned product view and reverse. Check the first and last useful frames, including a fast reversal while a frame loads. If the panel leaves early, inspect its nearest scrolling ancestor and the space available inside its parent. Bottom padding alone can create a long empty screen. Make the actual track tall enough. Keep native scrolling.
- Rest the pointer in a transparent corner, inspect a real mark and move away. Try touch without hover. Keep the first tap available to open the result. Switch reduced motion on halfway through, check for invisible links, leftover transforms or missing captions, then switch it off. Respect data-saving choices.

If you kept a list in the study board, add `--kept path/to/taste-studies.md`. Otherwise pass the few IDs you deliberately used, for example `--expect M19,R214,T031`. Both are optional. A mismatch is a reason to check a condition, an interaction or an intentional substitution. Never add filler to make two lists equal.

1. Mark the real offer, primary action and reading order as described below. The collection's generated HTML previews and React components already mark the element they paint. For custom mounts put `data-component="M19"` or `data-motion="T031"` on the visible host itself. Replace those sample IDs. Avoid tagging an empty wrapper.
2. Open the private `index.html`. Inspect the cold-start strips, the visible components in both motion modes, and the final screen at 1440, 390 and 320 px. Expand the reading order. An entry can be observed without changing. A button-driven effect can be entirely absent from passive scroll.
3. Exercise the main action by keyboard and touch, verify the result and the way back. Use a fresh directory after revisions. Compare the paired widths, especially the hardest crop and text wrap. If a browser check seems wrong, inspect the captured screen or use the individual tools below.

The script uses system Chrome, Edge or Chromium. It accepts a single loopback URL and blocks other origins during page visits. Use locally served materials. `--focused` fits an intentionally short task. `--advisory` treats the suggested density of effects as notes. `--selectors` accepts a JSON array of CSS selectors. Use `--title`, `--action` and `--subject` to identify a specific opening. `--json` prints a compact summary. The full measurements are in `report.json`. Exit codes are 0 for no detected problems, 1 for reported problems and 2 for an invocation or browser failure. Notes still need human review.

### Check the real page

Use a trusted loopback build and Chrome or Edge. Plan each section around a different decision. Mark the true section containers with `data-chapter` and a descriptive name. Use `data-purpose` on the visible offer and `data-primary` on the main working control. Mark a visual with `data-component` and a title effect with `data-motion` and their reference codes. A JSON list of selectors passed as `--selectors` is an alternative to chapter attributes.

~~~sh
node "SKILL/scripts/depth.mjs" --plan brief.json
node "SKILL/scripts/arrival.mjs" http://127.0.0.1:3000/ --out first-visit
node "SKILL/scripts/depth.mjs" http://127.0.0.1:3000/ --ink
node "SKILL/scripts/sequence.mjs" http://127.0.0.1:3000/ --tempo
~~~

The arrival sheet records first paint, visibility and hit area. If other heavy rendering is underway, repeat this pass before judging delay. Depth measures the reading path and checks headings, overflow and contrast samples. Use `--focused` for a deliberately short experience or a single tool. Screen counts indicate pacing. Empty padding cannot address missing evidence.

Center each substantial section below the navigation. If both neighboring panels compete with it, try continuing the paper color across a boundary or showing more of the environment around a subject. Keep small transitions and tables compact. Avoid stretching the image or padding every section to a full screen. `look.mjs --full` marks one possible `section-edges` position per sampled width for visual review.

Open a shared section directly in a fresh tab, including on a phone. Try `node "$SKILL/scripts/look.mjs" 'dist/index.html#work' --strip`. A `fragment-position` note means the requested section stayed completely above or below the screen after loading. The check leaves the entry position untouched. Give media its final dimensions early. For a late mount, resolve the fragment once the destination exists and avoid overriding a reader who has started scrolling. Use a task for hash routes, dialogs and tab selections.

Inspect [the final screen](endings.md) at rest. The `ending` report lists reachable actions and flags controls to check, including links behind overlays. A footer is separate from the section count.

The `copy` report points to repeated sample disclaimers, unfinished text and configuration sliders in English or German. These positions are prompts to review the actual words and controls. Keep legitimate sample labels and useful tools. The report never edits text or sends the page to a service.

All three visits also listen for uncaught exceptions and failed local scripts, images, fonts and other page resources. An intact heading can survive a failed interaction. Use the local file location in the report to see what stopped. Browser warnings, unsuccessful data requests and requests skipped in the local preview appear as notes. Check those individually against the product. A clean visit only covers resources that the visit reached.

Sequence checks the live and reduced-motion versions. Add another local URL to flag repeated structures. Use `--advisory` for intentionally quieter material. The result flags possible problems. Review the actual pixels and test the visitor's action yourself. A still offer, a readable instruction or a calm end frame may be the right result. Check focus, reverse scroll, delayed media and the shared or exported result separately. Keep measurements and screenshots private.
