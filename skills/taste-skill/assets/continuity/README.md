# Motion across sections

Pick a specific link between two views. A stack of proof prints can open at the selected image. A reading on a chart can move the same marker on the map. A camera can turn toward the room the visitor picked. Use the actual work, data or geometry. Keep a stable poster, labels, controls and normal scrolling without animation.

Copy only the modules you need and the matching `.d.mts` declarations for TypeScript. They work in the browser without packages. The full Git install includes them.

## Choose a material for the lettering or light

- **[inlay.mjs](inlay.md)** lifts a detail from a real screenshot or photograph. Give it a closer crop at phone width. Open the full image without losing the point of interest.
- **[chronicle.mjs](chronicle.md)** replays a recorded run. Scrub several tasks on a shared dial and see where a retry consumed the time budget. Keep the table of exact times.
- **[kinotype.mjs](kinotype.md)** weaves a short word from two inks. Keep a plain text fallback and use only where custom capitals suit the brand.
- **[chromatype.mjs](chromatype.md)** folds one to four short lines into physical steps. Set the ink and optionally light one line in a second color. Use the actual brand font when it matters.
- **[dyeplate.mjs](dyeplate.md)** casts light through a lens. Reserve enough clear paper for live text. Drag the light or save a still.

## Follow one thing through the change

- **[takes.mjs](takes.md)** keeps short soundtracks on one clock. Switch at the exact moment you want to compare. Play only after a gesture.
- **[hinge.mjs](hinge.md)** moves rigid pieces around real joints. A pin at the shoulder carries the whole wing. Draw its parts separately.
- **[roll.mjs](roll.md)** turns a photograph about a visible detail while text passes behind a foreground cutout. Use it when orientation matters.
- **[reflow.mjs](reflow.md)** fits a single picture and heading to a new format. Show the difference in crop and line breaks while the artwork stays in place.

For a set of records grouped two ways, try [one mark per item](../units/README.md). Select a record before regrouping. Its mark follows the same record into the new view.

## Rearrange real photographs

Use this for three to eight photographs that belong together. Pick a detail the viewer should be able to follow. Mark its extent on the original. A room photo might need the whole window, while a lighthouse on the horizon might need a single point. Open the resulting album, change pictures quickly, then look at the same shot in the strip and the full view.

```sh
node "<skill>/scripts/spread.mjs" --seed 35
node "<skill>/scripts/spread.mjs" --set works.json --active 1 --gap 9 --mode strip --seed 35
```

The first command prints the path to a local editor. Choose the photos, mark each area with the mouse or enter percentages, add captions and descriptions, then save the starter. The second builds the starter directly. Open its `index.html`. Use the original files only with permission and include their credits. The files retain their metadata.

Put this JSON beside trusted images for the second command. Indexes start at zero. The optional `keep` box is left, top, right, bottom from 0 to 1 after image orientation. Repeat one point for an anchor. An unmarked shot may be cropped on either side.

```json
{"title":"Elgol","works":[
  {"name":"Mooring","src":"pier.jpg","alt":"A white boat beside the stone pier","keep":[0.60,0.31,0.71,0.46]},
  {"name":"Harbour","src":"harbour.webp","alt":"Fishing boats off the coast"},
  {"name":"Cloud","src":"ridge.jpg","alt":"The ridge above the bay","keep":[0.37,0.45,0.37,0.45]}
]}
```

Use the exported section as a component inside your own page. Its links still open the originals without JavaScript. Keep the surrounding controls, spacing, colour and type in the site's design system. For React use `SpreadView.tsx` with the supplied modules, declarations and CSS. Change the image URLs in `works.json` to match the public folder. Carry the selected item into the next part of the page with `onChange`. The library also works on its own.

```js
import { spread } from './spread.mjs';
const gallery = spread(section, {
  seed: 35, active: 1, mode: 'strip',
  onchange({ active }) { selectProject(active); }
});
gallery.choose({ mode: 'single' });
// gallery.destroy() on removal
```

