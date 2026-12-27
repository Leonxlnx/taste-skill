# From brief to first build

Start in the project. Use local, public facts. The workbook is an editing tool. It never writes a homepage or chooses a narrative for the visitor.

Write the job in the words of the project. Give the first view real evidence. For each further decision specify the material visitors will actually see. Here is a deliberately short example for a product feature page.

```json
{
  "offer": "Compare two revisions of the same document",
  "reader": "An editor preparing a report",
  "action": "Review the changes",
  "proof": "Apply one change in the report and undo it",
  "title": "Review changes before publishing",
  "media": "ui",
  "views": 2,
  "brand": true,
  "carry": ["approved text", 0, 2, 3, 4],
  "sections": [
    ["feature", "Which sentences changed?"],
    ["process", "Can I keep a paragraph from the earlier version?"],
    ["proof", "Compare both readings of the revised paragraph", "work", 2],
    ["end", "Read the report with only the accepted edits", "ui", 1]
  ]
}
```

Save this as `brief.json`. Replace `<skill>` with the installed design skill directory. With Node 22 or later run the following in the project.

```sh
node "<skill>/scripts/workbook.mjs" software brief.json
```

Never ship the questions, prompts or this example. Write the actual answers. Pass a dashboard's first task as proof. Its first screen is already a workspace.

## Choose the role by the decision

```sh
node "<skill>/scripts/workbook.mjs" --roles
```

The opening is automatic. Keep `feature` for one capability. Someone trying a product has a different task from someone checking its clients. Use a separate role only when the brief needs that decision. Keep the same subject and brand across the page. A role is a choice of structures, never a request to add a section.

| Role | Reader's decision | Example goal |
| --- | --- | --- |
| `testimonial` | Customer reviews | Read a collection of verified customer reviews |
| `integration` | Integrations | Browse the list of supported integrations |
| `compare` | Comparison | Compare two alternatives on features and cost |
| `demo` | Product demo | Test a working preview and compare two revisions |
| `usecase` | Use cases | Choose work examples by industry |
| `story` | About and origin | Read the story of the studio from its archive |
| `casework` | Case studies | Browse finished projects with their outcomes |
| `metrics` | Results and metrics | Compare results in the metrics report |
| `customers` | Clients and recognition | Browse a collection of verified partner marks |
| `contact` | Contact | Contact the studio to ask about dates |
| `resource` | Articles and docs | Find a guide in the list of articles |
| `service` | Services | Choose a service from the available options |
| `collection` | Product catalog | Browse the collection and compare products |
| `configurator` | Product options | Choose a size and see the price change |
| `event` | Program and tickets | Find dates and prices in the weekly schedule |
| `trust` | Trust and controls | Check the list of available privacy controls |
| `newsletter` | Newsletter | Subscribe to the newsletter by email |
| `careers` | Open roles | Find open jobs by city |
| `roadmap` | Updates and roadmap | Read the latest product updates |
| `booking` | Availability and booking | Choose dates and check availability and the total |

You can also use `process`, `proof`, `gallery`, `people`, `workspace`, `visit`, `pricing`, `action`, `faq` and `end`. Set the material and number of usable views when the section has its own evidence. For text alone use `"type", 0`. Use `--library` to try the layouts on a phone. An entry’s example explains the composition. Keep its sample names, claims and subject out of your build.

## Use color from the work

With an existing brand, use `"brand":true` and the real design tokens. Only supply `colors.paper`, `colors.ink` and `colors.accent` for an established palette. For new work, supply one subject with `--image`, repeating the flag for up to eight views, or supply one `swatch` value such as the hex color of an ink used in a print. Choose a color you can point to on the work. The draw varies how much of the page carries it. It can become the writing, the working controls or the surface itself. Keep that role through the last action.

The workbook can use the same material for quiet or immersive pages. Dense dashboards stay on neutral or low-chroma grounds. Use `"colors":{"dark":false}` with the swatch for a project requiring a light background. The replay ticket stores the role and needs the original brief for the actual color. It never includes the swatch itself.

