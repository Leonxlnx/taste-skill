# Montage

Montage is a folded photographic portfolio for React 19. The spread, index, open series and full photograph use the same keyed image buttons. The spread projects each button onto the four corners of a fold. The viewer removes that projection and shows the original framing.

## Run the example

Keep `Montage.tsx`, `montage.css` and `Example.tsx` together. Render the default export of `Example.tsx` in a React page with CSS imports enabled. The exported source contains no photos. Replace the `projects` in `Example.tsx` with your own pictures and credits before rendering. To use the example subjects, obtain the photos from their linked source pages and serve the `ice`, `villa` and `lilt` folders next to the page URL. The example uses document-relative image paths such as `./ice/nord.jpg`. It loads no remote assets. The links to Wikimedia Commons and Creative Commons open only on request.

The scene fills its container horizontally and uses one small viewport height by default. Give the host page a zero body margin for a full-bleed presentation. To embed the component, pass a class name and set a height on that class in the host stylesheet. A height of 560px or more leaves room for the phone controls and captions. The layout reads its own dimensions, so two galleries can have different sizes.

```tsx
'use client'

import { useState } from 'react'
import { Montage, type MontageSelection } from './Montage'
import { projects } from './Example'

export default function Collection() {
  const [picked, setPicked] = useState<MontageSelection | null>(null)
  return (
    <Montage
      projects={projects}
      onSelectionChange={setPicked}
      action={picked && <a href={picked.image.src} download>Save image</a>}
    />
  )
}
```

## Component API

| Prop | Meaning |
| --- | --- |
| `projects` | Readonly array of `MontageProject`. Each has a unique `id`, a short `title` and ordered `images`. Empty series are skipped. |
| `folds` | Optional left-to-right sequence. A string places one image on a whole fold. A pair of IDs places two images from top to bottom. Omitted photos are interleaved by series, pairing adjacent landscapes where possible. |
| `startAt` | Starting position in fold units. The first fold spans 0 to 1. Its centre is 0.5. The default is the middle of the sheet. Pan is constrained to its edges. |
| `title` | Collection heading and accessible name. Defaults to Montage. |
| `className` | Extra class on the outer section. |
| `onSelectionChange` | Receives `{ project, image, index, view }` when a photograph opens, changes or switches between `series` and `viewer`. The index is zero-based within the source series. Receives `null` on return to the collection. Hover and pan do not change the selection. |
| `action` | Optional React content beside the detail controls. The example binds a download link to the selected local JPEG. |

Each `MontageImage` needs a globally unique `id`, `src`, original pixel `width` and `height`, descriptive `alt`, short `caption`, `photographer`, original `source` URL and a `license` with `name` and `url`. Set `focus` to an optional [x, y] pair between 0 and 1 to anchor the crop in the folded views. The default is the centre. The image order inside each project drives previous and next. Changing the fold sequence only changes the spread.

For example, `folds={['hess', ['nord', 'piano'], 'beach']}` places a concert portrait beside a fjord and a pianist, followed by a beach portrait. The rest of the images follow automatically. For this composition, `Example.tsx` places all twelve images across eight folds and starts at 4.5.

## Navigation

- Drag horizontally, use a horizontal trackpad gesture, or use the miniature folded sheet and its arrows. Vertical gestures scroll the host page. Pinch zoom stays available.
- Hover or focus a photo or series title to find related photographs. Select a photo to unfold that series. A series title opens its nearest photograph in the spread, or the first in the index.
- Index flattens the collection. Spread restores the pan. In a series, choose another leaf, swipe, or use the arrows. Select the main image or expand control to see the full photograph.
- Tab reaches the collection, the series names and the controls. Arrow keys move among photographs. Home and End reach the boundaries. Enter or Space activates a photograph. Escape returns one level at a time, restoring the original control and collection position.
- Reduced motion skips the animated journeys and momentum. Direct manipulation and every navigation control remain available.

The composition targets a small portfolio with three short series names and four photographs per series. Keep captions concise and provide reasonably sized local files. Every image stays mounted so it can move between views. For a substantially larger collection, split it into smaller exhibitions or adapt the index and navigation before adding more images.

## Photographs and reuse

These credits identify the pictures referenced by the example. Each photograph also links to its individual source and license in both detail views. The spread, index and open series use temporary crops, projection and shading. The viewer and downloaded JPEG retain the original framing. Keep the attribution files with the images. Share adaptations of ShareAlike material under the applicable license.

| Series | Files | Photographer | License |
| --- | --- | --- | --- |
| Greenland | `nord.jpg` | NASA / Michael Studinger | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| Greenland | `north.jpg` | NASA / Christy Hansen | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| Greenland | `iceberg.jpg` | NASA / George Hale | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| Greenland | `east.jpg` | NASA / Jim Yungel | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| Polignano | `beach.jpg` | Photo2023 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Polignano | `dawn.jpg`, `monachile.jpg` | Gianluca Scardazza | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Polignano | `polignano.jpg` | acediscovery | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| On stage | `piano-silhouette.jpg` | Stian Schløsser Møller | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| On stage | `hess-is-more.jpg` | Per Lange | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| On stage | `open-air-ensemble.jpg` | © Ayuntamiento de Madrid | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| On stage | `courtyard-keyboards.jpg` | Archorta | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

The Greenland photographs document NASA’s Operation IceBridge in 2014. The Italian photographs show Polignano a Mare. The concert photographs document separate performances and imply no endorsement. Keep a local record of image sources, credits and any resizing.

To replace a photograph, update the local file path, dimensions, crop anchor, descriptive text, author, source and license together. Keep the image ID to retain its position in the folded sheet, or update the corresponding ID in `folds`. Replace the credit documents with those of the new collection.