The layout tries different groupings before falling back to showing an entire photograph. `spread` builds a mosaic, `strip` (Focus) places the selection between two groups, sized to keep the photographs readable and `single` shows it uncropped. An index stays with a photo even if it changes sides. The same seed, frame, selection and pictures give the same result. Very constrained sizes can converge on one safe arrangement. Keep the measured frame free of padding, borders and transforms. The controls need room to wrap. A missing picture keeps the simple links.

For a custom renderer, `compose(width, height, photos, settings)` accepts `{width, height, keep?}` records. It returns a slot per photo in input order with CSS pixel bounds, `fit` and two `position` fractions. Use ordinary image links if it returns `null`. Set `motion: false` on the driver for direct changes even when the browser allows motion.

## Open a photo in place

Give each photo in the group a unique, stable key such as `<img data-reframe="bay" alt="Boats moored at low tide" ...>`. The two layouts can use different aspect ratios and focal points. Put padding, borders, hover and focus styles on the surrounding buttons. The photos must be loaded, unfiltered, untransformed stills. Use `object-fit: cover` or `contain`, two percentages for `object-position` and an optional uniform pixel radius on a cover crop.

```js
import { reframe } from './reframe.mjs';

const play = reframe(album, { lead: selectedKey, arc: .06, tilt: -3 });
choosePhoto(selectedKey); // update the real layout now
const stop = play();      // after the update, before the next paint
```

In a React client component, take the snapshot in the handler and start it in a layout effect after the state changes. Keep the same root mounted. Call the hooks unconditionally.

```tsx
const root = useRef<HTMLDivElement>(null);
const pending = useRef<ReturnType<typeof reframe> | null>(null);
const [active, setActive] = useState('bay');
function choose(key: string) {
  if (key === active || !root.current) return;
  pending.current = reframe(root.current, { lead: key });
  setActive(key);
}
useLayoutEffect(() => {
  const play = pending.current;
  pending.current = null;
  return play?.();
}, [active]);
```

A new selection starts at the current cut. Use `stop()` to cancel before removal. A resize, scroll, print or reduced motion change restores the real layout. Unmatched, clipped or ambiguous photos change directly. Up to eight moving photos share a five megapixel budget. Keep controls clear of the moving photos and set `layer` below menus. Use identical sources, or put the same `data-reframe-source` on different sizes of one identical composition. A different crop needs a new key.

Adjust `duration` (0–1800 ms), `stagger` (0–120 ms per picture), `arc` (−.5 to .5 of travel) and `tilt` (−20 to 20 degrees on the lead). Start with a straight path. Use a short arc only to separate crossing paths. On a constrained page make a direct selection instead.

## Reuse a chapter on another route

When `style.mjs --story` selects a chapter, the full Git install includes a React component alongside the HTML example. To try the two-view comparison from a project folder, run this once.

```sh
node "<skill>/scripts/style.mjs" software "Compare a print proof with its revision." --media ui --from auto --chapter track --seed 218 --pace showcase --story
```

Open the story folder printed by the command. Copy `Chapter.tsx`, `chapter.css`, `chapter-run.mjs` and `chapter-run.d.mts` together. In `chapter-template.html`, replace the outer div with `<Chapter>` and convert its children to JSX. Keep the classes and data attributes. The selected mode sets the structure. For the track above, each view has a picture or result and the paragraph that explains it.

```tsx
import { Chapter } from './Chapter'

type View = { id: string, title: string, note: string, image: string, alt: string }
type Job = { id: string, views: View[] }

export function Proofs({ job }: { job: Job }) {
  return (
    <Chapter key={job.id}>
      {job.views.map(view => (
        <section key={view.id}>
          <div className="tc-art"><img src={view.image} alt={view.alt} /></div>
          <div className="tc-copy"><h2>{view.title}</h2><p>{view.note}</p></div>
        </section>
      ))}
    </Chapter>
  )
}
```

