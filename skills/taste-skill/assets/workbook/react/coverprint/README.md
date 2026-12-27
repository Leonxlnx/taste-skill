# MARÉ

A React 19 cover editor for four photographs. The initial cover at Praia do Norte follows the yellow board in Carlos Eduardo Joos’s photograph. Choose a different frame, change the print format, reposition the photograph and keep the result. The viewer keeps the last accepted cover while you try an alternative.

## Embed

WithResult in Example.tsx expresses the saved selection in the original file’s pixel coordinates. Use the fractional sourceRect for real output to avoid compounding rounding errors.

Copy `Coverprint.tsx` and `coverprint.css` together into a project with React’s automatic JSX transform and CSS imports. Copy `Example.tsx` to use the supplied issue. No font files or additional packages are needed. The MARÉ masthead and wave mark are inline paths.

```tsx
import { Example } from './Example'

export function Issue() {
  return <Example baseUrl="/images/nazare" onChange={print => {
    console.log(print.photoId, print.format, print.focus, print.zoom, print.sourceRect)
  }} />
}
```

By default, the example resolves the four JPEGs relative to the document, for example `./05-the-turn.jpg`. Use `baseUrl` to supply a directory, or `urls={{ lineup, watching, turn, exit }}` to override any individual URL. The example stores the choice in memory until its host unmounts. Reloading starts a fresh issue. The optional callback can store a choice elsewhere.

To embed a saved selection or replace the photography, use the named or default export from `Coverprint.tsx`.

```tsx
import Coverprint, { type CoverSelection } from './Coverprint'
import { nazarePhotos } from './Example'

export function Proof({ saved, keep }: {
  saved: CoverSelection
  keep: (cover: CoverSelection) => void
}) {
  return <Coverprint photos={nazarePhotos({ baseUrl: '/images/nazare' })}
    issue="Issue Nº 06" place="Nazaré" location="Praia do Norte, Portugal"
    initial={saved} onChange={keep} />
}
```

- `photos` is a tuple of four distinct `CoverPhoto` records in contact order. Preserve their unique IDs while mounted. Supply true pixel dimensions, a short label, accessible description, photographer, date, work title and source and license links. Each photo can set an opening `focus` and `zoom`. Set `bright` on photos with highlights behind the masthead or footer to deepen the shading in those areas.
- `initial` reads a partial `CoverSelection` on mount. An unknown ID falls back to the first photo. Use a new React key for another issue. `className` styles the outer section. The surrounding element determines width. The default height is `100svh`, adjustable with `--coverprint-height`. The stage reserves at least 550 px high, or 600 px below 660 px wide.
- **Use cover** calls `onChange` once per acceptance. It supplies the chosen `photo`, `photoId`, `format`, `focus`, `zoom` and `sourceRect`. Focus is a requested point in the original file, with zero at the top left and one at the bottom right. Zoom multiplies the minimum fill scale by 1 through 2.5. The image stops at the paper edge.
- `sourceRect` gives the actual visible rectangle in source fractions after clamping. Multiply its x and width by the original width, and y and height by the original height, for pixel coordinates. `portrait` retains 4:5, `square` retains 1:1, and `bleed` adapts to the current stage aspect. A resized full-bleed view can reveal a different area around the same point. The component produces a visual proof and metadata. It does not write a raster file.

## Photographs to copy

Photographs are not bundled. Supply the four 1920 × 1280 JPEGs described below, or substitute your own photographs with matching sizes and credit details. Each displayed photo can be cropped and overlaid with type and shading. The photographer’s name opens the credits on the cover.

| Local file | Work | Credit | License |
| --- | --- | --- | --- |
| `01-the-lineup.jpg` | [Nazaré shoreline surfers](https://commons.wikimedia.org/wiki/File:Nazar%C3%A9_shoreline_surfers_%28Unsplash%29.jpg) | Dmytro Barylo (dim_onlines), October 2016 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `02-watching.jpg` | [Nazaré Praia Do Norte Big Wave](https://commons.wikimedia.org/wiki/File:Nazar%C3%A9_Praia_Do_Norte_Big_Wave_%28133367589%29.jpeg) | Luís Ascenso, 20 December 2015 | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `05-the-turn.jpg` | [10 meters - Nazaré - Portugal](https://commons.wikimedia.org/wiki/File:10_meters_-_Nazar%C3%A9_-_Portugal_-_Flickr_-_Carlos_Eduardo_Joos.jpg) | Carlos Eduardo Joos, 12 March 2023 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| `06-the-exit.jpg` | [Escaping from a big one](https://commons.wikimedia.org/wiki/File:Escaping_from_a_big_one_%2852763356303%29.jpg) | Carlos Eduardo Joos, 12 March 2023 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

Both Joos files use the earlier Commons releases linked in the table. The current Flickr listings have different terms. The example framing for the turn uses the signed version in the [Commons archive](https://thumb.wikimedia.org/wikipedia/commons/thumb/archive/3/35/20240227194039%2110_meters_-_Nazar%C3%A9_-_Portugal_-_Flickr_-_Carlos_Eduardo_Joos.jpg/1920px-10_meters_-_Nazar%C3%A9_-_Portugal_-_Flickr_-_Carlos_Eduardo_Joos.jpg). Keep the original file, author, source link, license and modification notice with any published adaptation.

## Interaction checks

1. At 1440, 390 and 320 px wide, open **Contact sheet**. The current photograph moves into frame 03. Choose another exposure by clicking or tapping it, or use arrow keys and Enter.
2. Select **4:5**. Drag the photograph or tap a new point to center it. With the image focused, try the arrows and Shift with an arrow. Change **Zoom**. Verify that no background shows inside the paper and the lettering stays in place. **Reset crop** restores the photograph’s starting framing and the retained format.
3. Press Escape or **Cancel**. From the sheet, **Back to cover** returns to the saved composition. Neither action emits a change.
4. Choose **The escape**, select **1:1** and **Use cover**. Confirm that the retained square shows the same framing as its preview. Check for one event with `photoId: 'exit'` and `format: 'square'`.
5. **Adjust crop** reopens the saved position directly. Switch formats quickly, then select **Full bleed** and accept. The cover fills the stage. Open the photographer credit to verify the source and license links.
6. Repeat with reduced motion enabled. Geometry updates immediately, all states remain available and no animated mask is required for navigation.
