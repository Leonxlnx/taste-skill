# Patch

Review a change by trying it in a working postcard editor. The title, illustration and postmark lift away from their positions on the page. Unchanged paper stays in place. The editor uses a fixed set of three proposed edits and computes the preview from the live fields. It does not inspect a repository or run an external testing service.

The postcard is sample content. Keep the comparison and selection logic when adapting the example. Replace the test, preview layers and decisions with the visitor’s own task.

## Try it

1. Choose **Try long title** and switch to **Original**. The original title runs past the edges.
2. Select **View alone** under **Fit long titles**. The full title fits. The original blue print and the original date remain.
3. Use **Keep** to apply that one edit. **Kept** shows the result. Choose **All changes** to see the color proposal and compare the incorrect postmark with the date input.
4. Drag a raised piece back to its outline. Release when the check appears to keep the change. Release outside the outline to cancel. A **Kept** button removes that edit. **Lay flat** hides the separation without affecting decisions.

On a touch screen, drag from a numbered handle or the warning handle. Swipe vertically elsewhere on the artwork to scroll. All decisions are also available through buttons.

## Use in a host

Import the named `Patch` export from `Patch.tsx` in a React 19 client app. The module imports the scoped stylesheet. The default export from `Example.tsx` gives a full-viewport controlled example. For a component that manages its own document, render `<Patch />`.

```tsx
"use client";

import { useState } from "react";
import { Patch, resolvePatch, type PatchResult } from "./Patch";

export default function Proof() {
  const [print, setPrint] = useState<PatchResult>(() => resolvePatch({
    title: "Copenhagen",
    date: "2026-06-12",
    kept: [],
  }));
  return (
    <>
      <Patch value={print.document} onChange={setPrint} />
      <output>{print.document.title} · {print.ink} · {print.postmark}</output>
    </>
  );
}
```

| Prop | Behavior |
| --- | --- |
| `value` | Controlled `PatchDocument` with `title`, calendar `date` in YYYY-MM-DD format and an array of unique `kept` IDs. Feed the new document back through this prop. |
| `defaultValue` | Partial initial document for uncontrolled use. |
| `onChange(result, action)` | Fires on a title or date edit, a keep or a removal. The result contains the document plus the actual `titleLayout`, `ink` and `postmark` after applying the kept edits. The action identifies the field or the change ID. A keep also identifies the button or drag gesture. |
| `onViewChange(view, preview)` | Fires when a version is selected. The second argument describes the changes currently visible. Use `onChange` to persist decisions. |
| `defaultView` | Starts at `"all"`. Other options are `"original"`, `"kept"` and any single change ID. |
| `defaultSeparated` | Defaults to `true`. Only pending edits in the current preview can lift. |
| `longTitle` | Sample string for the title test. Defaults to `"Visit Copenhagen"`. Restoring the title brings back the previous user input. |

| Change ID | Original | Proposed |
| --- | --- | --- |
| `fit` | Fixed-size type clipped at the paper edges | Scale the lettering horizontally when the measured width exceeds the available print area |
| `color` | Blue ink | Full color on the same drawing |
| `date` | The date in the input | One calendar day late, an intentional regression |

`resolvePatch(document)` is a pure function. It uses UTC calendar arithmetic, so the postmark is independent of the host time zone. A cleared date produces an empty postmark. The example stores decisions in React state for the lifetime of the mounted component.

## Interaction checks

- Tab reaches all active controls. Enter and Space activate buttons. Left and Right switch versions in the version group. Up and Down move between raised pieces or equivalent actions in the review list. Home and End reach the first and last item of each group. Escape leaves isolation when focus is outside the inputs.
- Check that `2028-02-28` previews as `2028-02-29` with the date proposal, and `2026-12-31` previews as `2027-01-01`. Keeping only `fit` must preserve the original date and blue ink in the host result.
- At narrow widths the editor moves above the review list. The media query for reduced motion removes transitions while preserving direct manipulation.

## Art direction and reuse

The harbor is an original inline SVG inspired by Nyhavn. The two prints share one scene. Edit `facades`, `Townhouse` and `Schooner` in `Patch.tsx` to change the drawing. The `--pch-desk`, `--pch-stock`, `--pch-ink`, `--pch-panel` and `--pch-red` variables on `.pch-root` control the work surface, paper, interface and warning colors. Container queries respond to the component's available width. No fonts, assets or services are loaded.

The interaction draws on [Xcode’s view debugger](https://developer.apple.com/documentation/xcode/diagnosing-issues-in-the-appearance-of-your-running-app) for spatial separation, [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer) for state comparison, and [Chromatic’s Diff Inspector](https://www.chromatic.com/docs/diff-inspector/) for focusing on a change.