Keep a stable key while a visitor changes a setting. Give a replacement collection a fresh key. Two chapters can appear on one route. Each owns its events and releases them on removal. Test the back button, interrupted navigation and reduced motion.

For another router, import `attach` from `chapter-run.mjs` and load `chapter.css`. Call `const release = attach(node)` once the outer element is in the document. Call `release()` on removal. Use only one mounting method per group. Plain HTML can keep the original deferred `chapter.js`.

## Drive several things with the same scroll position

Measure a stationary container. Move its children. The first pair below means “start as the top of the drawing reaches the bottom of the viewport”. The second ends with the middle of the drawing 55% down the screen.

```js
import { cue } from './cue.mjs';

const flight = cue(drawing, progress => {
  const turn = progress * progress * (3 - 2 * progress);
  drawing.style.setProperty('--tilt', (1 - turn) * 55 + 'deg');
  drawing.style.setProperty('--edge', turn * 100 + '%');
}, { from: [0, 1], to: [.5, .55] });

// On unmount
// flight.destroy();
```

```css
.plan { transform: perspective(1200px) rotateX(var(--tilt, 0deg)) }
.section-line { clip-path: inset(0 calc(100% - var(--edge,100%)) 0 0) }
```

- Share one progress value. A change to a later control belongs to the visitor, including on reverse scroll. Call `flight.finish()` on choices elsewhere. Controls inside the container take over on focus, input or pointer down. Mark a custom drag target with `data-takeover`.
- For a nested scrolling element set `root` to that ancestor. Scroll and resize are automatic. After a layout shift with no size change call `flight.refresh()`.
- Use `still` (default 1) for the meaningful resting state. Reduced motion, forced colors and printing go there directly. Start with that result in markup. Keep text readable throughout.
- Never hide a route behind the sequence. Keep controls in flow and give a sticky sequence a skip link. On small screens try a direct choice instead.

## Carry a photo into a second composition

Use `handoff.mjs` when a visitor can follow the **same photograph** between two real places. A full-size product may settle onto an angled proof sheet. A selected print can leave a wall and land in an album. Give it a clear route, including halfway through. Let the title, controls and credits stay put.

```html
<div class="mount"><img id="photo" src="edition.jpg" alt="The blue edition"></div>
<!-- Later in the normal scroll, inside the destination. -->
<div class="mount"><img id="proof" src="edition.jpg" alt="Blue edition on the proof"></div>
```

```css
.mount { position: relative; aspect-ratio: 5 / 4 }
.mount img { display: block; width: 100%; height: 100%; object-fit: contain }
canvas[data-handoff] { filter: drop-shadow(0 calc(12px * var(--air)) 18px rgb(0 0 0 / calc(.15 * var(--air)))) }
```

```js
import { handoff } from './handoff.mjs';

const photo = document.querySelector('#photo');
const proof = document.querySelector('#proof');
const ride = handoff(photo, proof, { minWidth: 820, arc: -.05, roll: -8, pitch: 12 });
// ride.finish() on user takeover. ride.refresh() after moving the layout.
// ride.destroy() on unmount or before replacing either image.
```

- Use two borderless images in positioned, padding-free mounts. Transform the **whole mount** or its ancestors. When using a picture element or a nested image, pass the two mounts as `start` and `end`. Keep their inner size equal to each image box. Use a matching aspect ratio or centered `contain`. Both files should be the same still. For separate resolutions of the same crop give both images a matching `data-handoff-key` and update it on selection.
- `from` and `to` are vertical fractions of the viewport, adjusted to avoid two visible copies at the ends. `arc` is a sideways bend in viewport heights. `roll` and `pitch` are degrees. `lift` changes the scale at the midpoint. Set `layer` below the site navigation. Scrub backwards too.
- While in flight one fixed, noninteractive canvas covers the path. The original images stay accessible. `--air` goes from 0 to 1 and back. Keep the route away from clipped panes and sticky UI. Missing images, close placements, reduced motion, forced colors and printing keep the two ordinary views.

