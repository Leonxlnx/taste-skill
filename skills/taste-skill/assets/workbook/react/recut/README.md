# Recut

Pick a gesture in a concert photo. Recut keeps it in the same relative position as a poster turns into a ticket or a wide venue display. The title moves to the other side of the photo to leave room for the point you chose.

## Use it

Render the default `Example` in a React 19 app. The named `Recut` component imports its own scoped CSS. It fills its container’s width and one viewport in height. For an edge-to-edge view, mount it in a host with no outer margin or padding.

Serve these three JPEGs beside the page on the same origin. The editor uses relative URLs and needs no external fonts, services or extra packages.

- `./piano-silhouette.jpg` at 900 × 600
- `./hess-is-more.jpg` at 667 × 1000
- `./open-air-ensemble.jpg` at 1500 × 1000

Choose a photo and a format. Use **Edit title** to enter up to 32 characters. The preview changes as you type. Press Enter or **Done** to keep the edit. Escape or **Cancel** brings back the old title.

Select **Set focus** to see the whole photo, or tap a detail in the artwork. The solid boundary shows the current crop. The dotted lines show the other two. Drag the point or tap a new spot. The arrow keys move the point by 1% of the photo. Hold Shift to move by 5%. Home resets the point. Press Enter to keep it or Escape to cancel. Each photo remembers its point while you work.

While you drag, a magnifier shows the exact spot under your finger or pointer. The editor follows the device’s reduced motion setting. You can change formats again while a move is in progress.

## Save and export

**Save set** keeps the latest title, photo choice and point in browser storage under `recut.last-set.v1`. Saving again replaces that set. The history button reopens it. If browser storage is blocked, the set lasts until the page closes or refreshes.

**Download ZIP** creates three PNGs and a photo credit file in the browser. The original JPEGs stay unchanged.

| File | Size |
| --- | --- |
| poster.png | 1200 × 1500 |
| ticket.png | 1800 × 750 |
| led.png | 2400 × 600 |
| Credits.txt | Author, source, license and edits |

These are output sizes. The source photos have less detail than the largest exports. If the host uses a strict content security policy, image loading needs the page origin, `data:` and `blob:` for local export.

## Use a saved result

`WithResult` in `Example.tsx` shows how to receive the optional `onSave(result)` callback. It runs once when a visitor saves. The exported `RecutResult` type contains the title, photo ID, source URL, focus, all three crops and attribution. It can be stored as JSON.

Each cut has an ID, label, output width and height in pixels, and a `crop` with `x`, `y`, `width` and `height`. Crop values are fractions of the original photo measured from its top left. For example, multiply `crop.x` by the photo width to get the left edge in source pixels.

## Photography

The show title, date, time and venue in this design are fictional. The photographs show real independent performances. No affiliation or endorsement is implied. Recut crops and shades the photos and adds lettering and graphics. Each adaptation keeps the license of its photo. Keep the credits, links and licenses with shared files.

### Piano silhouette

Jon Hopkins at Sentrum Scene in Oslo, Norway, September 2022.

Stian Schløsser Møller (© stiansmollerfoto.no) · [Hopkins Sentrum Scene 2022 210342](https://commons.wikimedia.org/wiki/File:Hopkins_Sentrum_Scene_2022_210342.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

### Band

Hess Is More at Sound of Copenhagen in October 2014.

Per Lange · [Hess Is More, Live at Sound Of Copenhagen, 2014](https://commons.wikimedia.org/wiki/File:Hess_Is_More,_Live_at_Sound_Of_Copenhagen,_2014.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

### Open-air ensemble

Ólafur Arnalds with strings and percussion at the outdoor auditorium in Parque Lineal del Manzanares, Madrid, Spain, July 2018.

© Ayuntamiento de Madrid, [Diario de Madrid](https://diario.madrid.es/blog/notas-de-prensa/el-islandes-olafur-arnalds-hipnotiza-a-usera-con-su-propuesta-sonora/) · [El islandés Ólafur Arnalds hipnotiza a Usera con su propuesta sonora 01](https://commons.wikimedia.org/wiki/File:El_island%C3%A9s_%C3%93lafur_Arnalds_hipnotiza_a_Usera_con_su_propuesta_sonora_01.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
