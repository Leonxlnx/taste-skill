# Inspector

Pick part of a live React preview to see its source property. Choose a suggested value to change that property on the rendered element. Undo and redo follow the edited property, even after you select something else.

## Use your own material

Copy `Inspector.tsx` and `inspector.css` together. The component imports its stylesheet and uses React 19. Supply real React elements from a client component. This example lets an exhibition editor choose how much space to give a photograph’s credit.

```tsx
"use client";

import { useState } from "react";
import { Inspector, type InspectorEdit, type InspectorTarget } from "./Inspector";

function Caption({ credit, title }: { credit: string; title: string }) {
  return (
    <span style={{ padding: 28, textAlign: "left" }}>
      <strong>{title}</strong>
      {credit !== "hidden" && <span> · M. Lee</span>}
      {credit === "full" && <span> · Silver gelatin print, 1982</span>}
    </span>
  );
}

const targets: InspectorTarget[] = [{
  id: "caption",
  name: "Caption",
  label: "Photograph credit",
  prop: "credit",
  line: 42,
  element: <Caption credit="author" title="Winter crossing" />,
  options: [
    ["hidden", "Use the title alone"],
    ["author", "Include the photographer"],
    ["full", "Add the medium and year"],
  ],
}];

export default function ExhibitionEditor() {
  const [edit, setEdit] = useState<InspectorEdit>();
  return (
    <>
      <Inspector file="Exhibition.tsx" targets={targets} onEdit={setEdit} />
      {edit && <output>Selected credit style is {edit.value}.</output>}
    </>
  );
}
```

## Source and layout

- `file` labels the document. Each target has a unique `id`, a readable `label`, the component’s source `name`, an editable string `prop`, its React `element` and at least two unique `[value, suggestion]` pairs in `options`. The current prop selects the initial option when it matches. Otherwise the first value wins.
- The highlighted `line` is the one-based property line. Use 2 or higher so the opening tag has a line above it. Omitting it numbers consecutive three-line excerpts starting at 1. The source view formats only the editable prop. The host supplies the mapping and suggestions. Inspector never reads files, executes source, runs a model or writes to disk.
- Inspector clones each supplied element with its selected value, preserving other props. Use a presentation component that returns noninteractive content suitable inside a button. Pass ordinary display props such as `format` or `view`. Keep the target definitions in trusted application code.
- Targets stack by default. Give the last group positive `weight` values to share the bottom row. For example, `2`, `1`, `1` give the first column half the width. The measured connector exits underneath the inner columns. Keep names and suggestions short enough for your narrowest preview.
- `initialTarget` picks the initially selected ID. It defaults to the first target. Changing the file, target IDs, source names, prop names or available values starts a fresh history. Other host rerenders preserve the reader’s choices. Use a new React `key` to reset the same document.
- `label`, `previewLabel` and `suggestionsLabel` describe the inspector, page and suggested actions. The root accepts `className` and `style`. Override `--fi-accent`, `--fi-ink` and `--fi-paper` on your class. Keep the example's `fi-soundline` class specific to its ferry layout.

## Use the result on your page

The optional `onEdit` callback receives one `InspectorEdit` for every changed property, including undo and redo. It includes `action`, `id`, `file`, `line`, `name`, `prop`, `previous`, `value` and a full `values` snapshot keyed by target ID. Selection, initial rendering and pressing the current option leave the callback silent. History retains up to 100 edits in memory.

Import `{ WithResult }` from `./Example` for a connected example. The host compares the current values to the original page and lists only pending edits. Choose **Plot all three routes**, select **14:22**, then choose **Count down to departure**. Both properties appear in the list. Undo removes the countdown while keeping the route map. Redo restores it.

## Input and display

The default export from `Example.tsx` is Soundline, a fictional ferry page frozen at 14:00. Its illustration, route chart and data are all local. Pick the crossing column and choose **Show arrival times** to see 14:43, 14:42 and 15:40. The second ferry reaches its destination first.

Tab to a target or suggestion and press Enter or Space. Escape returns focus to the selected preview element. Command or Control with Z undoes an edit while focus is inside the inspector. Add Shift to redo. Reduced motion removes travel and animated changes. The inspector occupies up to 1,152 pixels and moves below the preview at a container width of 770 pixels. Check the connector after resizing to 320 and 390 pixels with the middle column selected.