## Fold a working grid or curve a gallery

Use `bend.mjs` when adjacent pieces make a single surface. For instance, a set of print blocks can unfold into an editable cover. Keep the final pattern on the downloadable programme. On a gallery wall, turn toward a selected project and take its crop into the detail page. Keep labels and prices legible while the art moves.

Place one face inside each direct child. Keep the outer boxes flat. Their measurements and DOM order stay intact when a face turns. Let the faces receive pointer events. An empty wrapper in front of a folded column can block its neighbours.

```html
<div class="wall">
  <div><button type="button">Cover</button></div>
  <div><button type="button">Fold</button></div>
  <div><button type="button">Index</button></div>
</div>
```

```css
.wall { display: grid; grid-template-columns: repeat(3, 1fr); perspective: 130vw }
.wall > div { transform-style: preserve-3d; pointer-events: none }
.wall > div > * {
  display: block; width: 100%; aspect-ratio: 1;
  pointer-events: auto; transform: var(--ts-bend, none);
  filter: brightness(var(--ts-light, 1));
}
```

```js
import { bend } from './bend.mjs';
import { cue } from './cue.mjs';

const wall = document.querySelector('.wall');
const panels = bend(wall, { shape: 'pleat', angle: 62 });
const scroll = cue(wall, t => panels.seek((1 - t) ** 2), {
  from: [0, 1], to: [.5, .6], protect: 'activate'
});

// On unmount
// scroll.destroy();
// panels.destroy();
```

- Connect the buttons to real choices. `protect: 'activate'` holds a moving target under the pointer until the browser resolves the click. Keyboard focus opens the grid immediately. For a drag handle, use the default protection on stationary controls or own the gesture yourself.
- `seek(amount, focus)` bends from flat at 0 to a full turn at 1. Negative amounts turn away. `focus` is a fraction of the surface, initially 0.5. A `pleat` alternates directions and ignores focus. An `arc` curves around it. A `wave` follows it. A `roll` turns the part before it.
- `angle` limits each turn in degrees, up to 85. Set `axis: 'y'` for rows. `anchor` keeps a fraction of the span in place as it shortens. Try 0 for a bound left edge or 1 for the right.
- A wide tile keeps all columns it spans together. `panels.count` gives the number of independent groups. Put `data-bend-skip` on a full-width header. Call `refresh()` after changing positions or the skip attribute. Resizing and child changes are automatic.
- Use an unscaled container. Keep complex transforms and hover transitions on art inside the face. Let origin stay at the centre. Reduced motion, forced colours and print restore the flat layout.
- For custom rendering, `hinges([[left, width], ...], options).frame(amount, focus)` returns one pose per span in the original order. Each has a centre shift, depth, turn in radians, brightness and CSS transform. For rows pass top and height.

## Show real camera angles or rendered frames

Use one plain `img` with intrinsic dimensions, an accurate alt and a local poster already loaded. Get paths from your own build. Keep all frames on the same origin. Here the poster is the last pose. The matching label and controls already work without the driver.

```js
import { cue } from './cue.mjs';
import { reel } from './reel.mjs';

export function turn(container, image, label, slider, views) {
  const last = views.length - 1;
  let visible = last;
  const player = reel(image, views.map(v => v.src), {
    current: last,
    onframe(i) {
      visible = i;
      label.textContent = views[i].name;
      image.alt = views[i].alt;
      slider.value = String(i);
    },
    onerror() {
      slider.value = String(visible);
      label.textContent = views[visible].name + '. That view didn’t load. Try again.';
    }
  });
  const scene = cue(container, t => player.seek(Math.round(last * t)));
  const select = () => {
    const index = slider.valueAsNumber;
    scene.destroy();
    label.textContent = views[visible].name;
    player.seek(index);
  };
  slider.addEventListener('input', select);
  return () => {
    slider.removeEventListener('input', select);
    scene.destroy();
    player.destroy();
  };
}
```