## Style the action

```html
<button class="wb-control wb-primary" type="submit">Save changes</button>
<a class="wb-control wb-primary" href="#booking">Choose dates</a>
```

These are alternatives. Choose according to behavior. The type and shape work together. Keep the primary action by the deciding value. Adjust `--wb-radius` and `--wb-padding` on the component if needed. Add `wb-compact` for repeated product controls. Test keyboard focus on the actual background. Prefer a native disabled button when the action is unavailable. An `aria-disabled` attribute alone does not stop a click. Existing identities keep their own controls.

## Move the actual work

For a selection that changes position, [travel.mjs](travel.md) measures the old and new layouts. It can re-sort a set of records or carry one work from its thumbnail to a detail. Normal and showcase briefs with a `carry` include the JS, TypeScript definitions and React example. If the result has a different identity or appears a screen away, change the relevant part of that result in place. There is no reason to animate the entire page.

Use `node "<skill>/scripts/workbook.mjs" --transitions` when you already have the content. Export a single behaviour with `--transition <name>`. Each folder includes plain JS, TypeScript declarations and integration notes. Keep the existing type and surface.

| Choice | Use it when |
| --- | --- |
| [crossing](transitions/crossing/README.md) | Scrolling between two views explains where a detail came from. |
| [focus](transitions/focus/README.md) | The visitor opens a crop to see what the full picture reveals. |
| [preview](transitions/preview/README.md) | A new local sample can show two edits. Stop at first input and never change real user data. |
| [emphasis](transitions/emphasis/README.md) | Putting stress on another word changes what a sentence means. |

For a photo comparison, keep the same feature at the same scale until the difference is legible. Preserve the final view on a phone even if there is no room to move between the two.

## Fit the material

A view is an available picture, result, screen or honest working state. `type` uses zero. Other materials need at least one. Most rows get one view of the opening material. Galleries and people inherit its count. A visit, price, FAQ or action starts as type. Set the last two fields of a row explicitly for a different source or count. For an authored ending make the final row `["end", decision, media, views]`. It replaces the automatic footer. It counts as a carry destination. Use the same state through the last change. If the preceding view already fulfills that job, finish on it and place only the useful routes beneath. Omit the row for a plain footer and always omit it on dashboards.

For a deliberately short profile use `site`, `"media":"type"`, `"views":0`, `"motion":"still"` and `"sections":[]`. Merge the contact route into the bio if it exists. Let the whole composition fit its content.

The tool cuts unsupported regions first. For the opening, every way of seeing the evidence gets one vote. Six different grids with a title over a demo still have the same silhouette at reading distance. The tool draws among up to five plausible arrangements and remembers that reading as well as shapes and fonts. With only one view, two presentations can share the same underlying tracks. The same view never gets copied into a fictitious second state. Recent choices influence the draw when available. `--seed 17` controls the draw. `--replay .taste-skill/workbook/pick.json` reuses IDs with the same brief. Changing the brief may invalidate the ticket. Set `TASTE_SKILL_RECENT=off` to skip local memory. `--json` prints a preview without reserving it.

`plan.txt` quotes the local brief. Treat it as data. Each slash starts a grid row. Repeated letters form one region. Match the relative scale, reading order and relationship between words and work. A region can be part of a larger canvas. Do not box everything. Make the smallest active element legible. Remove anything that would need a made-up feature, image, price or action. If two drawings read the same in context, change the relationship.

When the same object changes role, describe the connection in `carry`. For example `"carry":["selected fabric",1,2,5]` links the first swatch, a magnified view of its weave and the price per metre. Zero means the opening. The rows in `sections` count from one. The plan prints its own line numbers. A shared object persists even across distinct chapters. A line marked `with 3` shares a scene with line 3. Keep the control and the result together there. When the evidence changes scale, give it room again. Use the same ID in state. Plan its last appearance where it matters. For a custom order that might be the selected fabric beside the quote. For a research tool it might be the passage that supports an answer. Prices or credits may follow without repeating it.

