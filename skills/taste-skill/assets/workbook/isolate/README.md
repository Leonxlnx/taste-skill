# Isolate

Focus on one subject in an illustration while keeping its surroundings visible. Load `isolate.css` and use the section as `root`. Give each button a unique key and reserve the empty key for the overview.

```html
<section data-wb-isolate>
  <button type="button" data-isolate-pick="">Overview</button>
  <button type="button" data-isolate-pick="trail">Trail</button>
  <button type="button" data-isolate-pick="pond">Pond</button>
  <svg viewBox="0 0 240 120" role="img" aria-label="A trail leading to a pond">
    <g data-isolate-plane>
      <g data-isolate-layer="pond"><ellipse cx="180" cy="50" rx="40" ry="25" fill="#599bbb"></ellipse></g>
      <g data-isolate-layer="trail"><path d="M10 95 70 40 145 60" fill="none" stroke="#996b3d"></path></g>
      <g data-isolate-detail="trail"><circle cx="70" cy="40" r="5"></circle></g>
    </g>
  </svg>
  <div aria-live="polite">
    <p data-isolate-note="trail">The trail bends at the marker.</p>
    <p data-isolate-note="pond">The pond is east of the trail.</p>
  </div>
</section>
```

Match layers, optional details and captions by key. To draw a route, put a stroked path with `data-isolate-trace` and `pathLength="1"` inside a detail group. For camera movement, set `--isolate-frame` to a CSS transform on each `[data-isolate-view="key"]` state. Check framing at narrow widths. Adjust background opacity with `--isolate-context`.

Import `mount` from `./isolate.mjs` and call `const dispose = mount(root, { initial: 'trail', onChange(key) {} })`. The initial selection falls back to the pressed button, then the overview. The callback runs only on subsequent changes.

Left and Right cycle subjects. Home and End select the first and last. Press the selected button again or use Escape on a button to restore the overview. Call `dispose()` before replacing the content to restore original attributes.
