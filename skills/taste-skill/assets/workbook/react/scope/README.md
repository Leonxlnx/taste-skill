# Scope

Scope is a React 19 research browser demo. It opens three local photo essays about the Pillars of Creation. The two Webb releases have identical framing, so the browser can register them under a single movable divider. Hubble’s photograph has different framing and stays separate.

The three questions, answers, original reading notes and image coordinates are authored data. The interface does not send queries anywhere, run an AI model or embed live sites. The only external navigation comes from the reader’s source links and the image credits.

## Embed

WithResult in Example.tsx shows the latest saved view per question in a reading list. This version keeps the list in memory only.

Copy `Scope.tsx` and `scope.css` together into a React project with the automatic JSX transform and CSS imports. No additional runtime packages are required. The default and named exports both accept `ScopeProps`. The named `eagleStudy` export contains the supplied example data.

```tsx
import Scope, { type ScopeComparison } from './Scope'

function keepView(comparison: ScopeComparison) {
  console.log(comparison.question, comparison.split, comparison.sources)
}

export function Research() {
  return <Scope storageKey="scope.eagle.v1" onSave={keepView} />
}
```

The example in `Example.tsx` fills the viewport. The component takes its width from the host, uses container queries and defaults to a height of `100svh`. Set `--lscope-height` on a parent to change the desktop height. The reader and comparison grow vertically on phones. Allow normal vertical scrolling in the host.

- `study` accepts a `ScopeStudy`. Use a unique ID, a title, a three-item source tuple and at least one question. The first source gives context. The next two must show the same field in matching frames. Each source supplies its own URL, photo path, aspect ratio, crop, attribution and licence. The three designs correspond to an archive, a feature and an instrument page.
- Each question has a stable ID, prompt, answer and three pieces of evidence in source order. Each finding opens a specific note and highlights its location. The `point` and `crop` pairs are horizontal and vertical percentages measured from the top left of each original image. Aspect is width divided by height.
- `className` styles the surrounding section. All component styles, keyframes and custom properties use the `lscope` prefix.
- `onSave` receives the study ID, question ID, complete prompt and answer, percentage of the left Webb image and three source records including notes, release URLs and evidence positions. The callback runs on an explicit save or update. Repeated clicks at the same saved position are ignored.
- `storageKey` opts into browser storage under `storageKey.studyId`. Scope keeps one snapshot per question containing its ID and split percentage. Use a new study ID for different material. Without this option, or if storage is blocked, the current session still keeps saved views. The standalone example enables local storage.

## Local photos

The images are not bundled. Obtain them from the linked releases or supply a complete replacement study. The default image paths are relative to the document, so a static export can live under a subpath. Make each basename available next to the document or supply alternate image URLs through `study.sources`. No images are duplicated in this directory.

| Public URL | Release and credit |
| --- | --- |
| `./pillars-hubble-visible.jpg` | [Hubble WFC3](https://esahubble.org/images/heic1501a/) · NASA, ESA/Hubble and the Hubble Heritage Team |
| `./pillars-webb-nircam.jpg` | [Webb NIRCam](https://esawebb.org/images/weic2218d/) · NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI). |
| `./pillars-webb-miri.jpg` | [Webb MIRI](https://esawebb.org/images/weic2218c/) · NASA, ESA, CSA, STScI, J. DePasquale (STScI), A. Pagan (STScI) |

All three files have the [Creative Commons Attribution 4.0 International licence](https://creativecommons.org/licenses/by/4.0/). The images are cropped for display and shown with type, a divider or coordinate markers. The JPEGs are unchanged. [The observatory comparison](https://esawebb.org/images/comparisons/weic2218a/) pairs the two 1931 × 1817 Webb frames. The archive, feature and instrument layouts are fictional reader designs. None of the icons are observatory logos.

## Interaction checks

1. Open the example with the assets available. NIRCam should be in front. Click a side tab or swipe horizontally to bring another page forward. Open the front page to read its source note. Escape returns to all tabs.
2. Use the tab buttons with Left, Right, Home and End. Select “Why are there fewer stars in the MIRI image?” in the question control. Activate **Ask 3 tabs**. The two Webb photographs meet along a single divider. The same stellar field has dramatically fewer points on the MIRI side.
3. Drag the divider or focus the range control and use arrow keys. Home and End expose one photograph at a time. Drag back to a distinctive position such as 34%. Check that the outline of the tallest pillar stays aligned.
4. Open **Starlight fills the gap** and inspect the bracketed point at 32% across and 19% down the NIRCam image. Switch to MIRI in the header to inspect the same point. Hubble opens a separate detail of the dark column. **Back to comparison** restores the divider.
5. Choose **Save comparison**. Open **All tabs**, change the question and ask again. Open **Saved** and select the first comparison. The first question, evidence and split should return. Move the divider and choose **Update comparison** to replace that snapshot. Reload the standalone example and check the saved view.
6. Interrupt a transition by pressing Escape or choosing another source. Repeat with reduced motion enabled and at 320, 390 and 1440 px. The mobile reader permits vertical scrolling. The image-credit dialog and saved list both close with Escape.
