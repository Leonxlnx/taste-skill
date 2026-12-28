# Weave

Compose a poster from a fixed title and short word choices. Each row splits into seven strips that pass alternately over and under the title. Keep dates, directions and other essential details in ordinary text because the cuts can obscure letters.

Load `weave.css`. Place the title in `data-weave-axis`. Match each row in `defs` to a radio group by name and each direct child to a radio value. Check one value per group.

```html
<div data-wb-weave>
  <svg viewBox="0 0 400 180" role="img" aria-label="River poster">
    <defs>
      <g data-weave-row="subject" transform="translate(0 40)" font-size="80">
        <text data-weave-value="tide" y="80">TIDE</text>
        <text data-weave-value="flow" y="80">FLOW</text>
      </g>
    </defs>
    <g data-weave-axis><text x="100" y="110" font-size="60" fill="blue">RIVER</text></g>
  </svg>
  <form data-weave-editor>
    <label><input type="radio" name="subject" value="tide" checked>Tide</label>
    <label><input type="radio" name="subject" value="flow">Flow</label>
    <button type="button" data-weave-preview>Preview</button>
  </form>
  <div data-weave-tools>
    <button type="button" data-weave-edit>Edit</button>
    <button type="button" data-weave-print>Print</button>
  </div>
</div>
```

Fit words inside a 400 by 100 box starting at zero or set `data-weave-size="width height"` on the row in SVG units. Keep IDs outside the cloned words.

Import `mount` from `./weave.mjs` and call `const dispose = mount(root, { onChange })`. The optional `onChange(values, root)` receives the checked values by name at startup and on change. Update the poster’s accessible label and any ink colors there.

Preview and print controls are optional. Printing opens the browser dialog for the entire page. Use print CSS to size the poster and hide unrelated content. Call `dispose()` on unmount to remove generated layers and listeners.