Use a range from 0 to `last` with step 1. Put it outside the measured container when a focus change should keep the current frame. The first manual choice takes control. A React client component can return the cleanup function from an effect. Keep paths stable across renders.

`seek(i)` requests a frame without queuing a whole film. The latest request wins. The player decodes up to two at a time and retains up to seven (change `keep` for large frames). A failed frame leaves the previous image intact. Handle its label, slider and retry state together. Set `warm: false` to skip fetching a neighbor. Keep the final view available on the page even if a request fails.

Test rapid forward and reverse input, a missing frame, changing a choice halfway, leaving and coming back, a short phone, keyboard and reduced motion. Check the visible image against its label including while decoding.

## Turn a map toward a place

Use [globe.mjs](globe.mjs) when selecting a place means something, for example to compare the near and far sides of the Moon. It needs a genuine 2:1 equirectangular colour map, north at the top, zero longitude in the centre. Use a same-origin file. For a regional map or a normal photograph, keep the image flat.

```js
import { globe, locate } from './globe.mjs'

const view = { longitude: 30, latitude: -8 }
const disk = globe(canvas, decodedMap)
disk.draw(view, 720)
const p = locate(23, 1, view)
label.hidden = p.depth <= 0
label.style.left = (p.x * 100) + '%'
label.style.top = (p.y * 100) + '%'
// Call disk.destroy() on unmount.
```

Position the label and canvas in the **same square**. Longitude increases eastward. Start with a useful poster and independent controls. Keep the date, site and credit in HTML. Update the view when a place changes. To turn smoothly, take the shortest angle. With reduced motion or the canvas fallback, draw the destination once. Replace a lost WebGL canvas before mounting again. There is no background loop.

For measured relief, supply `{field: normals({width, height, samples, step, offset, radius})}` as the third argument to `globe`. Pixel centres are half a sample from the edges. Radius plus offset plus sample times step is the local radius, all in the same units. Slopes affect diffuse lighting. The silhouette stays round. Set `sun: [x,y,z]` in the view for a chosen light direction (right, up, towards you). The light is illustrative. For accurate observation times, use a measured orientation and light direction.

## Protect the subject

When a title or a working control covers the photograph, mark what must remain visible. Inspect the uncropped photograph. Measure each rectangle as fractions of the original width and height in left, top, right, bottom order. Two separate details may leave room for a control between them.

```js
import { frameSubject, protectSubject } from './focus.mjs';

const detail = [[.32, .36, .51, .62]];
const frame = photo.getBoundingClientRect();
const result = frameSubject(frame, photo.naturalWidth / photo.naturalHeight, detail, {
  avoid: [booking.getBoundingClientRect()],
  prefer: [.5, .45],
  padding: [12, 16, 16, 12],
  gap: 12
});
```

Call after the image decodes. A result gives the nearest valid `position` as two fractions and `css` for `object-position`. When the preferred position works, it stays. An impossible fit returns `null`. Change the breakpoint or put the control beside the picture. The helper never moves text.

For a changing layout use the same coordinates with live elements.

```js
const crop = protectSubject(photo, detail, { avoid: [booking], gap: 12 });
// After a position-only change
crop.refresh();
// On unmount or before replacing an image with another subject
crop.destroy();
```

Use a borderless, unpadded `img` with `object-fit: cover` and a good fallback crop in CSS. The adapter tracks image loads, window resizing and changes to the measured boxes. It restores the initial inline position when the subject cannot fit or the binding ends. A new binding replaces the old one. Supply new marks when `picture` changes the composition. Keep overlay geometry independent of the chosen crop.

Pass up to 64 subjects and 64 overlays. Boxes are axis-aligned in one coordinate system. Insets and gaps use CSS pixels. The solver handles rectangular crops and obstructions. Check masks, rounded corners, animated transforms and the actual picture by eye. No image upload, dependency or automatic recognition is involved.