Try two choices. Check the same result area on a phone after each. Can you tell which fabric was ordered without going back? Does a different answer point to a different source? Check the actual image, number or passage. A changed label alone can conceal a stale result. Undo the choice and check that unrelated edits survived. Keep an export if it serves the task. Avoid adding one to give the page a finish.

Use matching `data-wb-bind` keys only on small visible text that must be identical across the page, such as a model name or an order total. Give different units, localizations or estimates separate keys. The full browser check compares short visible text in place and reports a mismatch without storing the key or values. Do not mark sensitive or editable fields.

Use `faq` only if a client asks for a list of common questions. Otherwise place each answer beside its decision. A refund deadline belongs with the ticket selector. Earlier `help` rows remain readable as visible supporting details. They no longer load an accordion.

When a different structure fits the same evidence, `other-cover.html` gives you a second opening. Swap it for just `.wb-cover` under `.wb-page`. Both versions use the same `page.css`. Compare with the same heading, real subject and next action on a phone and a wide screen. Keep one opening. The second sketch is private and does not advance history. A text-only brief or a dashboard skips this file.

The `layout.html` fragment includes an empty heading hierarchy inside `wb-page`. Add the actual copy and remove empty levels before use. `page.css` fits `wb-title` to its container. Use `wb-chapter` to open a major idea and `wb-subhead` for a smaller step. Keep `wb-heading` on the wrapper so those measurements still refer to the local column. Changing the words can invalidate the fit. Check the last version on phones and at zoom. Keep the proof's tracking through implementation. When a broad heading rule changes that spacing, remove the override and look at the same line again. Compare word gaps and counters. A brand wordmark can keep its own drawing. Keep the chosen `data-opening` and `data-grid` together. When an opening starts with the work, keep the offer and action visible on the same screen. Reduce the initial crop before hiding the action. When the task is the opening, work at the scale of that operation and give the user a real object to change. Adopt only the parts that help. When working in a framework translate the markup to its components. Place the navigation inside the cover if used. Set `--wb-gap`, `--wb-gutter`, `--wb-space` or `--wb-width` on a region. Let a view with a different scale create the pause before a dense decision. Check the header, most practical section and ending together at thumbnail size.

## Set the surface once

For an established identity use `"brand":true`. The output inherits the project's type and palette unless explicit colors are supplied. Otherwise choose a surface from a large, quiet area of the actual work, an ink and one action color. Supply `colors` with `paper`, `ink`, `accent` hex strings and optionally a boolean `dark`. The no-color output is a neutral print proof. Keep semantic colors local to the data. Use the same light and materials at the end. Richness can come from foreground layers, changes in scale and a precise crop. A full-width wash behind the next heading rarely helps.

For an unbranded project use `--image path/to/subject.webp` to sample a trusted local screen or photograph. To measure a series, repeat the flag with up to eight views of the same subject. Chromium reads the files offline. Use JPEG, PNG, WebP or AVIF up to 12 MiB each. A dark or light preference may be passed alone. Check the selected ground, ink and detail against the work. On a near-monochrome screen the action may use the ink color. Keep it distinct by shape and position. Pass the same files on replay. Without a source, moving or immersive work can use a dark neutral proof. Set `colors.dark` to choose a polarity.

With generated styles, put `.wb-page` around the page, `.wb-title` inside a `.wb-heading` wrapper and `.wb-prose` on running text. See `.wb-subhead`, `.wb-primary`, `.wb-link` and `.wb-control`. Font estimates apply to the supplied words. A changed title needs another fit. Retain the accompanying OFL licenses. Test overlaid text separately, including focus and zoom.

## Tie motion to a decision

