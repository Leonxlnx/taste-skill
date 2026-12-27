# Panorama

Follow a photographic series around a curved screen and open any photograph to study the entire composition.

Copy `Panorama.tsx` and `panorama.css` together into a React 19 project. `Example.tsx` supplies the four photographs as relative URLs. Each work needs a `src`, a short `title`, and descriptive `alt` text. The optional `focus` is a pair of fractions, measured from the left and top of the original, for positioning the crop.

The `works` prop lists photographs in viewing order. `initialIndex` defaults to zero. `onSelect(work, index)` fires after a new selection settles. `label` names the region for assistive technology. Set a custom height on the root via `className` and the CSS variable `--panorama-height`.

Drag horizontally, click either neighboring photograph or use the arrow buttons to move. With the viewer focused, Left and Right move one photograph and Home and End reach the first and last. Select the center photograph or **View full frame** to unfold it. Click again or press Escape to return. Vertical scrolling and browser zoom stay available.

The viewer projects the photographs onto a cylindrical surface with Canvas 2D. Drawing stops between gestures. In full view the browser displays the original image, fitted without cropping. A native image layout works without canvas, and reduced motion removes the throw, spring and unfolding animation.

## Integration

The viewer fills its container horizontally. Give it at least 320 pixels in each direction. For a shorter section, set `--panorama-height: 65svh` on a wrapper or the viewer itself. Use `100%` only when the parent has an explicit height.

In a Next.js project, put the photographs in `public/photos` and pass root-relative paths such as `/photos/nord.jpg` so nested routes can resolve them. For a statically imported image, pass its `.src` string. Keep selection callbacks in a client component. The component uses native images for the canvas source and the final handoff.

Use short titles for the visible caption. With a long series, the viewer retains the current photograph and up to two neighbors in each direction. Escape cancels a drag, and leaving the browser tab suspends animation until the tab becomes visible again.

## Image sources

The source export contains no photographs. Set the example URLs to local files before rendering it. The sample uses these four Operation IceBridge photographs. Each photograph is [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Keep the photographer credits and source with the work and identify any changes.

- `nord.jpg` [Fjord_east_Greenland, NASA / Michael Studinger](<https://commons.wikimedia.org/wiki/File:Fjord_east_Greenland_(13673908485).jpg>)
- `east.jpg` [East Greenland glacier, NASA / Jim Yungel](<https://commons.wikimedia.org/wiki/File:East_Greenland_glacier_(13798525543).jpg>)
- `iceberg.jpg` [Iceberg in sea ice, NASA / George Hale](<https://commons.wikimedia.org/wiki/File:Iceberg_in_sea_ice_(13651149094).jpg>)
- `north.jpg` [North Greenland Glacier, NASA / Christy Hansen](<https://commons.wikimedia.org/wiki/File:North_Greenland_Glacier_(13112464385).jpg>)
