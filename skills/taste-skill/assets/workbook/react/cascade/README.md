# Cascade

The Loop Fest programme is a small working React app. Pick a festival day to change the selected date and the performers. Switch between **Naive** and **Memoized** to compare the same edit. **Undo** and **Redo** swap the two most recent dates. **Assemble** and **Separate** change the view while preserving the selection and mounted controls.

The comparison is a simulation based on declared inputs. It does not profile React, count commits or measure time. The opening state shows a sample change from Friday to Saturday.

## Mount the example

Copy this directory into a React 19 project with TypeScript and CSS imports enabled.

```tsx
import Example from './scenes/cascade/Example';

export default function Page() {
  return <main><Example /></main>;
}
```

The standalone example fills at least one small viewport height. For an inline example, set `--cascade-stage-height: 0px` on its parent. The reusable `Cascade` sizes itself to its content by default. Both layouts follow the available container width and reserve space for the separated view.

The scene needs no scroll handling, images, fonts or external packages. The poster uses an inline SVG with unique gradient IDs for each instance.

## Supply a different interface

Import the named `Cascade` and the `CascadeLayer` type from `./Cascade`. Pass an immutable array of choices and a page-ordered array of layers. Each choice needs a unique string `id` and a short `label` for the edit history. Other fields belong to the application.

```tsx
'use client';

import { Cascade, type CascadeLayer } from './Cascade';

const sizes = [
  { id: 'a4', label: 'A4', width: 210, height: 297 },
  { id: 'a5', label: 'A5', width: 148, height: 210 },
];

const panels: CascadeLayer<(typeof sizes)[number]>[] = [
  { id: 'heading', name: 'Title', render: () => <h3>Print preview</h3> },
  {
    id: 'sizes', name: 'SizePicker', select: size => size.id,
    render: ({ choices, choice, choose }) => (
      <div>
        {choices.map(size => (
          <button type="button" key={size.id} onClick={() => choose(size.id)}
            aria-pressed={choice.id === size.id}>{size.label}</button>
        ))}
      </div>
    ),
  },
  {
    id: 'output', name: 'Dimensions', select: size => size,
    render: ({ choice }) => <p>{choice.width} × {choice.height} mm</p>,
  },
];

export function PrintDemo() {
  return <Cascade choices={sizes} layers={panels} instruction="Pick a size to simulate an update." />;
}
```

- Each layer has a stable `id`, a display `name` and a pure `render` function. Put hooks in a component returned by that function.
- `select(choice)` should return all choice-dependent inputs for the layer. The memoized strategy compares them with `Object.is`. Use stable references or primitive values. Omit `select` for static content.
- The naive strategy marks every layer on a real choice change. The report models the two choices even when the strategy changes. Local state inside a child and changes to surrounding application props are outside this model.
- The first two choices form the opening comparison. Override it with `initialEdit={[previousId, currentId]}`. The other optional props are `initialMode`, `initialExpanded`, `appLabel`, `instruction` and `className`. An empty data set renders nothing.
- Initial props seed the view once. Replace choices immutably to refresh their content while preserving selection by ID. If an ID in the comparison disappears, the surviving choice stays selected and Undo is unavailable until another edit. Supply a new React `key` to start over with a different example.
- Keep layers and choices stable between edits. Custom layer contents should size relative to the 32em app width. The default camera spacing suits three to five horizontal sections. Adjust `--cascade-spacing`, `--cascade-shift` and `--cascade-angle` on `.cascade__scene` for a different composition.

## Interaction checks

- Choose any other `.loopfest__day` with a pointer, Enter or Space. In memoized mode only the `days` and `lineup` layers have `data-rendered="true"`.
- Use the left and right arrow keys on a day or strategy to change the selection. To opt in on custom controls, put `data-cascade-options=""` on the direct parent of native buttons with `aria-pressed`. Other controls keep their own key handling.
- Select the first `.cascade__mode` to highlight all four layers. The selected date stays fixed.
- Use `.cascade__toggle` twice, including during motion. The same buttons stay mounted. `.cascade__undo` reverses the last selection.
- Inspect `.cascade[data-mode][data-expanded]` for view state. Reduced motion uses the same end positions with immediate changes.
