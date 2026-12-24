# Motion across sections

Pick a specific link between two views. A stack of proof prints can open at the selected image. A reading on a chart can move the same marker on the map. A camera can turn toward the room the visitor picked. Use the actual work, data or geometry. Keep a stable poster, labels, controls and normal scrolling without animation.

Copy only the modules you need and the matching `.d.mts` declarations for TypeScript. Both work in the browser without packages. The full Git install includes them.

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
