# Cutout

Bend a short display word and move it behind or in front of a foreground shape. Load `cutout.css` and give the host a height. The SVG uses a 1440 × 680 landscape viewBox and a 900 × 1110 portrait viewBox.

```html
<section data-wb-cutout style="height: 80vh; --cutout-paper: #fff; --cutout-ink: #17233c; --cutout-tool: #eee">
  <header data-head>
    <button type="button" data-preview>
      <span data-open>Preview</span><span data-return>Edit</span>
    </button>
  </header>
  <figure data-stage>
    <svg data-art role="img" data-subject="A red disk">
      <rect data-paper fill="#fff"></rect>
      <g data-tall="translate(0 300) scale(.625)">
        <g><g data-type fill="#17233c" font-family="serif" font-size="100" font-weight="700"></g></g>
        <g data-bird><circle cx="840" cy="450" r="220" fill="#e74936"></circle></g>
      </g>
    </svg>
  </figure>
  <div data-edit>
    <label data-field>Word <input data-word value="ORBIT" maxlength="12" required></label>
    <label data-path>Bend <input data-curve type="range" min="-180" max="180" value="0"></label>
    <button type="button" data-layer>
      <span data-forward>Bring forward</span><span data-backward>Send back</span>
    </button>
  </div>
  <div data-print hidden>
    <label><input type="radio" name="paper" value="#fff" style="--paper: #fff" aria-label="White" checked></label>
    <label><input type="radio" name="paper" value="#ffe5bf" style="--paper: #ffe5bf" aria-label="Cream"></label>
    <a data-save>Download SVG</a>
  </div>
</section>
```

Keep the parent of `data-type` and the foreground `data-bird` as siblings. The editor reorders them. Add background art before both. Put portrait transforms in `data-tall` on outer groups. Use SVG presentation attributes for exported colors and type. Each character is measured separately, so choose a short word in a script that does not require joining.

Import `mount` from `./cutout.mjs` and call `const dispose = mount(section, { filename: 'proof.svg' })`. The default name is `cutout.svg`. Optional `data-bend="0"` buttons set curve presets. Enter previews the word and Escape returns to editing. Exported text stays editable and depends on available fonts.

Call `dispose()` on removal to cancel motion, remove listeners, disconnect the size observer and revoke the download URL.