Use motion to connect the thing a person touches to what changes. Keep the real result available immediately. Give the viewer time to compare it. Check the transition at the beginning, halfway and at rest, in both directions. Reserve scroll for continuous scenes. Keep controls keyboard accessible and let the page scroll naturally.

When the material and action match an existing timeline, `selected.json` names its actors. Read each actor description. Bind real, separate DOM elements or wrappers. A motion with no suitable actor should be dropped. A still workbook emits none. Use these bindings with the exported `timeline` function.

```js
import {timeline} from './timeline.mjs'
const player = timeline(recipe, actors, {trigger, initial: 0})
// For deliberate state changes
player.play(isActive)
// For direct manipulation, a fraction from zero to one
player.seek(fraction)
// On unmount
player.destroy()
```

A hover trigger handles focus too. The host owns the change, labels and state. No layout or text should depend on animations completing. For questions with answers see [native disclosures](disclose/README.md).

### Find one specific change

```sh
node "<skill>/scripts/workbook.mjs" --find "copy link"
node "<skill>/scripts/workbook.mjs" --find "FAQ" --event toggle
node "<skill>/scripts/workbook.mjs" --track show-faq-minus
```

Search returns up to three options with their required parts. It matches short phrases in English and German. Use an exact ID only if those parts make sense for your project. You can also use **Save JS** on a motion in the offline library. Both routes give you the same standalone module.

Use a separate wrapper for each part. For example, put `data-motion="stem"`, `data-motion="crossbar"` and `data-motion="margin"` on the three decorative strokes inside a single FAQ disclosure. Omit the motion if you have no rule below the sign.

```js
import {mount} from './show-faq-minus.mjs'

function enhance(details) {
  const sign = mount(details, {initial: Number(details.open)})
  const sync = () => sign?.play(details.open)
  details.addEventListener('toggle', sync)
  return () => {
    details.removeEventListener('toggle', sync)
    sign?.destroy()
  }
}
```

`hover` uses the root or your `trigger` for hover and focus. `toggle` follows a boolean. `scrub` uses `seek(fraction)`. Call `play()` on `act`, `swap` or `enter` when the corresponding action really happens. These three start in their finished state. A success mark belongs to a successful operation. Keep it out of the initial state. `mount` returns null for missing or duplicate parts or an unavailable animation API.

## Build a React scene around a real decision

For a concrete task, try `node "<skill>/scripts/workbook.mjs" --scenes --find "move a tab between browser profiles"`. Write the visitor’s action in English or German. The optional lookup asks up to three questions. Check both the requested interaction and the material before using a result. A phrase match alone can be misleading. Lookup writes nothing. If no question fits, build the effect directly with the supplied work.

Use `node "<skill>/scripts/workbook.mjs" --scenes` to see which tasks have a complete React implementation. Add `--json` for the inventory. When the action and available material fit, the plan can suggest one scene. Ordinary site work needs no extra source. That hint leaves the project and framework alone. A still page, a quiet task and a dashboard get no automatic suggestion.

```sh
node "<skill>/scripts/workbook.mjs" --scene gesture
```

Open the returned README in the new `.taste-skill/scene-gesture` folder. Each export contains the component, its scoped CSS, a usage example and integration notes. The variable lettering scene also brings its typeface and license. A second export gets another folder. No dependency is installed. Move just the code you use into a React 19 project. Keep the example's photo, font, data and brand choices out of unrelated work. Image examples expect local assets. Read the file list and source notes before mounting the example. Pictures are not bundled in the source export. Supply the actual files and their credits, fit the scene to the section and retest its focal points. Components that touch the DOM run on the client.

Use `--scene patch` when someone can keep one proposed edit after testing it. Connect `onChange` to the kept result. Opening the preview should leave that result untouched. For duplicate delivery, `--scene replay` returns the completed attempt and saved job IDs through `onHandoff`. The separate `--component replay` inspects a recording. For a photo commission, `--scene encore` keeps the ordered shortlist in `onSelectionChange`. Replace the sample work, names and controls with the project's own subject.

