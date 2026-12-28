# Hinge

Compare clear opening and hinge depth for paired panels that fold to the left. Load `hinge.css` and pass the section to `mount`. Give each instance its own radio name and slider ID. All radios in the section belong to the panel count.

```html
<section data-wb-hinge>
  <header class="hinge-head"><h2>Folding door</h2></header>
  <figure class="hinge-view">
    <svg data-plan role="img" aria-label="Panel positions and clear opening"></svg>
  </figure>
  <div class="hinge-controls">
    <fieldset>
      <legend>Panels</legend>
      <div class="hinge-choices">
        <label><input type="radio" name="leaves" value="2"><span>2</span></label>
        <label><input type="radio" name="leaves" value="4" checked><span>4</span></label>
        <label><input type="radio" name="leaves" value="6"><span>6</span></label>
      </div>
    </fieldset>
    <fieldset>
      <legend>Panel width</legend>
      <input hidden data-width type="number" min="600" max="1200" step="50" value="800">
      <div class="hinge-step">
        <button type="button" data-minus aria-label="Narrower">−</button>
        <output data-pitch></output>
        <button type="button" data-plus aria-label="Wider">+</button>
      </div>
    </fieldset>
    <div>
      <label for="opening">Opening</label> <span data-percent></span>
      <input id="opening" data-travel type="range" min="0" max="100" value="40">
    </div>
    <dl>
      <div><dt>Frame</dt><dd data-size></dd></div>
      <div><dt>Clear opening</dt><dd data-clear></dd></div>
      <div><dt>Fold depth</dt><dd data-depth></dd></div>
    </dl>
    <button type="button" data-toggle data-open="Open" data-close="Close"></button>
  </div>
</section>
```

Set these colors on the section so the glass, hardware and dimensions stay distinct.

```css
[data-wb-hinge] {
  --hinge-ground: #e7ecec; --hinge-shade: #142a3633; --hinge-glass: #a4cbd2;
  --hinge-tint: #83b3bd; --hinge-sky: #d3eef1; --hinge-reflection: #628a99;
  --hinge-frame: #35414a; --hinge-edge: #1d272e; --hinge-glint: #91a8ae;
  --hinge-seal: #161f24; --hinge-lip: #5e6f77; --hinge-alloy: #a3b5bc;
  --hinge-paper: white; --hinge-ink: #125875; --hinge-solid: #223440;
  --hinge-inset: #e4ebed;
}
```

Import `mount` from `./hinge.mjs`. Call `const dispose = mount(root, { locale: 'en-GB' })` after rendering. The optional locale formats numbers. Translate the controls and both toggle labels in the markup. Reduced motion takes effect even mid-travel. Call `dispose()` on removal. Input values survive cleanup.

Panel width measures between hinge centers in millimeters. The frame adds 200 mm to the total panel width and stands 2,300 mm high. Clear opening equals the travel fraction times the panel count times (width − 72 mm). Depth measures hinge displacement perpendicular to the track. Values round to whole millimeters. Confirm installation clearances and hardware with the supplier.
