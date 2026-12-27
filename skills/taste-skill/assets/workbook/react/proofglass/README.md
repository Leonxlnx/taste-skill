# Proofglass

Move a lens over two colour lithographs by Jules Chéret. Look at the eyes, letters, folds and stamps, then compare the same feature on the other sheet.

## Use the viewer

Render `<Proofglass />` in a React 19 client app. The component imports its own scoped CSS. It uses the automatic JSX runtime, browser canvas, native dialogs and system fonts. Give it the width of the available space.

Serve the two original, uncropped JPEGs beside the page at `./musee-grevin.jpg` and `./ice-skating-rink.jpg`. The detail stops use the full sheets, including their paper margins. The viewer needs no other assets or services.

```tsx
import { Proofglass } from './Proofglass'
import type { ProofglassFinding } from './Proofglass'

export function PrintRoom({ keep }: { keep: (view: ProofglassFinding) => void }) {
  return <Proofglass onSave={keep} />
}
```

`Example.tsx` exports the standalone `Example` as both a named and default export. Its named `WithResult` example displays the last finding sent to the host.

## Explore

- Tap a place on the sheet or drag the glass. On a phone, start a drag on the glass to keep the page still.
- Focus the print and use the arrow keys to move. Hold Shift to step one scan pixel at a time. Enter or Home returns to the last guided detail.
- Use plus and minus to change the zoom. Choose **1:1** to see the scan at its original pixel size. Choose it again to return to the previous zoom.
- The strip follows one row of the scan between the two marks on the rim. The number beside it counts the pixels sampled from the JPEG. In comparison view it gives the common width of both strips, including any margins.
- **Compare prints** puts matching details at the same scale. In free view it uses the same relative position on both sheets. Choose either picture to open it under the lens.
- **Save detail** and **Save pair** keep views while the viewer is open. Open **Saved** to return to a view or remove it. Escape closes either dialog.

The rim stays within reach near the edges. The selected pixel stays at the centre of the lens, even at a corner. Dark margins in the lens, comparison views and strips show where the paper ends. Reduced motion skips the animated travel between stops.

## Findings

The optional `onSave` callback runs once for each new save. The host receives a fresh object. Removing a local view leaves the host’s copy alone. The built-in list clears when the component unmounts.

| Field | Meaning |
| --- | --- |
| `detail` | Eyes, Letters, Folds, Stamp or Free detail |
| `zoom` | Magnification relative to a fitted sheet, or the string `1:1` |
| `source` | Print title, year, relative file name and the chosen point |
| `comparison` | The other print and its own point for a saved pair, otherwise `null` |

Coordinates `x` and `y` are fractions of the full scan measured from the top left. To find the selected pixel, multiply each coordinate by the corresponding scan dimension and round to the nearest pixel index. The first pixel is at (0, 0).

## Image credits

Both images come from the Cleveland Museum of Art via Wikimedia Commons. The museum released the images under CC0 1.0.

| Title in the viewer | Cleveland Museum of Art record | Credit |
| --- | --- | --- |
| Magie noire | Jules Chéret, *Musée Grévin, Black Magic*, 1887, 1987.1065 | Gift of Mrs. Henry Trenkamp Jr. |
| Palais de glace | Jules Chéret, *Ice Skating Rink*, 1893, 1978.1054 | The Harold T. Clark Educational Extension Fund |
