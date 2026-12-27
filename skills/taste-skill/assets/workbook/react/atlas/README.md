# Atlas

Atlas is a React 19 search surface with nine original astronomy notes and inline SVG prints. Copy `Atlas.tsx` and `atlas.css` together. The example uses the built-in collection.

```tsx
import { Atlas, type AtlasNote } from './Atlas'

const notes: readonly AtlasNote[] = [
  { id: 'a', title: 'The ice shelf', paragraphs: [
    'Ice traps air between layers of snow.',
    'Each layer keeps a record of the weather.',
  ] },
  { id: 'b', title: 'Snow line', paragraphs: ['Fresh snow reflects the morning light.'] },
]

export function Notebook() {
  return <Atlas notes={notes} initialQuery="snow" suggestions={['Ice', 'Snow', 'Light']}
    strings={{ label: 'Polar notebook' }}
    onSelectionChange={note => console.log(note?.id ?? null)} />
}
```

Use unique stable IDs, short titles and one or more plain-text paragraphs. An optional `plate` selects an engraving from `AtlasPlate`. Localize controls and count formatters with `strings`. The built-in query is Moon. Custom collections start unfiltered. `onQueryChange` receives the raw string. `onSelectionChange` receives the open note or `null` on return. The default height is 100svh, bounded to 680–1120 px. Set `--atlas-height` on a parent to fit a section. Instrument and InkPress are optional host fonts.

Type to rerank. Press Enter to open the first result. Click a print or its title to read, use the arrows to move, and press Escape to return. On touch screens swipe through the spread. The reader scrolls vertically. **How they rank** shows per-term contributions. Each bar uses the best total score as its scale.

## Matching

`rankAtlas(notes, query)` returns the same hits as the UI. Title and body share one field. Tokens are runs of Unicode letters, marks or numbers, normalized with NFKC and lowercased. Distinct query words match independently, with no stemming or phrase expansion. No tokens returns corpus order. Ties are stable.

Each word contributes `ln(1 + (N - df + 0.5) / (df + 0.5)) × tf × 2.2 / (tf + 1.2 × (0.25 + 0.75 × length / meanLength))`. The BM25 score is the sum, rounded only for display. A preview frames the first body match or the opening paragraph for title-only hits.

## Runtime

Keep the notes array stable for index reuse. This synchronous ranker targets small editorial collections. At most twelve sheets stay mounted for transitions. Larger lists mount the visible spread and its neighbours. ResizeObserver updates layout, CSS handles transitions and reduced motion, and there is no animation loop, network call or font download.
