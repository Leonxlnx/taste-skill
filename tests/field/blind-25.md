# A blind review of 25 websites

The study covers 19 briefs. Sixteen stand alone. A guesthouse, a software API and a shop each run three times. Within each set, one sentence changes between a direct request, a visitor’s point of view and a task-led instruction. See [the generator](blind-25.mjs). No agent, network or file access is needed to print the briefs.

## Set up the study

Use one commit, model, effort, budget, tool set and runtime throughout. Record them. Use Node 22 or later. Run the following in a fresh checkout.

```sh
node tools/pack.mjs
node tests/field/blind-25.mjs --check
node tests/field/blind-25.mjs plan
node tests/field/blind-25.mjs brief 01
node tests/field/blind-25.mjs gallery
```

Save stdout as UTF-8. Keep the plan with the coordinator. Print briefs for 01 through 25 one at a time. Give each worker only the text of one brief and a separate empty project with the extracted design skill at `.agents/skills/design-taste-frontend/SKILL.md`. A fresh context starts without conversation history, old installations, peers’ code, the plan, this document, ratings or feedback. Allow the worker to check their own work before handing it over.

For each matched set prepare one identical, independently redistributable source folder. Copy it to `inputs/` in each of the three workspaces. Record file hashes. Use six photographs of the same accommodation for the hotel, four matching bottle and serving views for the shop and two local help documents for the API. Include the same source notes and licences within each set. Provide no finished templates, CSS, screenshots or layout recommendations. Each matched brief includes the same first style command. Record skipped draws and changes of direction. Start each run independently, even if a previous site failed.

## Review the first handoff

Preserve the unmodified output, exact brief, editable source, credits, version, actions tried and any failures. Use local, isolated browser profiles with no credentials. Check relative paths from a subdirectory. Verify both subpages, the primary task, return navigation, a changed choice and a reduced-motion visit. Never submit to a live service. Record overflow and unreadable text at 390 and 1440 pixels. Keep failed attempts visible. If the environment interrupts a run, record the reason before retrying. Do not select the best of multiple designs.

The gallery command prints a static HTML file. Save it as `index.html` at the root of a separate results directory. Each ID uses these paths.

| Path for project 01 | Contents |
| --- | --- |
| `sites/01/index.html` | First handoff with its relative assets and linked pages |
| `proof/01/home.jpg` | Opening at 1440 × 900 |
| `proof/01/middle.jpg` | Halfway through the scrollable range at 1440 × 900 |
| `proof/01/end.jpg` | Bottom of the page at 1440 × 900 |
| `proof/01/inside.jpg` | First linked detail page at 1440 × 900 |
| `proof/01/phone.jpg` | Halfway through the scrollable range at 390 × 844 |

Use CSS pixels, one device pixel per CSS pixel. Wait for fonts, images and the settled page state. Capture actual failures or mark the missing view, never substitute another site. Keep a second record of the main interaction as a short local recording or consecutive frames. For an app with no vertical scroll, use the primary workflow for the middle and its result for the end. Note the exception.

Open the results root on a local HTTP server. The first view compares middles. Record the ID and one concrete observation per problem. Judge the full sites before opening the plan. Check whether a visitor knows what to do, whether the middle teaches anything new, whether words and images belong together, what motion explains, whether the final action works and what remains useful in the footer. For software, try selecting text and reversing the scroll. Check the same task on a phone.

After review, use the plan to pair each score with a wording. Report preferences and failures by subject. A single site per combination shows examples of model behaviour. It cannot separate a prompt effect from sampling noise. Keep generated sites, screenshots, recordings, packages and source assets outside the skill repository. A small report can link to immutable results and document the reproduction steps.
