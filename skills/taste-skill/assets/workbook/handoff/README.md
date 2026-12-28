# Handoff

Move one visual object between two views while preserving its identity. For a race pass, put the chosen number in `data-object` and place one slot on the editing screen and one on the pass. Keep the runner’s choices and booking logic in the app.

Prefer a normal page change for unrelated destinations or expensive scenes. Both scenes stay mounted. The shared object is visual and should contain no controls.

Load `handoff.css`. Give both slots nonzero dimensions and the same aspect ratio. Keep `data-scene` and `data-object` as direct children of `data-stage`. Avoid transforms on slot ancestors. Each slot can set `--handoff-angle` to a CSS angle.

```html
<div data-wb-handoff>
  <div data-stage>
    <section data-scene><div data-slot style="width: 80px; height: 60px"></div></section>
    <section data-scene inert><div data-slot style="width: 160px; height: 120px"></div></section>
    <div data-object hidden>No. 38</div>
  </div>
  <button type="button" data-switch>
    <span data-first-label>View pass</span>
    <span data-second-label>Edit</span>
  </button>
</div>
```

Import `mount` from `./handoff.mjs`. Call `const dispose = mount(root, { duration: 760, onChange })` once the markup exists. Both options are optional. The duration is in milliseconds. The callback receives scene index 0 or 1 at selection time. Set `data-second` on the root to start in scene 1.

Call `dispose()` on unmount or return it from a React effect. It cancels motion, disconnects observers and restores the original presentation.
