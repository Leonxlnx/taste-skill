# Play a contact sheet

Use a real sequence of the same subject. A turning tool, a stride or a print coming off the press can make a short study. Keep unrelated photographs in a gallery. Do not invent timing or turn a still into fake evidence.

Copy `strip.css` and `strip.js` next to the page. A plain image is visible without JavaScript. Keep the controls hidden in the HTML. The player reveals them once it has an image and a valid map.

```html
<link rel="stylesheet" href="strip.css">
<script defer src="strip.js"></script>
<taste-strip data-grid="4 3" data-count="11" data-fps="7" data-repeat>
  <div data-gate style="--strip-ratio: 8 / 5">
    <img src="contact.jpg" width="3200" height="1500" alt="Eleven stages of a stride and the horse at rest.">
  </div>
  <div data-controls hidden>
    <button type="button" data-play>
      <span class="run">Play</span><span class="stop">Pause</span>
    </button>
    <input type="range" min="1" max="11" value="1" aria-label="Frame">
    <span data-current aria-hidden="true"></span>
  </div>
</taste-strip>
```

```css
taste-strip[data-playing] .run,
taste-strip:not([data-playing]) .stop { display: none }
```

- `data-grid` gives columns then rows. Frames run left to right, then down. Here the last cell is a still. `data-count` excludes it. Omit the count to use every cell. Allow 2 to 120 frames.
- For a scan with uneven margins, **replace** both grid and count with e.g. `data-size="460 312" data-points="18 20, 506 22, 16 357, 504 354"`. Give one width and height in pixels and the top left of each frame in order. All coordinates refer to the declared dimensions of the whole image. Responsive sources must show the same crop. Check the first and last frame, registration and actual detail on phones.
- `data-fps` sets viewing speed from 1 to 30, default 8. Leave off `data-repeat` to stop on the final frame. Play always requires a user action. The range works by keyboard. Playback pauses when the image leaves the screen, the tab hides or the motion preference changes.
- Optionally add a small `<div data-crank aria-hidden="true"><div>…</div></div>` as a second way to scrub. Style a stationary rim around a visible pointer in its first child. Give the rim a fixed square and the pointer the same dimensions. Only the rim captures touch gestures. Keep the labelled range and play button.
- After load, call `seek(1)`, `play()` or `pause()` on the element. Read `frame` and `playing`. Listen on it for `stripchange`. Its detail contains `{frame,total,playing}`. Avoid announcing every frame. Recreate the element for a new subject.
