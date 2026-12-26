# Handoff

Use this when an object the visitor just edited also identifies the next step. The Loop 10K demo keeps one numbered bib on screen as it joins the runner’s pass. Each wave remembers its own number. The pass is local to the page and makes no booking.

Prefer a normal page change for unrelated destinations or expensive scenes. Both scenes stay mounted. The shared object is visual and should contain no controls.

Load `handoff.css`, size both slots with CSS and give them the same aspect ratio. Keep their ancestors free of transforms. Each slot can set `--handoff-angle` to a CSS angle.

```html
<div data-wb-handoff>
  <div data-stage>
    <section data-scene><div data-slot></div></section>
    <section data-scene inert><div data-slot></div></section>
    <div data-object hidden>Shared artwork</div>
  </div>
  <button type="button" data-switch>
    <span data-first-label>View pass</span>
    <span data-second-label>Edit</span>
  </button>
</div>
```

Import `mount` from `./handoff.mjs`. Call `const dispose = mount(root, { duration: 760, onChange })` once the markup exists. Both options are optional. The duration is in milliseconds. The callback receives scene index 0 or 1 at selection time. Set `data-second` on the root to start in scene 1.

Call `dispose()` on unmount or return it from a React effect. It cancels motion, disconnects observers and restores the original presentation.
