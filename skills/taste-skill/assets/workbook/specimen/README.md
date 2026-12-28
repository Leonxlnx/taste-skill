# Specimen

Fit an editable line to different positions and orientations. Load `specimen.css` and give the stage a definite height. Use each button’s `data-use` value as the matching scene name.

```html
<section data-wb-specimen>
  <label>Text <input data-copy value="Torino"></label>
  <button type="button" data-use="cover">Cover</button>
  <button type="button" data-use="spine">Spine</button>
  <div data-stage style="height: 24rem">
    <span data-imprint></span>
    <div data-scene="cover">
      <div data-slot style="position: absolute; inset: 20% 10%"></div>
    </div>
    <div data-scene="spine" data-vertical>
      <div data-slot style="position: absolute; inset: 5% 42%"></div>
    </div>
  </div>
</section>
```

Import `mount` from `./specimen.mjs` and call `const dispose = mount(section, { text: 'Torino', context: 'spine' })`. Text defaults to the input value. Context defaults to `data-context` on the section, then the first scene.

Each empty slot bounds the lettering. `data-vertical` turns it clockwise by 90°. Keep all scenes measurable. Style the selected scene with `[data-active]`. If the stage contains a shared `data-plate`, give every scene a sized `data-frame` to fit it.

Load fonts through CSS. Optional controls use `data-face` for a CSS family, `data-cut` for weight and style such as `700 italic`, `data-size` for percentage of fit and `data-tracking` for thousandths of an em. Optional `data-pixels` and `data-units` outputs show size and tracking.

Call `dispose()` on removal to stop motion, disconnect observation and remove the measuring span.
