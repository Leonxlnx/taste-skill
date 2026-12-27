# Encore

A full-viewport live music portfolio with an editable three-photo brief. Six photographs from different places follow an imagined night from rehearsal to the walk home. The dates, venues and authors stay attached to the individual images.

## Try it

1. Start in the audience in Madrid. Drag left across the photo and hold halfway to see a passing silhouette cover the edge of the next still. Pull back to keep the current photograph, or release past the threshold to finish the change.
2. Tap a named moment, drag along the line or use Left, Right, Home and End. The ends stop at the rehearsal and the walk home. Nothing advances on a timer.
3. Open **Photo notes** or activate the photograph to see it in full, with a timing note, location, date, linked author and license.
4. Use **Add to edit**, then open **Venue edit**. Pick up to three photographs, compare them side by side and reorder with the arrow buttons or by dragging a print over another position. Remove a photograph to make room. Each change reaches the host immediately. Escape or **Back to photos** returns to the same moment.

The main viewer fills its frame using each photograph’s focal point. Full views and contact sheets preserve the entire composition. The photographs stay stationary. Only a separate foreground silhouette and the boundary between the two views move. With reduced motion enabled, changes are direct cuts and hovering does nothing.

## Integrate

`Example.tsx` contains the six sample records and a React 19 host. No photos ship with this export. Supply six local files alongside the example URL. Replace each record with the correct details, image description and credit for your work. The component imports its own scoped stylesheet. Give its parent a definite width and height. Only the example takes the full viewport.

```tsx
const [order, setOrder] = useState<readonly string[]>([]);

<Encore
  photos={photographs}
  initialPhoto="crowd"
  selection={order}
  onSelectionChange={setOrder}
/>
```

- `photos` is a chronological array of `EncorePhoto` records. Use unique, stable IDs, short cue labels and meaningful image descriptions. The six cue names and their shorter phone versions are supplied by the host.
- `initialPhoto` is the ID shown on mount. An unknown ID falls back to the first photo.
- `selection` contains up to three ordered IDs. The viewer ignores duplicates and unknown IDs.
- `onSelectionChange` receives the complete new order for every addition, removal and move. The host can resolve each ID to the original photo record, including its credit. The example keeps the order in memory until reload. A production host owns any storage and submission to a venue.

No sign-in, external runtime, automatic requests to credit sites or upload step is involved. Credit links open only when followed. React and the local photographs are the only runtime inputs.

## Photo editing references

[Todd Owyoung on live music photography](https://www.delkindevices.com/learning_lab/3-tips-for-live-music-photography-by-todd-owyoung/) informed the shift from a wide audience view to a quiet piano moment and a view of the band around the drummer.

[Alexia Singh on commissioning and selecting pictures](https://www.magnumphotos.com/theory-and-practice/photography-insiders-interview-with-alexia-singh/) informed the separation between a large portfolio view and the smaller edit a venue can review together.

[Gregory Halpern on sequencing](https://www.magnumphotos.com/theory-and-practice/gregory-halpern-editing-and-sequencing/) informed the three-picture limit and the invitation to compare different arrangements.

[B&H on editing and sequencing prints](https://www.bhphotovideo.com/explora/photography/tips-and-solutions/tips-for-editing-and-sequencing-photos) informed the contact sheet and direct reordering of the selected photographs.

## Sources for the example

The linked photographs come from separate events. The original filenames, sources and credits below let you reproduce the study with local copies.

| File | Photographer or credit | License |
| --- | --- | --- |
| [choir-rehearsal.jpg](https://commons.wikimedia.org/wiki/File:BYU_Concert_Choir_with_Poppies.jpg) | Nathan Brough, resized | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [courtyard-keyboards.jpg](https://commons.wikimedia.org/wiki/File:Nils_Frahm,_concert_%C3%A0_Bruges_du_31_juillet_2014.jpg) | Archorta | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [open-air-ensemble.jpg](https://commons.wikimedia.org/wiki/File:El_island%C3%A9s_%C3%93lafur_Arnalds_hipnotiza_a_Usera_con_su_propuesta_sonora_01.jpg) | © Ayuntamiento de Madrid, [Diario de Madrid](https://diario.madrid.es/blog/notas-de-prensa/el-islandes-olafur-arnalds-hipnotiza-a-usera-con-su-propuesta-sonora/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [piano-silhouette.jpg](https://commons.wikimedia.org/wiki/File:Hopkins_Sentrum_Scene_2022_210342.jpg) | Stian Schløsser Møller, [© stiansmollerfoto.no](https://stiansmollerfoto.no/) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [hess-is-more.jpg](https://commons.wikimedia.org/wiki/File:Hess_Is_More,_Live_at_Sound_Of_Copenhagen,_2014.jpg) | Per Lange | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [christianshavn-lamplight.jpg](https://commons.wikimedia.org/wiki/File:Courtyard_environment_-_Christianshavn_-_panoramio.jpg) | Jens Cederskjold, resized | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