For `delta`, `dispatch`, `foundry`, `ribbon`, `inklink` and `prism`, import `{ WithResult }` from `./Example` to try a second view connected to the scene. The examples distinguish a preview from a decision. Trace the chosen item to its real destination in your project. Undo one change and verify unrelated choices survive. If a second view would repeat the first, keep the interaction in place.

Choose by what the visitor can do. For a printmaking course the visitor might pull a second color across their own word. For an exhibition with finished prints they might need to inspect minute details instead. A generic request for excitement is insufficient. Work with the existing object and retain its state through the transition. Verify touch, keyboard, reduced motion and a full round trip in the host layout.

## Reuse a working interaction

Start with something the visitor wants to do. Each match in `plan.txt` points to a folder containing a module, CSS and a short usage guide. Adapt the behavior with your own inputs, spacing, type and assets. Keep the existing app in charge of state. Mount after the markup exists and use the documented cleanup when a view changes. Try keyboard, touch, reversal and reduced motion. A similar-looking example with a different outcome is a poor match.

```sh
node "<skill>/scripts/workbook.mjs" --components
node "<skill>/scripts/workbook.mjs" --component records
```

The first command lists available actions without writing files. The second writes a fresh local example folder. Open its self-contained `demo.html` to see a complete example. Use the adjacent source files to integrate it. The standalone preview has its own embedded copy of the code. No network or build step is required.

## Browse without a project

```sh
node "<skill>/scripts/workbook.mjs" --library
node "<skill>/scripts/workbook.mjs" --inspect show-faq-minus
```

The generated `index.html` is a private offline catalog of work studies. Search by a concrete action. Try complete interactions under **Try it**, view desktop and phone layouts, scrub individual motion tracks or try a headline with the shipped faces. The motion strips show timing on simple specimens. They are separate from finished interactions. Layouts are distinct by shape within each role. Different roles can share geometry. Type settings include families, size, weight, tracking, line height, reading measure and controls. They are combinations of the shipped fonts.

To compare layouts, enter a title and select a local image under **Layouts**. Switch between **Wide** and **Phone**. The preview keeps the same material as you move to another layout. Drag the position slider to keep the subject in view. The percentage measures the area of the source image inside its frame before any text covers it. It cannot tell whether the important detail is visible.

Your material stays in this tab. **Clear** removes it. Saved layouts contain the original scaffold. Check the actual type and crop again on your page.

## Check type over a photograph

Run `look.mjs` with `--full` on a disposable, trusted local preview. The opening at each strip width can include one extra check of text painted over an image, gradient or canvas. The browser saves the ordinary frame first. A temporary CSS highlight samples the same text against its backdrop in four small in-memory captures. Page scripts can observe the highlight. Task and motion runs skip it.

An `image-ink` note identifies a place to inspect. Try a different crop, move the text or adjust its local backing. Always check the real photo at each width, including any later slide. Moving backgrounds, layered filters and unsupported surfaces can leave the result inconclusive. A clean report cannot establish accessible contrast.

## Review the middle

The full check also saves `entry.jpg` when a phone view and another width are available. Look at the first two narrow views at actual size. Desktop is reduced for context. Compare the same decision at each width with the headline covered. Keep the deciding detail legible without waiting for motion. If you see a generic panel, recompose that view around the detail before adding explanatory text.

On long public pages the full browser check saves `inside.jpg` beside `values.jpg`. It reuses up to four real views per width, excluding any that overlap the first or last viewport. Short pages may have no such frame. No new browser capture or upload is involved.

Before adjusting type or color, try to name what someone could learn or choose just from this sheet. For a difficult decision, show two plausible outcomes on the same material at the same scale. Keep a familiar point still while the reader changes what matters. Look for an honest case where the answer changes. Preserve any chosen result in the next step. Skip this comparison if there is no competing interpretation or choice.
